import crypto from 'crypto';
import path from 'path';
import mammoth from 'mammoth';
import { BadRequestError } from '../errors/customErrors';
import {
  LANGUAGE_PROFICIENCIES,
  resumeContentSchema,
  ResumeContent,
  ResumeTemplateId,
} from '../schemas/resumeSchema';
import { logger } from './logger';

export type ResumeParseSummary = {
  extractedSections: string[];
  warnings: string[];
};

export type ExtractedResumeDocument = {
  text: string;
  headerLinks: string[];
};

type BuiltinSectionKey =
  | 'header'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'references'
  | 'personal';

const SECTION_HEADING_PATTERNS: Array<{
  key: BuiltinSectionKey;
  pattern: RegExp;
}> = [
  {
    key: 'summary',
    pattern:
      /^(career\s+objective|objective|professional\s+summary|career\s+summary|executive\s+summary|summary|profile|professional\s+profile|about\s+me)$/i,
  },
  {
    key: 'experience',
    pattern:
      /^(work\s+experiences?|professional\s+experiences?|employment\s+history|experiences?|career\s+history|work\s+history)$/i,
  },
  {
    key: 'education',
    pattern:
      /^(academic\s+qualifications?|educational?\s+qualifications?|education|academic\s+background)$/i,
  },
  {
    key: 'skills',
    pattern:
      /^(skills(\s*&\s*(competencies|technologies))?|technical\s+skills|technical\s+expertise|skills\s+summary|core\s+competencies|key\s+skills|competencies|technologies)$/i,
  },
  {
    key: 'projects',
    pattern:
      /^(projects|selected\s+projects|notable\s+projects|featured\s+projects|key\s+projects|personal\s+projects|academic\s+projects|side\s+projects)$/i,
  },
  {
    key: 'certifications',
    pattern:
      /^(certifications?(\s*&\s*training)?|licenses?\s*&\s*certifications?|training|courses?)$/i,
  },
  {
    key: 'languages',
    pattern: /^(languages?|language\s+proficiency)$/i,
  },
  {
    key: 'references',
    pattern: /^(references?|referees?)$/i,
  },
  {
    key: 'personal',
    pattern: /^(personal\s+information|personal\s+details|personal\s+profile)$/i,
  },
];

const BULLET_PREFIX_REGEX = /^(?:[-•●*▪◦►▸]\s+|\d+[.)]\s+)/;

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\b(?:19|20)\d{2}\b)\s*(?:-|–|—|to)\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\b(?:19|20)\d{2}\b|Present|Current|Ongoing)/i;

const DEGREE_HINT_REGEX =
  /\b(B\.?Sc\.?|M\.?Sc\.?|B\.?A\.?|M\.?A\.?|BBA|MBA|B\.?Tech|M\.?Tech|BSSE|B\.?Com|M\.?Com|Ph\.?D\.?|Bachelor|Master|Diploma|HSC|SSC|Higher\s+Secondary|Secondary\s+School|O[\s-]Level|A[\s-]Level)\b/i;

const RESULT_REGEX =
  /\b(?:CGPA|GPA|Grade|Result)\s*[:-]?\s*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*[0-9]+(?:\.[0-9]+)?)?)/i;

const LINK_LABEL_ONLY_REGEX =
  /^(?:live\s+demo|github(\s+repo)?|demo|repo|repository|source\s+code|website|portfolio|view\s+project)(?:\s*\|\s*(?:live\s+demo|github(\s+repo)?|demo|repo|repository|source\s+code|website|portfolio|view\s+project))*$/i;

const isStandaloneDateRange = (line: string): boolean => {
  const match = line.match(DATE_RANGE_REGEX);
  if (!match) return false;
  const remainder = line
    .replace(match[0], '')
    .replace(/[\s|•()—–,-]+/g, '')
    .trim();
  return remainder.length === 0;
};

const isBulletLine = (line: string): boolean => BULLET_PREFIX_REGEX.test(line);

const stripBulletPrefix = (line: string): string =>
  line.replace(BULLET_PREFIX_REGEX, '').trim();

const toTitleCase = (str: string): string =>
  str
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

type PdfTextItem = {
  str?: string;
  transform?: number[];
  width?: number;
  hasEOL?: boolean;
};

type PdfAnnotation = {
  url?: string;
  unsafeUrl?: string;
};

type PdfPageProxy = {
  getTextContent: () => Promise<{ items: PdfTextItem[] }>;
  getAnnotations: () => Promise<PdfAnnotation[]>;
};

type PdfDocumentProxy = {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPageProxy>;
  destroy?: () => Promise<void>;
};

const reconstructPdfPageLines = (items: PdfTextItem[]): string[] => {
  const positioned = items
    .filter((item) => typeof item.str === 'string' && item.str.length > 0)
    .map((item) => ({
      str: item.str as string,
      x: item.transform?.[4] ?? 0,
      y: item.transform?.[5] ?? 0,
      width: item.width ?? 0,
    }));

  if (positioned.length === 0) return [];

  // Group items that share roughly the same baseline Y coordinate
  const rows: Array<{ y: number; items: typeof positioned }> = [];
  const Y_TOLERANCE = 3;

  for (const item of positioned) {
    const existingRow = rows.find((r) => Math.abs(r.y - item.y) <= Y_TOLERANCE);
    if (existingRow) {
      existingRow.items.push(item);
    } else {
      rows.push({ y: item.y, items: [item] });
    }
  }

  // Top-to-bottom (higher Y is higher on a PDF page)
  rows.sort((a, b) => b.y - a.y);

  const lines: string[] = [];
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
    let lineText = '';
    let prevEndX: number | null = null;

    for (const item of row.items) {
      const piece = item.str;
      if (lineText.length === 0) {
        lineText = piece;
      } else {
        const gap = prevEndX !== null ? item.x - prevEndX : 0;
        const needsSpace =
          gap > 2 &&
          !/\s$/.test(lineText) &&
          !/^\s/.test(piece) &&
          !/^[,.;:)\]]/.test(piece);
        lineText += (needsSpace ? ' ' : '') + piece;
      }
      prevEndX = item.x + item.width;
    }

    const cleaned = lineText.replace(/\s+/g, ' ').trim();
    if (cleaned) {
      lines.push(cleaned);
    }
  }

  return lines;
};

export const extractResumeDocument = async (
  buffer: Buffer,
  mimetype: string,
  originalname: string
): Promise<ExtractedResumeDocument> => {
  const ext = path.extname(originalname || '').toLowerCase();
  const isPdf = mimetype === 'application/pdf' || ext === '.pdf';
  const isDocx =
    mimetype ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ext === '.docx';

  if (isPdf) {
    try {
      const unpdfModule = 'unpdf';
      const unpdf = (await import(unpdfModule)) as {
        getDocumentProxy: (data: Uint8Array) => Promise<PdfDocumentProxy>;
        extractText: (
          data: Uint8Array,
          options?: { mergePages?: boolean }
        ) => Promise<{ text: string | string[] }>;
      };

      const pdf = await unpdf.getDocumentProxy(new Uint8Array(buffer));
      const allLines: string[] = [];
      const headerLinks: string[] = [];

      try {
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          const pageLines = reconstructPdfPageLines(textContent.items);
          allLines.push(...pageLines);

          if (pageNum === 1) {
            try {
              const annotations = await page.getAnnotations();
              for (const ann of annotations) {
                const url = ann.url || ann.unsafeUrl;
                if (url && /^https?:\/\//i.test(url)) {
                  headerLinks.push(url);
                }
              }
            } catch {
              // Annotations are optional; ignore if a PDF lacks them
            }
          }
        }
      } finally {
        if (typeof pdf.destroy === 'function') {
          await pdf.destroy().catch(() => undefined);
        }
      }

      if (allLines.length > 0) {
        return { text: allLines.join('\n'), headerLinks };
      }

      const fallback = await unpdf.extractText(new Uint8Array(buffer), {
        mergePages: true,
      });
      const text = Array.isArray(fallback.text)
        ? fallback.text.join('\n')
        : fallback.text || '';
      return { text, headerLinks };
    } catch (err) {
      logger.warn({ err }, 'Failed to extract text from uploaded PDF');
      throw new BadRequestError(
        'Could not read this PDF file. Please ensure it is a valid, unlocked PDF.'
      );
    }
  }

  if (isDocx) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return { text: result.value || '', headerLinks: [] };
    } catch {
      throw new BadRequestError(
        'Could not read this Word (.docx) file. Please ensure it is a valid .docx document.'
      );
    }
  }

  throw new BadRequestError(
    'Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) file.'
  );
};

export const extractTextFromResumeFile = async (
  buffer: Buffer,
  mimetype: string,
  originalname: string
): Promise<string> => {
  const doc = await extractResumeDocument(buffer, mimetype, originalname);
  return doc.text;
};

const normalizeRawLines = (rawText: string): string[] => {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
};

const detectBuiltinSectionHeading = (
  line: string
): BuiltinSectionKey | null => {
  const cleaned = line.replace(/[:–—_•|-]+$/, '').trim();
  if (cleaned.length > 48) return null;
  for (const { key, pattern } of SECTION_HEADING_PATTERNS) {
    if (pattern.test(cleaned)) {
      return key;
    }
  }
  return null;
};

const isCustomSectionHeading = (line: string, inHeader: boolean): boolean => {
  if (inHeader) return false;
  const cleaned = line.replace(/[:–—_•|-]+$/, '').trim();
  if (cleaned.length < 6 || cleaned.length > 40) return false;
  if (/[a-z]/.test(cleaned)) return false; // Must be ALL CAPS
  if (/\d/.test(cleaned)) return false;
  if (!/^[A-Z][A-Z\s&/-]+$/.test(cleaned)) return false;
  const words = cleaned.split(/\s+/);
  if (words.length > 5) return false;
  return true;
};

const looksLikeAddress = (line: string): boolean => {
  if (/^(present\s+)?address\s*:/i.test(line)) return true;
  if (
    /\b(road|rd\.?|street|st\.?|avenue|ave\.?|lane|house|flat|apt|sector|block|dhanmondi|gulshan|banani|uttara|mirpur|mohammadpur|dhaka|chittagong|chattogram|sylhet|khulna|rajshahi|bangladesh|china|usa|uk|canada|india)\b/i.test(
      line
    )
  ) {
    return true;
  }
  // Multiple commas with a digit (e.g., "123 Main St, City, State")
  if ((line.match(/,/g) || []).length >= 2) return true;
  return false;
};

const extractPersonalInfo = (
  headerLines: string[],
  personalLines: string[],
  allText: string,
  templateId: ResumeTemplateId,
  headerLinks: string[] = []
) => {
  const linkSearchSpace = `${allText}\n${headerLinks.join('\n')}`;

  const emailMatch = allText.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  );
  const phoneMatch = allText.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,6}/
  );
  const linkedinMatch = linkSearchSpace.match(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_%-]+/i
  );
  const githubMatch = linkSearchSpace.match(
    /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+(?:\/)?/i
  );

  // Portfolio: any non-linkedin/non-github URL from header annotations or text
  const preferredUrls =
    headerLinks.length > 0
      ? headerLinks
      : linkSearchSpace.match(/https?:\/\/[^\s|,;)]+/gi) || [];
  const portfolio =
    preferredUrls.find(
      (u) =>
        !/linkedin\.com/i.test(u) &&
        !/github\.com/i.test(u) &&
        !/mailto:/i.test(u)
    ) || '';

  const filteredHeader = headerLines.filter(
    (l) => !/^curriculum\s+vitae$/i.test(l) && !/^resume$/i.test(l)
  );

  const isContactLine = (l: string) =>
    /@/.test(l) ||
    /linkedin\.com|github\.com|https?:\/\//i.test(l) ||
    /\+\d{2,}/.test(l) ||
    /^(phone|mobile|cell|email|address|present\s+address)\s*:/i.test(l);

  const nonContactHeader = filteredHeader.filter((l) => !isContactLine(l));
  const fullName = (nonContactHeader[0] || '').slice(0, 120);

  const addressLine =
    filteredHeader
      .find((l) => /^(present\s+)?address\s*:/i.test(l))
      ?.replace(/^(present\s+)?address\s*:\s*/i, '') ||
    filteredHeader.find(
      (l) => l !== fullName && !isContactLine(l) && looksLikeAddress(l)
    ) ||
    '';

  const headlineCandidate = nonContactHeader.find(
    (l) => l !== fullName && l !== addressLine && !looksLikeAddress(l)
  );
  const headline =
    headlineCandidate && headlineCandidate.length <= 100
      ? headlineCandidate
      : '';

  const personalBlock = personalLines.join('\n');
  const dobMatch = (personalBlock || allText).match(
    /date\s+of\s+birth\s*[:-]\s*([^\n|]+)/i
  );
  const nationalityMatch = (personalBlock || allText).match(
    /nationality\s*[:-]\s*([^\n|]+)/i
  );
  const permanentAddressMatch = (personalBlock || allText).match(
    /permanent\s+address\s*[:-]\s*([^\n]+)/i
  );

  const dateOfBirth = dobMatch?.[1]?.trim() || '';
  const nationality = nationalityMatch?.[1]?.trim() || '';
  const permanentAddress = permanentAddressMatch?.[1]?.trim() || '';

  return {
    fullName,
    headline,
    email: emailMatch?.[0] || '',
    phone: phoneMatch?.[0]?.trim() || '',
    address: addressLine.trim(),
    permanentAddress,
    linkedin: linkedinMatch?.[0] || '',
    github: githubMatch?.[0]?.replace(/\/$/, '') || '',
    portfolio,
    dateOfBirth,
    nationality,
    showPersonalDetails:
      templateId === 'traditional_bd' ||
      Boolean(dateOfBirth || nationality || permanentAddress),
  };
};

const splitPositionAndCompany = (
  text: string
): { position: string; company: string } => {
  const sepMatch = text.match(/^(.+?)\s*(?:—|–|-|\||at|@|,)\s*(.+)$/);
  if (sepMatch) {
    return {
      position: sepMatch[1].trim(),
      company: sepMatch[2].trim(),
    };
  }
  return { position: text.trim(), company: '' };
};

const splitCompanyAndLocation = (
  text: string
): { company: string; location: string } => {
  const commaIdx = text.indexOf(',');
  if (commaIdx > 0 && commaIdx < text.length - 1) {
    return {
      company: text.slice(0, commaIdx).trim(),
      location: text.slice(commaIdx + 1).trim(),
    };
  }
  return { company: text.trim(), location: '' };
};

const parseExperienceLines = (lines: string[]) => {
  if (lines.length === 0) return [];
  const entries: Array<{
    id: string;
    company: string;
    position: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    responsibilities: string;
  }> = [];

  let currentEntry: (typeof entries)[number] | null = null;
  let bullets: string[] = [];

  const flush = () => {
    if (currentEntry) {
      currentEntry.responsibilities = bullets.join('\n');
      entries.push(currentEntry);
    }
    currentEntry = null;
    bullets = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const nextLine = lines[i + 1];
    const nextNextLine = lines[i + 2];

    const bullet = isBulletLine(line);
    const dateMatch = line.match(DATE_RANGE_REGEX);

    // Case 1: 2-line header followed by a standalone date range line
    // e.g. "Full Stack Developer" / "Maple Service Solution limited, Dhaka" / "May 2025 - Present"
    const looksLikeRoleHeaderLine = (l: string) =>
      !isBulletLine(l) &&
      !/^[a-z]/.test(l) &&
      !/\.$/.test(l) &&
      l.length <= 85;

    if (
      looksLikeRoleHeaderLine(line) &&
      !dateMatch &&
      nextLine &&
      looksLikeRoleHeaderLine(nextLine) &&
      !isStandaloneDateRange(nextLine) &&
      nextNextLine &&
      isStandaloneDateRange(nextNextLine)
    ) {
      flush();
      const dMatch = nextNextLine.match(DATE_RANGE_REGEX)!;
      const startDate = dMatch[1].trim();
      const rawEnd = dMatch[2].trim();
      const isCurrent = /present|current|ongoing/i.test(rawEnd);
      const { company, location } = splitCompanyAndLocation(nextLine);

      currentEntry = {
        id: crypto.randomUUID(),
        position: line.slice(0, 120),
        company: company.slice(0, 140),
        location: location.slice(0, 100),
        startDate,
        endDate: isCurrent ? '' : rawEnd,
        current: isCurrent,
        responsibilities: '',
      };
      i += 3;
      continue;
    }

    // Case 2: 1-line header followed by a standalone date range line
    // e.g. "Software Engineer(Intern), Bongodev" / "March 2025 - May 2025"
    if (
      !bullet &&
      !dateMatch &&
      nextLine &&
      isStandaloneDateRange(nextLine)
    ) {
      flush();
      const dMatch = nextLine.match(DATE_RANGE_REGEX)!;
      const startDate = dMatch[1].trim();
      const rawEnd = dMatch[2].trim();
      const isCurrent = /present|current|ongoing/i.test(rawEnd);
      const { position, company } = splitPositionAndCompany(line);

      currentEntry = {
        id: crypto.randomUUID(),
        position: position.slice(0, 120),
        company: company.slice(0, 140),
        location: '',
        startDate,
        endDate: isCurrent ? '' : rawEnd,
        current: isCurrent,
        responsibilities: '',
      };
      i += 2;
      continue;
    }

    // Case 3: Single-line header containing both role/company and date range
    // e.g. "Software Engineer — Dhaka Digital Ltd | Jan 2022 – Present"
    if (dateMatch && !bullet) {
      flush();
      const startDate = dateMatch[1].trim();
      const rawEnd = dateMatch[2].trim();
      const isCurrent = /present|current|ongoing/i.test(rawEnd);
      const titlePart = line
        .replace(dateMatch[0], '')
        .trim()
        .replace(/[\s|•()—–,-]+$/g, '')
        .trim();

      const { position, company } = splitPositionAndCompany(titlePart);
      currentEntry = {
        id: crypto.randomUUID(),
        position: position.slice(0, 120),
        company: company.slice(0, 140),
        location: '',
        startDate,
        endDate: isCurrent ? '' : rawEnd,
        current: isCurrent,
        responsibilities: '',
      };
      i += 1;
      continue;
    }

    // Case 4: Content inside an active experience entry
    if (currentEntry) {
      if (bullet) {
        bullets.push(stripBulletPrefix(line));
      } else if (
        !currentEntry.company &&
        bullets.length === 0 &&
        line.length < 90
      ) {
        const { company, location } = splitCompanyAndLocation(line);
        currentEntry.company = company.slice(0, 140);
        if (location && !currentEntry.location) {
          currentEntry.location = location.slice(0, 100);
        }
      } else if (bullets.length > 0) {
        // Wrapped continuation line of the previous bullet
        bullets[bullets.length - 1] = `${bullets[bullets.length - 1]} ${line}`;
      } else {
        bullets.push(line);
      }
      i += 1;
      continue;
    }

    // Fallback: first line has no date range
    const { position, company } = splitPositionAndCompany(line);
    currentEntry = {
      id: crypto.randomUUID(),
      position: position.slice(0, 120),
      company: company.slice(0, 140),
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      responsibilities: '',
    };
    i += 1;
  }

  flush();
  return entries.slice(0, 20);
};

const parseEducationLines = (lines: string[]) => {
  if (lines.length === 0) return [];
  const entries: Array<{
    id: string;
    institution: string;
    degree: string;
    department: string;
    result: string;
    startYear: string;
    graduationYear: string;
    currentlyStudying: boolean;
  }> = [];

  let current: (typeof entries)[number] | null = null;
  const flush = () => {
    if (current && (current.degree || current.institution)) {
      entries.push(current);
    }
    current = null;
  };

  for (const line of lines) {
    // Skip table header rows from Bangladeshi CVs
    if (
      /^(degree|exam|institution|result|year)\b/i.test(line) &&
      /institution|result|year/i.test(line)
    ) {
      continue;
    }

    const resultMatch = line.match(RESULT_REGEX);
    const dateRange = line.match(DATE_RANGE_REGEX);
    const years = line.match(/\b(19|20)\d{2}\b/g) || [];
    const hasDegree = DEGREE_HINT_REGEX.test(line) && !isBulletLine(line);

    if (hasDegree || !current) {
      flush();
      const cleaned = line
        .replace(RESULT_REGEX, '')
        .replace(DATE_RANGE_REGEX, '')
        .trim();

      let degree = cleaned;
      let institution = '';
      const sep = cleaned.match(/^(.+?)\s*(?:—|–|-|\|)\s*(.+)$/);
      if (sep) {
        degree = sep[1].trim();
        institution = sep[2].trim();
      } else {
        const commaSep = cleaned.match(/^(.+?),\s*(.+)$/);
        if (
          commaSep &&
          /university|college|institute|school|academy/i.test(commaSep[2])
        ) {
          degree = commaSep[1].trim();
          institution = commaSep[2].trim();
        }
      }

      const startYear = dateRange
        ? dateRange[1].match(/\d{4}/)?.[0] || ''
        : years.length >= 2
          ? years[0]
          : '';
      const isOngoing = /present|ongoing|current/i.test(line);
      const graduationYear = isOngoing
        ? ''
        : dateRange
          ? dateRange[2].match(/\d{4}/)?.[0] || ''
          : years.length >= 1
            ? years[years.length - 1]
            : '';

      current = {
        id: crypto.randomUUID(),
        degree: degree.slice(0, 140),
        institution: institution.slice(0, 180),
        department: '',
        result: resultMatch ? resultMatch[0].trim() : '',
        startYear: startYear || '',
        graduationYear: graduationYear || '',
        currentlyStudying: isOngoing,
      };
    } else {
      if (resultMatch && !current.result) {
        current.result = resultMatch[0].trim();
      }

      if (dateRange) {
        const sy = dateRange[1].match(/\d{4}/)?.[0] || '';
        const isOngoing = /present|ongoing|current/i.test(dateRange[2]);
        const gy = isOngoing ? '' : dateRange[2].match(/\d{4}/)?.[0] || '';
        if (sy && !current.startYear) current.startYear = sy;
        if (gy && !current.graduationYear) current.graduationYear = gy;
        if (isOngoing) current.currentlyStudying = true;
      } else if (years.length > 0 && !current.graduationYear) {
        current.graduationYear = years[years.length - 1];
      }

      if (isBulletLine(line)) {
        // Bullet notes like "Research Interest: Cloud computing and Big Data"
        const note = stripBulletPrefix(line);
        if (!current.department && note.length < 100) {
          current.department = note;
        }
        continue;
      }

      const cleanedLine = line
        .replace(RESULT_REGEX, '')
        .replace(DATE_RANGE_REGEX, '')
        .replace(/[\s|•()—–,-]+$/g, '')
        .trim();

      if (!cleanedLine) continue;

      if (!current.institution) {
        current.institution = cleanedLine.slice(0, 180);
      } else if (!current.department && cleanedLine.length < 100) {
        current.department = cleanedLine;
      }
    }
  }
  flush();
  return entries.slice(0, 15);
};

const SOFT_SKILL_LINE_REGEX =
  /\b(communication|collaboration|teamwork|leadership|problem[\s-]solving|time\s+management|adaptability|critical\s+thinking|interpersonal)\b/i;

const parseSkillsLines = (lines: string[]) => {
  const technical: string[] = [];
  const soft: string[] = [];

  const splitTokens = (str: string) =>
    str
      .split(/[,|•·;]+/)
      .map((s) => s.replace(/^[-•●*]\s*/, '').trim())
      .filter((s) => s.length > 0 && s.length <= 60);

  for (const line of lines) {
    if (/^soft\s+skills?\s*[:-]/i.test(line)) {
      const rest = line.replace(/^soft\s+skills?\s*[:-]\s*/i, '');
      soft.push(...splitTokens(rest));
      continue;
    }

    // Category-prefixed technical skill line, e.g. "Programming Languages: JS, TS"
    const categoryMatch = line.match(
      /^([A-Za-z][A-Za-z0-9 &/+-]{1,36}):\s*(.+)$/
    );
    if (categoryMatch) {
      const label = categoryMatch[1].trim();
      const rest = categoryMatch[2].trim();
      if (/soft|interpersonal|personal/i.test(label)) {
        soft.push(...splitTokens(rest));
      } else {
        technical.push(...splitTokens(rest));
      }
      continue;
    }

    // Free-form soft skills sentence, e.g. "Strong problem-solving, communication, and collaboration skills"
    if (SOFT_SKILL_LINE_REGEX.test(line)) {
      const cleaned = line
        .replace(/^(strong|excellent|good|proven)\s+/i, '')
        .replace(/\s+skills\.?$/i, '')
        .replace(/\s+and\s+/gi, ', ');
      soft.push(...splitTokens(cleaned));
      continue;
    }

    technical.push(...splitTokens(line));
  }

  const dedupe = (arr: string[]) => {
    const seen = new Set<string>();
    return arr.filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  return {
    technical: dedupe(technical).slice(0, 50),
    soft: dedupe(soft).slice(0, 30),
  };
};

const TECH_STACK_PREFIX_REGEX =
  /^(?:tech\s*stack|technologies|stack|tools(\s*&\s*technologies)?)\s*[:-]\s*/i;

const parseProjectsLines = (lines: string[]) => {
  if (lines.length === 0) return [];
  const projects: Array<{
    id: string;
    name: string;
    technologies: string[];
    link: string;
    startDate: string;
    endDate: string;
    description: string;
  }> = [];

  let current: (typeof projects)[number] | null = null;
  let descLines: string[] = [];
  let collectingTechContinuation = false;

  const flush = () => {
    if (current) {
      current.description = descLines.join('\n');
      projects.push(current);
    }
    current = null;
    descLines = [];
    collectingTechContinuation = false;
  };

  const looksLikeProjectTitle = (idx: number): boolean => {
    const line = lines[idx];
    const nextLine = lines[idx + 1];
    if (
      isBulletLine(line) ||
      TECH_STACK_PREFIX_REGEX.test(line) ||
      isStandaloneDateRange(line) ||
      LINK_LABEL_ONLY_REGEX.test(line)
    ) {
      return false;
    }
    if (!current) return true;
    // Strong signal: next line is a standalone date range or Tech Stack line
    if (
      nextLine &&
      (isStandaloneDateRange(nextLine) || TECH_STACK_PREFIX_REGEX.test(nextLine))
    ) {
      return true;
    }
    // Wrapped continuation of previous bullet starts with lowercase or ends previous sentence
    if (/^[a-z]/.test(line)) return false;
    return false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const urlMatch = line.match(/https?:\/\/[^\s|)]+/i);

    if (looksLikeProjectTitle(i)) {
      flush();
      const dateInTitle = line.match(DATE_RANGE_REGEX);
      const name = line
        .replace(/https?:\/\/[^\s|)]+/i, '')
        .replace(DATE_RANGE_REGEX, '')
        .replace(/[|—–-]+$/, '')
        .trim();
      current = {
        id: crypto.randomUUID(),
        name: (name || 'Project').slice(0, 140),
        technologies: [],
        link: urlMatch?.[0] || '',
        startDate: dateInTitle?.[1]?.trim() || '',
        endDate:
          dateInTitle && !/present|current|ongoing/i.test(dateInTitle[2])
            ? dateInTitle[2].trim()
            : dateInTitle?.[2]?.trim() || '',
        description: '',
      };
      continue;
    }

    if (!current) continue;

    if (isStandaloneDateRange(line)) {
      const dMatch = line.match(DATE_RANGE_REGEX)!;
      current.startDate = dMatch[1].trim();
      current.endDate = dMatch[2].trim();
      collectingTechContinuation = false;
      continue;
    }

    if (TECH_STACK_PREFIX_REGEX.test(line)) {
      const rest = line.replace(TECH_STACK_PREFIX_REGEX, '');
      const techs = rest
        .split(/[,|]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      current.technologies.push(...techs);
      current.technologies = current.technologies.slice(0, 20);
      collectingTechContinuation = /,\s*$/.test(line);
      continue;
    }

    if (
      collectingTechContinuation &&
      !isBulletLine(line) &&
      !LINK_LABEL_ONLY_REGEX.test(line)
    ) {
      const moreTechs = line
        .split(/[,|]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      current.technologies.push(...moreTechs);
      current.technologies = current.technologies.slice(0, 20);
      collectingTechContinuation = /,\s*$/.test(line);
      continue;
    }
    collectingTechContinuation = false;

    if (LINK_LABEL_ONLY_REGEX.test(line)) {
      if (urlMatch && !current.link) current.link = urlMatch[0];
      continue;
    }

    if (urlMatch && !current.link) {
      current.link = urlMatch[0];
    }

    if (isBulletLine(line)) {
      descLines.push(stripBulletPrefix(line));
    } else if (descLines.length > 0) {
      // Wrapped continuation of the previous project bullet
      descLines[descLines.length - 1] = `${descLines[descLines.length - 1]} ${line}`;
    } else {
      descLines.push(line);
    }
  }

  flush();
  return projects.slice(0, 15);
};

const parseCertificationsLines = (lines: string[]) => {
  return lines
    .map((line) => stripBulletPrefix(line))
    .filter(Boolean)
    .slice(0, 20)
    .map((line) => {
      const yearMatch = line.match(/\b(19|20)\d{2}\b/);
      const cleaned = line.replace(/\(?\b(19|20)\d{2}\b\)?/, '').trim();
      const bySep = cleaned.match(/^(.+?)\s+by\s+(.+)$/i);
      const sep = bySep || cleaned.match(/^(.+?)\s*(?:—|–|-|,)\s*(.+)$/);
      return {
        id: crypto.randomUUID(),
        name: (sep?.[1] || cleaned).trim().slice(0, 180),
        issuer: (sep?.[2] || '').trim().slice(0, 140),
        date: yearMatch?.[0] || '',
        credentialId: '',
        link: '',
      };
    });
};

const normalizeProficiency = (
  raw: string
): (typeof LANGUAGE_PROFICIENCIES)[number] => {
  const lower = raw.toLowerCase();
  if (/native|mother/.test(lower)) return 'Native';
  if (/fluent|bilingual|c2|c1/.test(lower)) return 'Fluent';
  if (/professional|working|proficient|b2/.test(lower)) return 'Professional';
  if (/intermediate|conversational|b1/.test(lower)) return 'Intermediate';
  if (/basic|beginner|elementary|a1|a2/.test(lower)) return 'Basic';
  return 'Fluent';
};

const parseLanguagesLines = (lines: string[]) => {
  const joined = lines.join(' • ');
  const tokens = joined
    .split(/[•|,;\n]+/)
    .map((t) => stripBulletPrefix(t))
    .filter(Boolean);

  return tokens.slice(0, 12).map((token) => {
    const parenMatch = token.match(
      /^([^(:-]+?)\s*(?:\(([^)]+)\)|[:-]\s*(.+))$/
    );
    if (parenMatch) {
      return {
        id: crypto.randomUUID(),
        language: parenMatch[1].trim().slice(0, 60),
        proficiency: normalizeProficiency(
          (parenMatch[2] || parenMatch[3] || '').trim()
        ),
      };
    }
    return {
      id: crypto.randomUUID(),
      language: token.slice(0, 60),
      proficiency: 'Fluent' as const,
    };
  });
};

const parseReferencesLines = (lines: string[]) => {
  const joined = lines.join(' ');
  if (/available\s+upon\s+request/i.test(joined)) {
    return { availableOnRequest: true, items: [] };
  }

  const items: Array<{
    id: string;
    name: string;
    designation: string;
    organization: string;
    email: string;
    phone: string;
  }> = [];

  let current: (typeof items)[number] | null = null;
  const flush = () => {
    if (current && current.name) items.push(current);
    current = null;
  };

  for (const line of lines) {
    const emailMatch = line.match(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
    );
    const phoneMatch = line.match(/\+?\d[\d\s\-()]{7,}/);

    if (emailMatch && current) {
      current.email = emailMatch[0];
    } else if (phoneMatch && current && !current.phone) {
      current.phone = phoneMatch[0].trim();
    } else if (!current || current.email || current.phone) {
      flush();
      current = {
        id: crypto.randomUUID(),
        name: stripBulletPrefix(line).slice(0, 140),
        designation: '',
        organization: '',
        email: emailMatch?.[0] || '',
        phone: phoneMatch?.[0]?.trim() || '',
      };
    } else if (!current.designation) {
      current.designation = line.slice(0, 140);
    } else if (!current.organization) {
      current.organization = line.slice(0, 180);
    }
  }
  flush();

  return { availableOnRequest: false, items: items.slice(0, 6) };
};

const buildCustomSections = (
  rawCustom: Array<{ title: string; lines: string[] }>
) => {
  return rawCustom
    .filter((sec) => sec.lines.length > 0)
    .slice(0, 6)
    .map((sec) => ({
      id: crypto.randomUUID(),
      title: sec.title.slice(0, 80),
      items: [
        {
          id: crypto.randomUUID(),
          heading: sec.lines[0].slice(0, 160),
          subheading: '',
          date: '',
          description: sec.lines.slice(1).join('\n').slice(0, 2000),
        },
      ],
    }));
};

export const parseResumeTextToContent = (
  rawText: string,
  templateId: ResumeTemplateId = 'traditional_bd',
  headerLinks: string[] = []
): { content: ResumeContent; parseSummary: ResumeParseSummary } => {
  const lines = normalizeRawLines(rawText);

  if (lines.length === 0 || rawText.trim().length < 20) {
    throw new BadRequestError(
      'No readable text was found in this file. Scanned image-only PDFs are not supported yet—please upload a text-based PDF or Word (.docx) file.'
    );
  }

  const buckets: Record<BuiltinSectionKey, string[]> = {
    header: [],
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    references: [],
    personal: [],
  };
  const customBuckets: Array<{ title: string; lines: string[] }> = [];

  let currentSection: BuiltinSectionKey | 'custom' = 'header';
  let activeCustomBucket: { title: string; lines: string[] } | null = null;
  let summaryHeading =
    templateId === 'traditional_bd'
      ? 'Career Objective'
      : 'Professional Summary';

  for (const line of lines) {
    const detected = detectBuiltinSectionHeading(line);
    if (detected) {
      currentSection = detected;
      activeCustomBucket = null;
      if (detected === 'summary') {
        summaryHeading = toTitleCase(line.replace(/[:–—_-]+$/, '').trim());
      }
      continue;
    }

    if (isCustomSectionHeading(line, currentSection === 'header')) {
      currentSection = 'custom';
      activeCustomBucket = {
        title: toTitleCase(line.replace(/[:–—_-]+$/, '').trim()),
        lines: [],
      };
      customBuckets.push(activeCustomBucket);
      continue;
    }

    if (currentSection === 'custom' && activeCustomBucket) {
      activeCustomBucket.lines.push(line);
    } else if (currentSection !== 'custom') {
      buckets[currentSection].push(line);
    }
  }

  const personalInfo = extractPersonalInfo(
    buckets.header,
    buckets.personal,
    rawText,
    templateId,
    headerLinks
  );
  const summaryText = buckets.summary.join(' ').replace(/\s+/g, ' ').trim().slice(0, 2900);
  const experience = parseExperienceLines(buckets.experience);
  const education = parseEducationLines(buckets.education);
  const skills = parseSkillsLines(buckets.skills);
  const projects = parseProjectsLines(buckets.projects);
  const certifications = parseCertificationsLines(buckets.certifications);
  const languages = parseLanguagesLines(buckets.languages);
  const references = parseReferencesLines(buckets.references);
  const customSections = buildCustomSections(customBuckets);

  const content = resumeContentSchema.parse({
    personalInfo,
    summary: {
      heading: summaryHeading,
      text: summaryText,
    },
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    references,
    customSections,
  });

  const extractedSections: string[] = [];
  if (personalInfo.fullName || personalInfo.email || personalInfo.phone) {
    extractedSections.push('Personal Information');
  }
  if (summaryText) extractedSections.push('Summary');
  if (experience.length > 0) extractedSections.push('Work Experience');
  if (education.length > 0) extractedSections.push('Education');
  if (skills.technical.length > 0 || skills.soft.length > 0) {
    extractedSections.push('Skills');
  }
  if (projects.length > 0) extractedSections.push('Projects');
  if (certifications.length > 0) extractedSections.push('Certifications');
  if (languages.length > 0) extractedSections.push('Languages');
  if (references.availableOnRequest || references.items.length > 0) {
    extractedSections.push('References');
  }
  if (customSections.length > 0) {
    extractedSections.push(...customSections.map((c) => c.title));
  }

  const warnings: string[] = [];
  if (!personalInfo.fullName) {
    warnings.push('Could not automatically detect your full name.');
  }
  if (extractedSections.length <= 1) {
    warnings.push(
      'Limited standard section headings were detected. Please review and organize your details in the editor.'
    );
  }

  return {
    content,
    parseSummary: { extractedSections, warnings },
  };
};
