import {
  displayCleanUrl,
  formatDateRange,
  getFontScaleMultiplier,
  getFontStackCss,
  getVisibleOrderedSections,
  normalizeUrl,
  RenderableResume,
  splitBulletLines,
} from '@/features/resumes/utils/resumeHelpers';

type Props = {
  resume: RenderableResume;
};

export default function ModernProTemplate({ resume }: Props) {
  const { content, themeConfig, photoUrl } = resume;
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

  const accent = themeConfig.accentColor || '#0f766e';
  const fontFamily = getFontStackCss(themeConfig.fontFamily || 'jakarta');
  const scale = getFontScaleMultiplier(themeConfig.fontSize || 'md');
  const showPhoto = Boolean(themeConfig.showPhoto && photoUrl);
  const isSidebarLayout = themeConfig.photoPosition === 'sidebar';
  const photoLeft = themeConfig.photoPosition === 'top-left';
  const visibleSections = getVisibleOrderedSections(resume);

  const photoRadius =
    themeConfig.photoShape === 'circle'
      ? '9999px'
      : themeConfig.photoShape === 'rounded'
        ? '12px'
        : '4px';

  const sidebarSections = new Set(['skills', 'languages']);
  const mainSections = isSidebarLayout
    ? visibleSections.filter((s) => !sidebarSections.has(s))
    : visibleSections;

  const renderSectionHeader = (title: string) => (
    <div className="flex items-center gap-2.5 mb-2.5">
      <h2
        style={{ color: accent, fontSize: `${12 * scale}px` }}
        className="font-bold uppercase tracking-[0.12em] shrink-0"
      >
        {title}
      </h2>
      <div className="h-px bg-gray-200 flex-1" />
    </div>
  );

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <section key="summary" className="mb-5 break-inside-avoid">
            {renderSectionHeader(summary.heading || 'Professional Summary')}
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {summary.text}
            </p>
          </section>
        );

      case 'experience':
        return (
          <section key="experience" className="mb-5">
            {renderSectionHeader('Work Experience')}
            <div className="space-y-3.5">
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
                    <div key={item.id} className="break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-3">
                        <h3 className="font-bold text-gray-900 text-[1.04em]">
                          {item.position || 'Role'}
                        </h3>
                        {dates && (
                          <span
                            style={{ color: accent }}
                            className="text-[0.86em] font-semibold shrink-0"
                          >
                            {dates}
                          </span>
                        )}
                      </div>
                      <div className="text-gray-600 font-medium text-[0.92em]">
                        {item.company}
                        {item.location ? ` · ${item.location}` : ''}
                      </div>
                      {bullets.length > 0 && (
                        <ul className="list-disc pl-4 space-y-0.5 text-gray-700 mt-1.5">
                          {bullets.map((line, i) => (
                            <li key={i} className="leading-snug">
                              {line}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>
        );

      case 'education':
        return (
          <section key="education" className="mb-5">
            {renderSectionHeader('Education')}
            <div className="space-y-2.5">
              {education
                .filter(
                  (e) =>
                    e.institution.trim() ||
                    e.degree.trim() ||
                    e.department.trim()
                )
                .map((edu) => (
                  <div key={edu.id} className="break-inside-avoid">
                    <div className="flex justify-between items-baseline gap-3">
                      <h3 className="font-bold text-gray-900">
                        {edu.degree}
                        {edu.department ? ` in ${edu.department}` : ''}
                      </h3>
                      <span className="text-gray-500 text-[0.88em] shrink-0">
                        {edu.currentlyStudying
                          ? edu.startYear
                            ? `${edu.startYear} – Present`
                            : 'Present'
                          : formatDateRange(edu.startYear, edu.graduationYear)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline text-gray-600 text-[0.92em]">
                      <span>{edu.institution}</span>
                      {edu.result && (
                        <span className="font-semibold text-gray-800">
                          {edu.result}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        );

      case 'skills':
        return (
          <section key="skills" className="mb-5 break-inside-avoid">
            {renderSectionHeader('Skills')}
            <div className="space-y-2">
              {skills.technical.length > 0 && (
                <div>
                  <div className="text-[0.85em] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Technical
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.technical.map((skill, idx) => (
                      <span
                        key={idx}
                        style={{
                          backgroundColor: `${accent}14`,
                          color: accent,
                        }}
                        className="px-2 py-0.5 rounded text-[0.88em] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {skills.soft.length > 0 && (
                <div>
                  <div className="text-[0.85em] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Soft Skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.soft.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[0.88em] bg-gray-100 text-gray-700 font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'projects':
        return (
          <section key="projects" className="mb-5">
            {renderSectionHeader('Projects')}
            <div className="space-y-3">
              {projects
                .filter((p) => p.name.trim() || p.description.trim())
                .map((proj) => {
                  const dates = formatDateRange(proj.startDate, proj.endDate);
                  return (
                    <div key={proj.id} className="break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-3">
                        <div className="font-bold text-gray-900">
                          {proj.name}
                          {proj.link && (
                            <a
                              href={normalizeUrl(proj.link)}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: accent }}
                              className="ml-2 font-normal text-[0.86em] underline"
                            >
                              {displayCleanUrl(proj.link)}
                            </a>
                          )}
                        </div>
                        {dates && (
                          <span className="text-gray-500 text-[0.86em] shrink-0">
                            {dates}
                          </span>
                        )}
                      </div>
                      {proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {proj.technologies.map((tech, idx) => (
                            <span
                              key={idx}
                              className="text-[0.8em] px-1.5 py-0.5 rounded bg-gray-100 text-gray-700"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      {proj.description && (
                        <p className="text-gray-700 mt-1 leading-snug whitespace-pre-line">
                          {proj.description}
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          </section>
        );

      case 'certifications':
        return (
          <section key="certifications" className="mb-5 break-inside-avoid">
            {renderSectionHeader('Certifications')}
            <div className="space-y-1.5">
              {certifications
                .filter((c) => c.name.trim() || c.issuer.trim())
                .map((cert) => (
                  <div
                    key={cert.id}
                    className="flex justify-between items-baseline gap-3"
                  >
                    <div>
                      <span className="font-semibold text-gray-900">
                        {cert.name}
                      </span>
                      {cert.issuer && (
                        <span className="text-gray-600"> · {cert.issuer}</span>
                      )}
                    </div>
                    {cert.date && (
                      <span className="text-gray-500 text-[0.88em] shrink-0">
                        {cert.date}
                      </span>
                    )}
                  </div>
                ))}
            </div>
          </section>
        );

      case 'languages':
        return (
          <section key="languages" className="mb-5 break-inside-avoid">
            {renderSectionHeader('Languages')}
            <div className="flex flex-wrap gap-3">
              {languages
                .filter((l) => l.language.trim())
                .map((lang) => (
                  <div
                    key={lang.id}
                    className="px-2.5 py-1 rounded bg-gray-50 border border-gray-200 text-[0.9em]"
                  >
                    <span className="font-semibold text-gray-900">
                      {lang.language}
                    </span>{' '}
                    <span className="text-gray-500">({lang.proficiency})</span>
                  </div>
                ))}
            </div>
          </section>
        );

      case 'references':
        return (
          <section key="references" className="mb-5 break-inside-avoid">
            {renderSectionHeader('References')}
            {references.availableOnRequest ? (
              <p className="text-gray-600 italic">Available upon request.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {references.items
                  .filter((r) => r.name.trim())
                  .map((ref) => (
                    <div
                      key={ref.id}
                      className="p-2.5 rounded-md border border-gray-200"
                    >
                      <div className="font-bold text-gray-900">{ref.name}</div>
                      {(ref.designation || ref.organization) && (
                        <div className="text-gray-600 text-[0.88em]">
                          {[ref.designation, ref.organization]
                            .filter(Boolean)
                            .join(', ')}
                        </div>
                      )}
                      {ref.email && (
                        <div className="text-gray-600 text-[0.85em] mt-0.5">
                          {ref.email}
                        </div>
                      )}
                      {ref.phone && (
                        <div className="text-gray-600 text-[0.85em]">
                          {ref.phone}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </section>
        );

      default: {
        const custom = customSections.find((s) => s.id === sectionId);
        if (!custom) return null;
        return (
          <section key={custom.id} className="mb-5">
            {renderSectionHeader(custom.title)}
            <div className="space-y-2.5">
              {custom.items
                .filter((i) => i.heading.trim() || i.description.trim())
                .map((item) => (
                  <div key={item.id} className="break-inside-avoid">
                    <div className="flex justify-between items-baseline gap-3">
                      <div>
                        <span className="font-bold text-gray-900">
                          {item.heading}
                        </span>
                        {item.subheading && (
                          <span className="text-gray-600">
                            {' '}
                            · {item.subheading}
                          </span>
                        )}
                      </div>
                      {item.date && (
                        <span className="text-gray-500 text-[0.86em] shrink-0">
                          {item.date}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-gray-700 mt-0.5 leading-snug whitespace-pre-line">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </section>
        );
      }
    }
  };

  if (isSidebarLayout) {
    const showSkillsInSidebar = visibleSections.includes('skills');
    const showLanguagesInSidebar = visibleSections.includes('languages');

    return (
      <div
        style={{
          fontFamily,
          fontSize: `${11 * scale}px`,
          color: '#111827',
        }}
        className="bg-white w-full min-h-[1123px] flex leading-normal"
      >
        {/* Left Sidebar */}
        <aside
          style={{ backgroundColor: `${accent}0D`, borderColor: `${accent}26` }}
          className="w-[31%] shrink-0 px-6 py-9 border-r flex flex-col gap-5"
        >
          {showPhoto && photoUrl && (
            <div className="flex justify-center">
              <div
                style={{
                  borderRadius: photoRadius,
                  borderColor: accent,
                }}
                className={`overflow-hidden border-2 bg-white shadow-sm ${
                  themeConfig.photoShape === 'rectangle'
                    ? 'w-[108px] h-[134px]'
                    : 'w-[116px] h-[116px]'
                }`}
              >
                <img
                  src={photoUrl}
                  alt={personalInfo.fullName || 'Profile'}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Contact */}
          <div>
            <h2
              style={{ color: accent }}
              className="text-[0.95em] font-bold uppercase tracking-[0.12em] pb-1.5 mb-2 border-b border-gray-300"
            >
              Contact
            </h2>
            <div className="space-y-1.5 text-gray-700 text-[0.92em] break-words">
              {personalInfo.email && <div>{personalInfo.email}</div>}
              {personalInfo.phone && <div>{personalInfo.phone}</div>}
              {personalInfo.address && <div>{personalInfo.address}</div>}
              {personalInfo.linkedin && (
                <div>
                  <a
                    href={normalizeUrl(personalInfo.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: accent }}
                    className="underline"
                  >
                    {displayCleanUrl(personalInfo.linkedin)}
                  </a>
                </div>
              )}
              {personalInfo.github && (
                <div>
                  <a
                    href={normalizeUrl(personalInfo.github)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: accent }}
                    className="underline"
                  >
                    {displayCleanUrl(personalInfo.github)}
                  </a>
                </div>
              )}
              {personalInfo.portfolio && (
                <div>
                  <a
                    href={normalizeUrl(personalInfo.portfolio)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: accent }}
                    className="underline"
                  >
                    {displayCleanUrl(personalInfo.portfolio)}
                  </a>
                </div>
              )}
            </div>
          </div>

          {showSkillsInSidebar && (
            <div>
              <h2
                style={{ color: accent }}
                className="text-[0.95em] font-bold uppercase tracking-[0.12em] pb-1.5 mb-2 border-b border-gray-300"
              >
                Skills
              </h2>
              {skills.technical.length > 0 && (
                <div className="mb-2.5">
                  <div className="text-[0.82em] uppercase tracking-wider font-semibold text-gray-500 mb-1">
                    Technical
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {skills.technical.map((skill, idx) => (
                      <span
                        key={idx}
                        style={{
                          backgroundColor: `${accent}18`,
                          color: accent,
                        }}
                        className="px-2 py-0.5 rounded text-[0.86em] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {skills.soft.length > 0 && (
                <div>
                  <div className="text-[0.82em] uppercase tracking-wider font-semibold text-gray-500 mb-1">
                    Soft Skills
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {skills.soft.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[0.86em] bg-white border border-gray-200 text-gray-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {showLanguagesInSidebar && (
            <div>
              <h2
                style={{ color: accent }}
                className="text-[0.95em] font-bold uppercase tracking-[0.12em] pb-1.5 mb-2 border-b border-gray-300"
              >
                Languages
              </h2>
              <div className="space-y-1 text-[0.92em]">
                {languages
                  .filter((l) => l.language.trim())
                  .map((lang) => (
                    <div key={lang.id} className="flex justify-between gap-2">
                      <span className="font-semibold text-gray-800">
                        {lang.language}
                      </span>
                      <span className="text-gray-500">{lang.proficiency}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {personalInfo.showPersonalDetails &&
            (personalInfo.dateOfBirth ||
              personalInfo.nationality ||
              personalInfo.permanentAddress) && (
              <div>
                <h2
                  style={{ color: accent }}
                  className="text-[0.95em] font-bold uppercase tracking-[0.12em] pb-1.5 mb-2 border-b border-gray-300"
                >
                  Personal
                </h2>
                <div className="space-y-1 text-[0.9em] text-gray-700">
                  {personalInfo.dateOfBirth && (
                    <div>
                      <span className="font-semibold">DOB:</span>{' '}
                      {personalInfo.dateOfBirth}
                    </div>
                  )}
                  {personalInfo.nationality && (
                    <div>
                      <span className="font-semibold">Nationality:</span>{' '}
                      {personalInfo.nationality}
                    </div>
                  )}
                  {personalInfo.permanentAddress && (
                    <div>
                      <span className="font-semibold">Permanent:</span>{' '}
                      {personalInfo.permanentAddress}
                    </div>
                  )}
                </div>
              </div>
            )}
        </aside>

        {/* Right Main Column */}
        <main className="flex-1 px-8 py-9 min-w-0">
          <header
            style={{ borderColor: accent }}
            className="pb-4 mb-5 border-b-2"
          >
            <h1
              style={{ fontSize: `${25 * scale}px`, color: '#0f172a' }}
              className="font-extrabold tracking-tight leading-tight"
            >
              {personalInfo.fullName || 'Your Full Name'}
            </h1>
            {personalInfo.headline && (
              <p
                style={{ color: accent }}
                className="font-semibold text-[1.12em] mt-1"
              >
                {personalInfo.headline}
              </p>
            )}
          </header>

          <div>{mainSections.map(renderSection)}</div>
        </main>
      </div>
    );
  }

  // Top Header Modern Layout (top-left or top-right photo)
  return (
    <div
      style={{
        fontFamily,
        fontSize: `${11 * scale}px`,
        color: '#111827',
      }}
      className="bg-white w-full min-h-[1123px] px-11 py-10 leading-normal"
    >
      <header
        style={{ borderColor: accent }}
        className={`flex items-center justify-between gap-6 pb-5 mb-6 border-b-2 ${
          photoLeft ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <div className="flex-1 min-w-0">
          <h1
            style={{ fontSize: `${26 * scale}px`, color: '#0f172a' }}
            className="font-extrabold tracking-tight leading-tight"
          >
            {personalInfo.fullName || 'Your Full Name'}
          </h1>
          {personalInfo.headline && (
            <p
              style={{ color: accent }}
              className="font-semibold text-[1.12em] mt-0.5"
            >
              {personalInfo.headline}
            </p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-gray-600 text-[0.92em] mt-2.5">
            {personalInfo.email && <span>{personalInfo.email}</span>}
            {personalInfo.phone && <span>{personalInfo.phone}</span>}
            {personalInfo.address && <span>{personalInfo.address}</span>}
            {personalInfo.linkedin && (
              <a
                href={normalizeUrl(personalInfo.linkedin)}
                target="_blank"
                rel="noreferrer"
                style={{ color: accent }}
                className="underline"
              >
                {displayCleanUrl(personalInfo.linkedin)}
              </a>
            )}
            {personalInfo.portfolio && (
              <a
                href={normalizeUrl(personalInfo.portfolio)}
                target="_blank"
                rel="noreferrer"
                style={{ color: accent }}
                className="underline"
              >
                {displayCleanUrl(personalInfo.portfolio)}
              </a>
            )}
            {personalInfo.github && (
              <a
                href={normalizeUrl(personalInfo.github)}
                target="_blank"
                rel="noreferrer"
                style={{ color: accent }}
                className="underline"
              >
                {displayCleanUrl(personalInfo.github)}
              </a>
            )}
          </div>
        </div>

        {showPhoto && photoUrl && (
          <div
            style={{ borderRadius: photoRadius, borderColor: accent }}
            className={`shrink-0 overflow-hidden border-2 bg-gray-100 ${
              themeConfig.photoShape === 'rectangle'
                ? 'w-[96px] h-[118px]'
                : 'w-[100px] h-[100px]'
            }`}
          >
            <img
              src={photoUrl}
              alt={personalInfo.fullName || 'Profile'}
              crossOrigin="anonymous"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </header>

      <div>{visibleSections.map(renderSection)}</div>

      {personalInfo.showPersonalDetails &&
        (personalInfo.dateOfBirth ||
          personalInfo.nationality ||
          personalInfo.permanentAddress) && (
          <section className="mt-4 break-inside-avoid">
            {renderSectionHeader('Personal Details')}
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-700">
              {personalInfo.dateOfBirth && (
                <span>
                  <strong className="text-gray-900">Date of Birth:</strong>{' '}
                  {personalInfo.dateOfBirth}
                </span>
              )}
              {personalInfo.nationality && (
                <span>
                  <strong className="text-gray-900">Nationality:</strong>{' '}
                  {personalInfo.nationality}
                </span>
              )}
              {personalInfo.permanentAddress && (
                <span>
                  <strong className="text-gray-900">Permanent Address:</strong>{' '}
                  {personalInfo.permanentAddress}
                </span>
              )}
            </div>
          </section>
        )}
    </div>
  );
}
