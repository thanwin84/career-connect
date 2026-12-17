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

export default function TraditionalBdTemplate({ resume }: Props) {
  const { content, themeConfig, photoUrl } = resume;
  const { personalInfo, summary, experience, education, skills, projects, certifications, languages, references, customSections } = content;

  const accent = themeConfig.accentColor || '#1e293b';
  const fontFamily = getFontStackCss(themeConfig.fontFamily || 'georgia');
  const scale = getFontScaleMultiplier(themeConfig.fontSize || 'md');
  const showPhoto = Boolean(themeConfig.showPhoto && photoUrl);
  const photoLeft = themeConfig.photoPosition === 'top-left';
  const visibleSections = getVisibleOrderedSections(resume);

  const photoRadius =
    themeConfig.photoShape === 'circle'
      ? '9999px'
      : themeConfig.photoShape === 'rounded'
        ? '8px'
        : '2px';

  const sectionHeadingStyle: React.CSSProperties = {
    color: accent,
    borderBottom: `1.5px solid ${accent}`,
    fontSize: `${12.5 * scale}px`,
    letterSpacing: '0.07em',
  };

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <section key="summary" className="mb-4 break-inside-avoid">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2"
            >
              {summary.heading || 'Career Objective'}
            </h2>
            <p className="text-gray-800 leading-relaxed whitespace-pre-line">
              {summary.text}
            </p>
          </section>
        );

      case 'experience':
        return (
          <section key="experience" className="mb-4">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2.5"
            >
              Work Experience
            </h2>
            <div className="space-y-3">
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
                      <div className="flex justify-between items-baseline gap-4">
                        <h3 className="font-bold text-gray-900">
                          {item.position || 'Role'}
                          {item.company ? (
                            <span className="font-normal text-gray-700">
                              {' '}
                              — {item.company}
                            </span>
                          ) : null}
                        </h3>
                        {dates && (
                          <span className="text-gray-600 text-[0.9em] shrink-0 font-medium">
                            {dates}
                          </span>
                        )}
                      </div>
                      {item.location && (
                        <p className="text-gray-600 text-[0.88em] italic mb-1">
                          {item.location}
                        </p>
                      )}
                      {bullets.length > 0 && (
                        <ul className="list-disc pl-5 space-y-0.5 text-gray-800 mt-1">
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

      case 'education': {
        const validEdu = education.filter(
          (e) => e.institution.trim() || e.degree.trim() || e.department.trim()
        );
        return (
          <section key="education" className="mb-4">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2.5"
            >
              Academic Qualifications
            </h2>
            <table className="w-full border-collapse text-left border border-gray-300">
              <thead>
                <tr
                  style={{ backgroundColor: `${accent}12` }}
                  className="text-gray-900"
                >
                  <th className="border border-gray-300 px-2.5 py-1.5 font-bold">
                    Degree / Exam
                  </th>
                  <th className="border border-gray-300 px-2.5 py-1.5 font-bold">
                    Institution
                  </th>
                  <th className="border border-gray-300 px-2.5 py-1.5 font-bold">
                    Result
                  </th>
                  <th className="border border-gray-300 px-2.5 py-1.5 font-bold w-24">
                    Year
                  </th>
                </tr>
              </thead>
              <tbody>
                {validEdu.map((edu) => (
                  <tr key={edu.id} className="break-inside-avoid">
                    <td className="border border-gray-300 px-2.5 py-1.5 align-top">
                      <div className="font-semibold text-gray-900">
                        {edu.degree}
                      </div>
                      {edu.department && (
                        <div className="text-gray-600 text-[0.88em]">
                          {edu.department}
                        </div>
                      )}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-1.5 align-top text-gray-800">
                      {edu.institution}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-1.5 align-top font-medium text-gray-900">
                      {edu.result || '—'}
                    </td>
                    <td className="border border-gray-300 px-2.5 py-1.5 align-top text-gray-700">
                      {edu.currentlyStudying
                        ? edu.startYear
                          ? `${edu.startYear}–Present`
                          : 'Ongoing'
                        : edu.graduationYear || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      }

      case 'skills':
        return (
          <section key="skills" className="mb-4 break-inside-avoid">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2"
            >
              Skills & Competencies
            </h2>
            <div className="space-y-1.5 text-gray-800">
              {skills.technical.length > 0 && (
                <div>
                  <span className="font-bold text-gray-900">
                    Technical Skills:{' '}
                  </span>
                  <span>{skills.technical.join(', ')}</span>
                </div>
              )}
              {skills.soft.length > 0 && (
                <div>
                  <span className="font-bold text-gray-900">Soft Skills: </span>
                  <span>{skills.soft.join(', ')}</span>
                </div>
              )}
            </div>
          </section>
        );

      case 'projects':
        return (
          <section key="projects" className="mb-4">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2.5"
            >
              Projects
            </h2>
            <div className="space-y-2.5">
              {projects
                .filter((p) => p.name.trim() || p.description.trim())
                .map((proj) => {
                  const dates = formatDateRange(proj.startDate, proj.endDate);
                  return (
                    <div key={proj.id} className="break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-4">
                        <div className="font-bold text-gray-900">
                          {proj.name}
                          {proj.link && (
                            <a
                              href={normalizeUrl(proj.link)}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: accent }}
                              className="ml-2 font-normal text-[0.88em] underline"
                            >
                              {displayCleanUrl(proj.link)}
                            </a>
                          )}
                        </div>
                        {dates && (
                          <span className="text-gray-600 text-[0.88em] shrink-0">
                            {dates}
                          </span>
                        )}
                      </div>
                      {proj.technologies.length > 0 && (
                        <p className="text-gray-600 text-[0.88em]">
                          <span className="font-semibold">Technologies:</span>{' '}
                          {proj.technologies.join(', ')}
                        </p>
                      )}
                      {proj.description && (
                        <p className="text-gray-800 mt-0.5 leading-snug whitespace-pre-line">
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
          <section key="certifications" className="mb-4 break-inside-avoid">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2"
            >
              Certifications & Training
            </h2>
            <ul className="space-y-1.5">
              {certifications
                .filter((c) => c.name.trim() || c.issuer.trim())
                .map((cert) => (
                  <li
                    key={cert.id}
                    className="flex justify-between items-baseline gap-4"
                  >
                    <div>
                      <span className="font-semibold text-gray-900">
                        {cert.name}
                      </span>
                      {cert.issuer && (
                        <span className="text-gray-700"> — {cert.issuer}</span>
                      )}
                      {cert.credentialId && (
                        <span className="text-gray-500 text-[0.86em]">
                          {' '}
                          (ID: {cert.credentialId})
                        </span>
                      )}
                    </div>
                    {cert.date && (
                      <span className="text-gray-600 text-[0.88em] shrink-0">
                        {cert.date}
                      </span>
                    )}
                  </li>
                ))}
            </ul>
          </section>
        );

      case 'languages':
        return (
          <section key="languages" className="mb-4 break-inside-avoid">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2"
            >
              Language Proficiency
            </h2>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-800">
              {languages
                .filter((l) => l.language.trim())
                .map((lang) => (
                  <div key={lang.id}>
                    <span className="font-semibold text-gray-900">
                      {lang.language}:
                    </span>{' '}
                    <span>{lang.proficiency}</span>
                  </div>
                ))}
            </div>
          </section>
        );

      case 'references':
        return (
          <section key="references" className="mb-4 break-inside-avoid">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2.5"
            >
              References
            </h2>
            {references.availableOnRequest ? (
              <p className="text-gray-700 italic">Available upon request.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {references.items
                  .filter((r) => r.name.trim())
                  .map((ref) => (
                    <div
                      key={ref.id}
                      className="border border-gray-200 rounded p-2.5 bg-gray-50/40"
                    >
                      <div className="font-bold text-gray-900">{ref.name}</div>
                      {ref.designation && (
                        <div className="text-gray-700 text-[0.9em]">
                          {ref.designation}
                        </div>
                      )}
                      {ref.organization && (
                        <div className="text-gray-700 text-[0.9em]">
                          {ref.organization}
                        </div>
                      )}
                      {ref.phone && (
                        <div className="text-gray-600 text-[0.86em] mt-1">
                          Phone: {ref.phone}
                        </div>
                      )}
                      {ref.email && (
                        <div className="text-gray-600 text-[0.86em]">
                          Email: {ref.email}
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
          <section key={custom.id} className="mb-4">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2"
            >
              {custom.title}
            </h2>
            <div className="space-y-2">
              {custom.items
                .filter((i) => i.heading.trim() || i.description.trim())
                .map((item) => (
                  <div key={item.id} className="break-inside-avoid">
                    <div className="flex justify-between items-baseline gap-4">
                      <div>
                        <span className="font-bold text-gray-900">
                          {item.heading}
                        </span>
                        {item.subheading && (
                          <span className="text-gray-700">
                            {' '}
                            — {item.subheading}
                          </span>
                        )}
                      </div>
                      {item.date && (
                        <span className="text-gray-600 text-[0.88em] shrink-0">
                          {item.date}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-gray-800 mt-0.5 leading-snug whitespace-pre-line">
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

  return (
    <div
      style={{
        fontFamily,
        fontSize: `${11.5 * scale}px`,
        color: '#111827',
      }}
      className="bg-white w-full min-h-[1123px] px-11 py-10 leading-normal"
    >
      {/* Top Formal Accent Rule */}
      <div
        style={{ backgroundColor: accent }}
        className="h-1.5 w-full mb-5 rounded-sm"
      />

      {/* Header with Passport-style Photo */}
      <header
        className={`flex items-start justify-between gap-6 pb-4 mb-5 border-b-2 border-gray-300 ${
          photoLeft ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <div className="flex-1 min-w-0">
          <div
            style={{ color: accent }}
            className="text-[0.85em] font-semibold uppercase tracking-[0.18em] mb-1"
          >
            Curriculum Vitae
          </div>
          <h1
            style={{ fontSize: `${24 * scale}px`, color: accent }}
            className="font-bold leading-tight tracking-tight"
          >
            {personalInfo.fullName || 'Your Full Name'}
          </h1>
          {personalInfo.headline && (
            <p className="text-gray-700 font-medium text-[1.08em] mt-0.5">
              {personalInfo.headline}
            </p>
          )}

          <div className="mt-2.5 space-y-0.5 text-gray-800 text-[0.94em]">
            {personalInfo.address && (
              <div>
                <span className="font-semibold text-gray-900">Address: </span>
                {personalInfo.address}
              </div>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-0.5">
              {personalInfo.phone && (
                <span>
                  <span className="font-semibold text-gray-900">Phone: </span>
                  {personalInfo.phone}
                </span>
              )}
              {personalInfo.email && (
                <span>
                  <span className="font-semibold text-gray-900">Email: </span>
                  {personalInfo.email}
                </span>
              )}
            </div>
            {(personalInfo.linkedin ||
              personalInfo.portfolio ||
              personalInfo.github) && (
              <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[0.9em]">
                {personalInfo.linkedin && (
                  <a
                    href={normalizeUrl(personalInfo.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: accent }}
                    className="underline"
                  >
                    LinkedIn: {displayCleanUrl(personalInfo.linkedin)}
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
                    Portfolio: {displayCleanUrl(personalInfo.portfolio)}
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
                    GitHub: {displayCleanUrl(personalInfo.github)}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {showPhoto && photoUrl && (
          <div
            style={{
              borderRadius: photoRadius,
              borderColor: accent,
            }}
            className="w-[105px] h-[132px] shrink-0 overflow-hidden border-2 bg-gray-100 shadow-sm"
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

      {/* Main Ordered Sections */}
      <div>{visibleSections.map(renderSection)}</div>

      {/* Optional Traditional Bangladeshi Personal Details Block */}
      {personalInfo.showPersonalDetails &&
        (personalInfo.dateOfBirth ||
          personalInfo.nationality ||
          personalInfo.permanentAddress) && (
          <section className="mt-4 break-inside-avoid">
            <h2
              style={sectionHeadingStyle}
              className="font-bold uppercase pb-1 mb-2"
            >
              Personal Information
            </h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-gray-800">
              {personalInfo.dateOfBirth && (
                <div>
                  <span className="font-semibold text-gray-900">
                    Date of Birth:{' '}
                  </span>
                  {personalInfo.dateOfBirth}
                </div>
              )}
              {personalInfo.nationality && (
                <div>
                  <span className="font-semibold text-gray-900">
                    Nationality:{' '}
                  </span>
                  {personalInfo.nationality}
                </div>
              )}
              {personalInfo.permanentAddress && (
                <div className="col-span-2">
                  <span className="font-semibold text-gray-900">
                    Permanent Address:{' '}
                  </span>
                  {personalInfo.permanentAddress}
                </div>
              )}
            </div>
          </section>
        )}
    </div>
  );
}
