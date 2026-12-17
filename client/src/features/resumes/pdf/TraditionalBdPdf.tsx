import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import {
  displayCleanUrl,
  formatDateRange,
  getFontScaleMultiplier,
  getVisibleOrderedSections,
  normalizeUrl,
  RenderableResume,
  splitBulletLines,
} from '@/features/resumes/utils/resumeHelpers';

type Props = {
  resume: RenderableResume;
  resolvedPhotoSrc?: string | null;
};

const getPdfFont = (fontFamily: RenderableResume['themeConfig']['fontFamily']) =>
  fontFamily === 'georgia' || fontFamily === 'times'
    ? 'Times-Roman'
    : 'Helvetica';

const getPdfBoldFont = (
  fontFamily: RenderableResume['themeConfig']['fontFamily']
) =>
  fontFamily === 'georgia' || fontFamily === 'times'
    ? 'Times-Bold'
    : 'Helvetica-Bold';

const getPdfItalicFont = (
  fontFamily: RenderableResume['themeConfig']['fontFamily']
) =>
  fontFamily === 'georgia' || fontFamily === 'times'
    ? 'Times-Italic'
    : 'Helvetica-Oblique';

export default function TraditionalBdPdf({ resume, resolvedPhotoSrc }: Props) {
  const { content, themeConfig } = resume;
  const {
    personalInfo,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    references,
    customSections,
  } = content;

  const accent = themeConfig.accentColor || '#1e293b';
  const scale = getFontScaleMultiplier(themeConfig.fontSize || 'md');
  const fontRegular = getPdfFont(themeConfig.fontFamily || 'georgia');
  const fontBold = getPdfBoldFont(themeConfig.fontFamily || 'georgia');
  const fontItalic = getPdfItalicFont(themeConfig.fontFamily || 'georgia');
  const showPhoto = Boolean(themeConfig.showPhoto && resolvedPhotoSrc);
  const photoLeft = themeConfig.photoPosition === 'top-left';
  const visibleSections = getVisibleOrderedSections(resume);

  const photoRadius =
    themeConfig.photoShape === 'circle'
      ? 50
      : themeConfig.photoShape === 'rounded'
        ? 6
        : 2;

  const styles = StyleSheet.create({
    page: {
      fontFamily: fontRegular,
      fontSize: 10 * scale,
      color: '#111827',
      paddingTop: 34,
      paddingBottom: 36,
      paddingHorizontal: 40,
      lineHeight: 1.42,
    },
    topBar: {
      height: 5,
      backgroundColor: accent,
      marginBottom: 14,
    },
    header: {
      flexDirection: photoLeft ? 'row-reverse' : 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      borderBottomWidth: 1.5,
      borderBottomColor: '#d1d5db',
      paddingBottom: 12,
      marginBottom: 14,
      gap: 16,
    },
    headerInfo: {
      flex: 1,
    },
    cvLabel: {
      fontFamily: fontBold,
      fontSize: 8.5 * scale,
      color: accent,
      letterSpacing: 1.8,
      textTransform: 'uppercase',
      marginBottom: 3,
    },
    name: {
      fontFamily: fontBold,
      fontSize: 20 * scale,
      color: accent,
      lineHeight: 1.15,
    },
    headline: {
      fontSize: 11 * scale,
      color: '#374151',
      marginTop: 2,
    },
    contactBlock: {
      marginTop: 7,
      fontSize: 9.2 * scale,
      color: '#1f2937',
    },
    contactRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginTop: 2,
    },
    boldLabel: {
      fontFamily: fontBold,
      color: '#111827',
    },
    link: {
      color: accent,
      textDecoration: 'underline',
    },
    photoFrame: {
      width: 78,
      height: 98,
      borderWidth: 1.5,
      borderColor: accent,
      borderRadius: photoRadius,
      overflow: 'hidden',
    },
    photo: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
    section: {
      marginBottom: 12,
    },
    sectionHeading: {
      fontFamily: fontBold,
      fontSize: 10.5 * scale,
      color: accent,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      borderBottomWidth: 1.2,
      borderBottomColor: accent,
      paddingBottom: 2,
      marginBottom: 7,
    },
    entry: {
      marginBottom: 8,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 8,
    },
    entryTitle: {
      fontFamily: fontBold,
      color: '#111827',
    },
    muted: {
      color: '#4b5563',
      fontSize: 9 * scale,
    },
    italic: {
      fontFamily: fontItalic,
      color: '#4b5563',
      fontSize: 9 * scale,
    },
    bulletRow: {
      flexDirection: 'row',
      marginTop: 2,
      paddingLeft: 8,
    },
    bulletDot: {
      width: 10,
      fontSize: 9.5 * scale,
    },
    bulletText: {
      flex: 1,
    },
    table: {
      borderWidth: 0.8,
      borderColor: '#9ca3af',
    },
    tableHeaderRow: {
      flexDirection: 'row',
      backgroundColor: '#f3f4f6',
      borderBottomWidth: 0.8,
      borderBottomColor: '#9ca3af',
    },
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: 0.6,
      borderBottomColor: '#d1d5db',
    },
    tableCell: {
      paddingVertical: 4,
      paddingHorizontal: 6,
      borderRightWidth: 0.6,
      borderRightColor: '#d1d5db',
    },
    refGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    refCard: {
      width: '48%',
      borderWidth: 0.7,
      borderColor: '#d1d5db',
      borderRadius: 3,
      padding: 7,
      backgroundColor: '#fafafa',
    },
    personalGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    personalItem: {
      width: '48%',
    },
  });

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <View key="summary" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              {summary.heading || 'Career Objective'}
            </Text>
            <Text>{summary.text}</Text>
          </View>
        );

      case 'experience':
        return (
          <View key="experience" style={styles.section}>
            <Text style={styles.sectionHeading} minPresenceAhead={40}>
              Work Experience
            </Text>
            {experience
              .filter(
                (e) =>
                  e.company.trim() ||
                  e.position.trim() ||
                  e.responsibilities.trim()
              )
              .map((item) => {
                const bullets = splitBulletLines(item.responsibilities);
                const dates = formatDateRange(
                  item.startDate,
                  item.endDate,
                  item.current
                );
                return (
                  <View key={item.id} style={styles.entry} wrap={false}>
                    <View style={styles.rowBetween}>
                      <Text>
                        <Text style={styles.entryTitle}>
                          {item.position || 'Role'}
                        </Text>
                        {item.company ? ` — ${item.company}` : ''}
                      </Text>
                      {dates ? <Text style={styles.muted}>{dates}</Text> : null}
                    </View>
                    {item.location ? (
                      <Text style={styles.italic}>{item.location}</Text>
                    ) : null}
                    {bullets.map((line, idx) => (
                      <View key={idx} style={styles.bulletRow}>
                        <Text style={styles.bulletDot}>•</Text>
                        <Text style={styles.bulletText}>{line}</Text>
                      </View>
                    ))}
                  </View>
                );
              })}
          </View>
        );

      case 'education': {
        const validEdu = education.filter(
          (e) => e.institution.trim() || e.degree.trim() || e.department.trim()
        );
        return (
          <View key="education" style={styles.section}>
            <Text style={styles.sectionHeading} minPresenceAhead={50}>
              Academic Qualifications
            </Text>
            <View style={styles.table}>
              <View style={styles.tableHeaderRow} wrap={false}>
                <Text
                  style={[styles.tableCell, styles.boldLabel, { width: '32%' }]}
                >
                  Degree / Exam
                </Text>
                <Text
                  style={[styles.tableCell, styles.boldLabel, { width: '34%' }]}
                >
                  Institution
                </Text>
                <Text
                  style={[styles.tableCell, styles.boldLabel, { width: '19%' }]}
                >
                  Result
                </Text>
                <Text
                  style={[
                    styles.tableCell,
                    styles.boldLabel,
                    { width: '15%', borderRightWidth: 0 },
                  ]}
                >
                  Year
                </Text>
              </View>
              {validEdu.map((edu, idx) => (
                <View
                  key={edu.id}
                  style={[
                    styles.tableRow,
                    idx === validEdu.length - 1 ? { borderBottomWidth: 0 } : {},
                  ]}
                  wrap={false}
                >
                  <View style={[styles.tableCell, { width: '32%' }]}>
                    <Text style={styles.entryTitle}>{edu.degree}</Text>
                    {edu.department ? (
                      <Text style={styles.muted}>{edu.department}</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.tableCell, { width: '34%' }]}>
                    {edu.institution}
                  </Text>
                  <Text style={[styles.tableCell, { width: '19%' }]}>
                    {edu.result || '—'}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      { width: '15%', borderRightWidth: 0 },
                    ]}
                  >
                    {edu.currentlyStudying
                      ? edu.startYear
                        ? `${edu.startYear}–Present`
                        : 'Ongoing'
                      : edu.graduationYear || '—'}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        );
      }

      case 'skills':
        return (
          <View key="skills" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              Skills & Competencies
            </Text>
            {skills.technical.length > 0 && (
              <Text style={{ marginBottom: 3 }}>
                <Text style={styles.boldLabel}>Technical Skills: </Text>
                {skills.technical.join(', ')}
              </Text>
            )}
            {skills.soft.length > 0 && (
              <Text>
                <Text style={styles.boldLabel}>Soft Skills: </Text>
                {skills.soft.join(', ')}
              </Text>
            )}
          </View>
        );

      case 'projects':
        return (
          <View key="projects" style={styles.section}>
            <Text style={styles.sectionHeading} minPresenceAhead={40}>
              Projects
            </Text>
            {projects
              .filter((p) => p.name.trim() || p.description.trim())
              .map((proj) => {
                const dates = formatDateRange(proj.startDate, proj.endDate);
                return (
                  <View key={proj.id} style={styles.entry} wrap={false}>
                    <View style={styles.rowBetween}>
                      <Text>
                        <Text style={styles.entryTitle}>{proj.name}</Text>
                        {proj.link ? '  ' : ''}
                        {proj.link ? (
                          <Link
                            src={normalizeUrl(proj.link)}
                            style={styles.link}
                          >
                            {displayCleanUrl(proj.link)}
                          </Link>
                        ) : null}
                      </Text>
                      {dates ? <Text style={styles.muted}>{dates}</Text> : null}
                    </View>
                    {proj.technologies.length > 0 && (
                      <Text style={styles.muted}>
                        <Text style={styles.boldLabel}>Technologies: </Text>
                        {proj.technologies.join(', ')}
                      </Text>
                    )}
                    {proj.description ? (
                      <Text style={{ marginTop: 2 }}>{proj.description}</Text>
                    ) : null}
                  </View>
                );
              })}
          </View>
        );

      case 'certifications':
        return (
          <View key="certifications" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              Certifications & Training
            </Text>
            {certifications
              .filter((c) => c.name.trim() || c.issuer.trim())
              .map((cert) => (
                <View
                  key={cert.id}
                  style={[styles.rowBetween, { marginBottom: 3 }]}
                >
                  <Text style={{ flex: 1 }}>
                    <Text style={styles.entryTitle}>{cert.name}</Text>
                    {cert.issuer ? ` — ${cert.issuer}` : ''}
                    {cert.credentialId ? ` (ID: ${cert.credentialId})` : ''}
                  </Text>
                  {cert.date ? (
                    <Text style={styles.muted}>{cert.date}</Text>
                  ) : null}
                </View>
              ))}
          </View>
        );

      case 'languages':
        return (
          <View key="languages" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              Language Proficiency
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
              {languages
                .filter((l) => l.language.trim())
                .map((lang) => (
                  <Text key={lang.id}>
                    <Text style={styles.boldLabel}>{lang.language}: </Text>
                    {lang.proficiency}
                  </Text>
                ))}
            </View>
          </View>
        );

      case 'references':
        return (
          <View key="references" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={40}>
              References
            </Text>
            {references.availableOnRequest ? (
              <Text style={styles.italic}>Available upon request.</Text>
            ) : (
              <View style={styles.refGrid}>
                {references.items
                  .filter((r) => r.name.trim())
                  .map((ref) => (
                    <View key={ref.id} style={styles.refCard} wrap={false}>
                      <Text style={styles.entryTitle}>{ref.name}</Text>
                      {ref.designation ? (
                        <Text style={styles.muted}>{ref.designation}</Text>
                      ) : null}
                      {ref.organization ? (
                        <Text style={styles.muted}>{ref.organization}</Text>
                      ) : null}
                      {ref.phone ? (
                        <Text style={[styles.muted, { marginTop: 2 }]}>
                          Phone: {ref.phone}
                        </Text>
                      ) : null}
                      {ref.email ? (
                        <Text style={styles.muted}>Email: {ref.email}</Text>
                      ) : null}
                    </View>
                  ))}
              </View>
            )}
          </View>
        );

      default: {
        const custom = customSections.find((s) => s.id === sectionId);
        if (!custom) return null;
        return (
          <View key={custom.id} style={styles.section}>
            <Text style={styles.sectionHeading} minPresenceAhead={40}>
              {custom.title}
            </Text>
            {custom.items
              .filter((i) => i.heading.trim() || i.description.trim())
              .map((item) => (
                <View key={item.id} style={styles.entry} wrap={false}>
                  <View style={styles.rowBetween}>
                    <Text>
                      <Text style={styles.entryTitle}>{item.heading}</Text>
                      {item.subheading ? ` — ${item.subheading}` : ''}
                    </Text>
                    {item.date ? (
                      <Text style={styles.muted}>{item.date}</Text>
                    ) : null}
                  </View>
                  {item.description ? (
                    <Text style={{ marginTop: 2 }}>{item.description}</Text>
                  ) : null}
                </View>
              ))}
          </View>
        );
      }
    }
  };

  return (
    <Document title={resume.title || personalInfo.fullName || 'Resume'}>
      <Page size="A4" style={styles.page}>
        <View style={styles.topBar} />
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <Text style={styles.cvLabel}>Curriculum Vitae</Text>
            <Text style={styles.name}>
              {personalInfo.fullName || 'Your Full Name'}
            </Text>
            {personalInfo.headline ? (
              <Text style={styles.headline}>{personalInfo.headline}</Text>
            ) : null}
            <View style={styles.contactBlock}>
              {personalInfo.address ? (
                <Text>
                  <Text style={styles.boldLabel}>Address: </Text>
                  {personalInfo.address}
                </Text>
              ) : null}
              <View style={styles.contactRow}>
                {personalInfo.phone ? (
                  <Text>
                    <Text style={styles.boldLabel}>Phone: </Text>
                    {personalInfo.phone}
                  </Text>
                ) : null}
                {personalInfo.email ? (
                  <Text>
                    <Text style={styles.boldLabel}>Email: </Text>
                    {personalInfo.email}
                  </Text>
                ) : null}
              </View>
              {(personalInfo.linkedin ||
                personalInfo.portfolio ||
                personalInfo.github) && (
                <View style={styles.contactRow}>
                  {personalInfo.linkedin ? (
                    <Link
                      src={normalizeUrl(personalInfo.linkedin)}
                      style={styles.link}
                    >
                      LinkedIn: {displayCleanUrl(personalInfo.linkedin)}
                    </Link>
                  ) : null}
                  {personalInfo.portfolio ? (
                    <Link
                      src={normalizeUrl(personalInfo.portfolio)}
                      style={styles.link}
                    >
                      Portfolio: {displayCleanUrl(personalInfo.portfolio)}
                    </Link>
                  ) : null}
                  {personalInfo.github ? (
                    <Link
                      src={normalizeUrl(personalInfo.github)}
                      style={styles.link}
                    >
                      GitHub: {displayCleanUrl(personalInfo.github)}
                    </Link>
                  ) : null}
                </View>
              )}
            </View>
          </View>

          {showPhoto && resolvedPhotoSrc ? (
            <View style={styles.photoFrame}>
              <Image src={resolvedPhotoSrc} style={styles.photo} />
            </View>
          ) : null}
        </View>

        {visibleSections.map(renderSection)}

        {personalInfo.showPersonalDetails &&
          (personalInfo.dateOfBirth ||
            personalInfo.nationality ||
            personalInfo.permanentAddress) && (
            <View style={styles.section} wrap={false}>
              <Text style={styles.sectionHeading} minPresenceAhead={30}>
                Personal Information
              </Text>
              <View style={styles.personalGrid}>
                {personalInfo.dateOfBirth ? (
                  <Text style={styles.personalItem}>
                    <Text style={styles.boldLabel}>Date of Birth: </Text>
                    {personalInfo.dateOfBirth}
                  </Text>
                ) : null}
                {personalInfo.nationality ? (
                  <Text style={styles.personalItem}>
                    <Text style={styles.boldLabel}>Nationality: </Text>
                    {personalInfo.nationality}
                  </Text>
                ) : null}
                {personalInfo.permanentAddress ? (
                  <Text style={{ width: '100%' }}>
                    <Text style={styles.boldLabel}>Permanent Address: </Text>
                    {personalInfo.permanentAddress}
                  </Text>
                ) : null}
              </View>
            </View>
          )}
      </Page>
    </Document>
  );
}
