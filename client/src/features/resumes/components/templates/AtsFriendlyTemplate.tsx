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

export default function AtsFriendlyTemplate({ resume }: Props) {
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

  const fontFamily = getFontStackCss(themeConfig.fontFamily || 'inter');
  const scale = getFontScaleMultiplier(themeConfig.fontSize || 'md');
  const showPhoto = Boolean(themeConfig.showPhoto && photoUrl);
  const photoLeft = themeConfig.photoPosition === 'top-left';
  const visibleSections = getVisibleOrderedSections(resume);

  const photoRadius =
    themeConfig.photoShape === 'circle'
      ? '9999px'
      : themeConfig.photoShape === 'rounded'
        ? '6px'
        : '2px';

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.address,
  ].filter(Boolean);

  const linkItems = [
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.portfolio,
  ].filter(Boolean);

  const renderHeading = (label: string) => (
    <h2
      style={{ fontSize: `${12 * scale}px` }}
      className="font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2"
    >
      {label}
    </h2>
  );

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <section key="summary" className="mb-4 break-inside-avoid">
            {renderHeading(summary.heading || 'Professional Summary')}
            <p className="text-black leading-relaxed whitespace-pre-line">
              {summary.text}
            </p>
          </section>
        );

      case 'experience':
        return (
          <section key="experience" className="mb-4">
            {renderHeading('Work Experience')}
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
                        <span className="font-bold text-black">
                          {item.position || 'Role'}
                        </span>
                        {dates && (
                          <span className="text-black text-[0.92em] shrink-0">
                            {dates}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-baseline text-gray-800 text-[0.94em]">
                        <span className="italic">{item.company}</span>
                        {item.location && (
                          <span className="text-[0.92em]">{item.location}</span>
                        )}
                      </div>
                      {bullets.length > 0 && (
                        <ul className="list-disc pl-5 mt-1 space-y-0.5 text-black">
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
          <section key="education" className="mb-4">
            {renderHeading('Education')}
            <div className="space-y-2">
              {education
                .filter(
                  (e) =>
                    e.institution.trim() ||
                    e.degree.trim() ||
                    e.department.trim()
                )
                .map((edu) => (
                  <div key={edu.id} className="break-inside-avoid">
                    <div className="flex justify-between items-baseline gap-4">
                      <span className="font-bold text-black">
                        {edu.institution}
                      </span>
                      <span className="text-black text-[0.92em] shrink-0">
                        {edu.currentlyStudying
                          ? edu.startYear
                            ? `${edu.startYear} – Present`
                            : 'Present'
                          : formatDateRange(edu.startYear, edu.graduationYear)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline text-gray-900">
                      <span>
                        {edu.degree}
                        {edu.department ? `, ${edu.department}` : ''}
                      </span>
                      {edu.result && (
                        <span className="font-medium">{edu.result}</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        );

      case 'skills':
        return (
          <section key="skills" className="mb-4 break-inside-avoid">
            {renderHeading('Skills')}
            <div className="space-y-1 text-black">
              {skills.technical.length > 0 && (
                <div>
                  <span className="font-bold">Technical Skills: </span>
                  {skills.technical.join(', ')}
                </div>
              )}
              {skills.soft.length > 0 && (
                <div>
                  <span className="font-bold">Soft Skills: </span>
                  {skills.soft.join(', ')}
                </div>
              )}
            </div>
          </section>
        );

      case 'projects':
        return (
          <section key="projects" className="mb-4">
            {renderHeading('Projects')}
            <div className="space-y-2.5">
              {projects
                .filter((p) => p.name.trim() || p.description.trim())
                .map((proj) => {
                  const dates = formatDateRange(proj.startDate, proj.endDate);
                  return (
                    <div key={proj.id} className="break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-4">
                        <div>
                          <span className="font-bold text-black">
                            {proj.name}
                          </span>
                          {proj.technologies.length > 0 && (
                            <span className="text-gray-800">
                              {' '}
                              | {proj.technologies.join(', ')}
                            </span>
                          )}
                        </div>
                        {dates && (
                          <span className="text-black text-[0.92em] shrink-0">
                            {dates}
                          </span>
                        )}
                      </div>
                      {proj.link && (
                        <div className="text-[0.9em]">
                          <a
                            href={normalizeUrl(proj.link)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline text-black"
                          >
                            {displayCleanUrl(proj.link)}
                          </a>
                        </div>
                      )}
                      {proj.description && (
                        <p className="text-black mt-0.5 leading-snug whitespace-pre-line">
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
            {renderHeading('Certifications')}
            <ul className="list-disc pl-5 space-y-1 text-black">
              {certifications
                .filter((c) => c.name.trim() || c.issuer.trim())
                .map((cert) => (
                  <li key={cert.id}>
                    <span className="font-bold">{cert.name}</span>
                    {cert.issuer ? `, ${cert.issuer}` : ''}
                    {cert.date ? ` (${cert.date})` : ''}
                    {cert.credentialId ? ` — ID: ${cert.credentialId}` : ''}
                  </li>
                ))}
            </ul>
          </section>
        );

      case 'languages':
        return (
          <section key="languages" className="mb-4 break-inside-avoid">
            {renderHeading('Languages')}
            <p className="text-black">
              {languages
                .filter((l) => l.language.trim())
                .map((l) => `${l.language} (${l.proficiency})`)
                .join(' • ')}
            </p>
          </section>
        );

      case 'references':
        return (
          <section key="references" className="mb-4 break-inside-avoid">
            {renderHeading('References')}
            {references.availableOnRequest ? (
              <p className="text-black">Available upon request.</p>
            ) : (
              <div className="space-y-2">
                {references.items
                  .filter((r) => r.name.trim())
                  .map((ref) => (
                    <div key={ref.id} className="text-black">
                      <span className="font-bold">{ref.name}</span>
                      {ref.designation ? ` — ${ref.designation}` : ''}
                      {ref.organization ? `, ${ref.organization}` : ''}
                      {(ref.email || ref.phone) && (
                        <span className="text-gray-800">
                          {' '}
                          ({[ref.phone, ref.email].filter(Boolean).join(' | ')})
                        </span>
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
            {renderHeading(custom.title)}
            <div className="space-y-2">
              {custom.items
                .filter((i) => i.heading.trim() || i.description.trim())
                .map((item) => (
                  <div key={item.id} className="break-inside-avoid">
                    <div className="flex justify-between items-baseline gap-4">
                      <div>
                        <span className="font-bold text-black">
                          {item.heading}
                        </span>
                        {item.subheading ? ` — ${item.subheading}` : ''}
                      </div>
                      {item.date && (
                        <span className="text-black text-[0.92em] shrink-0">
                          {item.date}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-black mt-0.5 leading-snug whitespace-pre-line">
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
        fontSize: `${11 * scale}px`,
        color: '#000000',
      }}
      className="bg-white w-full min-h-[1123px] px-11 py-10 leading-normal"
    >
      {/* Header */}
      {showPhoto && photoUrl ? (
        <header
          className={`flex items-start justify-between gap-6 pb-3 mb-4 border-b border-black ${
            photoLeft ? 'flex-row-reverse' : 'flex-row'
          }`}
        >
          <div className="flex-1 min-w-0">
            <h1
              style={{ fontSize: `${22 * scale}px` }}
              className="font-bold text-black leading-tight"
            >
              {personalInfo.fullName || 'Your Full Name'}
            </h1>
            {personalInfo.headline && (
              <p className="text-gray-900 font-medium mt-0.5">
                {personalInfo.headline}
              </p>
            )}
            {contactItems.length > 0 && (
              <p className="text-[0.92em] text-black mt-1.5">
                {contactItems.join(' | ')}
              </p>
            )}
            {linkItems.length > 0 && (
              <p className="text-[0.9em] text-black mt-0.5 flex flex-wrap gap-x-3">
                {linkItems.map((link, idx) => (
                  <a
                    key={idx}
                    href={normalizeUrl(link)}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {displayCleanUrl(link)}
                  </a>
                ))}
              </p>
            )}
          </div>

          <div
            style={{ borderRadius: photoRadius }}
            className="w-[88px] h-[108px] shrink-0 overflow-hidden border border-gray-400"
          >
            <img
              src={photoUrl}
              alt={personalInfo.fullName || 'Profile'}
              crossOrigin="anonymous"
              className="w-full h-full object-cover"
            />
          </div>
        </header>
      ) : (
        <header className="text-center pb-3 mb-4 border-b border-black">
          <h1
            style={{ fontSize: `${22 * scale}px` }}
            className="font-bold text-black leading-tight"
          >
            {personalInfo.fullName || 'Your Full Name'}
          </h1>
          {personalInfo.headline && (
            <p className="text-gray-900 font-medium mt-0.5">
              {personalInfo.headline}
            </p>
          )}
          {contactItems.length > 0 && (
            <p className="text-[0.92em] text-black mt-1">
              {contactItems.join(' | ')}
            </p>
          )}
          {linkItems.length > 0 && (
            <p className="text-[0.9em] text-black mt-0.5 flex flex-wrap justify-center gap-x-3">
              {linkItems.map((link, idx) => (
                <a
                  key={idx}
                  href={normalizeUrl(link)}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {displayCleanUrl(link)}
                </a>
              ))}
            </p>
          )}
        </header>
      )}

      <div>{visibleSections.map(renderSection)}</div>

      {personalInfo.showPersonalDetails &&
        (personalInfo.dateOfBirth ||
          personalInfo.nationality ||
          personalInfo.permanentAddress) && (
          <section className="mt-3 break-inside-avoid">
            {renderHeading('Personal Details')}
            <p className="text-black">
              {[
                personalInfo.dateOfBirth
                  ? `Date of Birth: ${personalInfo.dateOfBirth}`
                  : '',
                personalInfo.nationality
                  ? `Nationality: ${personalInfo.nationality}`
                  : '',
                personalInfo.permanentAddress
                  ? `Permanent Address: ${personalInfo.permanentAddress}`
                  : '',
              ]
                .filter(Boolean)
                .join(' | ')}
            </p>
          </section>
        )}
    </div>
  );
}
