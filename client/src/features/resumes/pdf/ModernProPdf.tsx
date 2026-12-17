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

export default function ModernProPdf({ resume, resolvedPhotoSrc }: Props) {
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

  const accent = themeConfig.accentColor || '#0f766e';
  const scale = getFontScaleMultiplier(themeConfig.fontSize || 'md');
  const isSerif =
    themeConfig.fontFamily === 'georgia' || themeConfig.fontFamily === 'times';
  const fontRegular = isSerif ? 'Times-Roman' : 'Helvetica';
  const fontBold = isSerif ? 'Times-Bold' : 'Helvetica-Bold';
  const showPhoto = Boolean(themeConfig.showPhoto && resolvedPhotoSrc);
  const isSidebarLayout = themeConfig.photoPosition === 'sidebar';
  const photoLeft = themeConfig.photoPosition === 'top-left';
  const visibleSections = getVisibleOrderedSections(resume);

  const photoRadius =
    themeConfig.photoShape === 'circle'
      ? 55
      : themeConfig.photoShape === 'rounded'
        ? 8
        : 3;

  const styles = StyleSheet.create({
    page: {
      fontFamily: fontRegular,
      fontSize: 9.5 * scale,
      color: '#111827',
      lineHeight: 1.42,
      paddingTop: isSidebarLayout ? 0 : 34,
      paddingBottom: isSidebarLayout ? 0 : 36,
      paddingHorizontal: isSidebarLayout ? 0 : 40,
    },
    splitContainer: {
      flexDirection: 'row',
      minHeight: '100%',
    },
    sidebar: {
      width: '31%',
      backgroundColor: '#f4f6f8',
      borderRightWidth: 1,
      borderRightColor: '#e2e8f0',
      paddingTop: 30,
      paddingBottom: 30,
      paddingHorizontal: 18,
    },
    mainCol: {
      width: '69%',
      paddingTop: 30,
      paddingBottom: 34,
      paddingHorizontal: 26,
    },
    photoWrapCenter: {
      alignItems: 'center',
      marginBottom: 14,
    },
    photoFrame: {
      width: themeConfig.photoShape === 'rectangle' ? 76 : 82,
      height: themeConfig.photoShape === 'rectangle' ? 94 : 82,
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
    sidebarHeading: {
      fontFamily: fontBold,
      fontSize: 9 * scale,
      color: accent,
      textTransform: 'uppercase',
      letterSpacing: 1,
      borderBottomWidth: 0.8,
      borderBottomColor: '#cbd5e1',
      paddingBottom: 3,
      marginBottom: 6,
    },
    sidebarSection: {
      marginBottom: 14,
    },
    topHeader: {
      flexDirection: photoLeft ? 'row-reverse' : 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottomWidth: 1.8,
      borderBottomColor: accent,
      paddingBottom: 12,
      marginBottom: 16,
      gap: 16,
    },
    mainHeader: {
      borderBottomWidth: 1.8,
      borderBottomColor: accent,
      paddingBottom: 10,
      marginBottom: 14,
    },
    name: {
      fontFamily: fontBold,
      fontSize: 21 * scale,
      color: '#0f172a',
      lineHeight: 1.15,
    },
    headline: {
      fontFamily: fontBold,
      fontSize: 10.5 * scale,
      color: accent,
      marginTop: 2,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 7,
    },
    sectionHeading: {
      fontFamily: fontBold,
      fontSize: 10 * scale,
      color: accent,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    sectionRule: {
      flex: 1,
      height: 0.8,
      backgroundColor: '#e5e7eb',
    },
    section: {
      marginBottom: 13,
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
      color: '#0f172a',
    },
    accentDate: {
      fontFamily: fontBold,
      color: accent,
      fontSize: 8.6 * scale,
    },
    muted: {
      color: '#4b5563',
      fontSize: 8.8 * scale,
    },
    pillRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 4,
      marginTop: 3,
    },
    accentPill: {
      backgroundColor: '#e2e8f0',
      color: accent,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 3,
      fontSize: 8.4 * scale,
      fontFamily: fontBold,
    },
    neutralPill: {
      backgroundColor: '#f3f4f6',
      color: '#374151',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 3,
      fontSize: 8.4 * scale,
    },
    bulletRow: {
      flexDirection: 'row',
      marginTop: 2,
      paddingLeft: 6,
    },
    bulletDot: {
      width: 10,
    },
    bulletText: {
      flex: 1,
      color: '#374151',
    },
    link: {
      color: accent,
      textDecoration: 'underline',
    },
    refGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    refCard: {
      width: '48%',
      borderWidth: 0.7,
      borderColor: '#e5e7eb',
      borderRadius: 4,
      padding: 7,
    },
  });

  const renderHeaderLine = (label: string) => (
    <View style={styles.sectionHeaderRow} minPresenceAhead={36}>
      <Text style={styles.sectionHeading}>{label}</Text>
      <View style={styles.sectionRule} />
    </View>
  );

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <View key="summary" style={styles.section} wrap={false}>
            {renderHeaderLine(summary.heading || 'Professional Summary')}
            <Text style={{ color: '#374151' }}>{summary.text}</Text>
          </View>
        );

      case 'experience':
        return (
          <View key="experience" style={styles.section}>
            {renderHeaderLine('Work Experience')}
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
                      <Text style={styles.entryTitle}>
                        {item.position || 'Role'}
                      </Text>
                      {dates ? (
                        <Text style={styles.accentDate}>{dates}</Text>
                      ) : null}
                    </View>
                    <Text style={styles.muted}>
                      {item.company}
                      {item.location ? ` · ${item.location}` : ''}
                    </Text>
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

      case 'education':
        return (
          <View key="education" style={styles.section}>
            {renderHeaderLine('Education')}
            {education
              .filter(
                (e) =>
                  e.institution.trim() ||
                  e.degree.trim() ||
                  e.department.trim()
              )
              .map((edu) => (
                <View key={edu.id} style={styles.entry} wrap={false}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.entryTitle}>
                      {edu.degree}
                      {edu.department ? ` in ${edu.department}` : ''}
                    </Text>
                    <Text style={styles.muted}>
                      {edu.currentlyStudying
                        ? edu.startYear
                          ? `${edu.startYear} – Present`
                          : 'Present'
                        : formatDateRange(edu.startYear, edu.graduationYear)}
                    </Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <Text style={styles.muted}>{edu.institution}</Text>
                    {edu.result ? (
                      <Text style={styles.entryTitle}>{edu.result}</Text>
                    ) : null}
                  </View>
                </View>
              ))}
          </View>
        );

      case 'skills':
        return (
          <View key="skills" style={styles.section} wrap={false}>
            {renderHeaderLine('Skills')}
            {skills.technical.length > 0 && (
              <View style={{ marginBottom: 6 }}>
                <Text style={[styles.muted, { fontFamily: fontBold }]}>
                  TECHNICAL
                </Text>
                <View style={styles.pillRow}>
                  {skills.technical.map((s, idx) => (
                    <Text key={idx} style={styles.accentPill}>
                      {s}
                    </Text>
                  ))}
                </View>
              </View>
            )}
            {skills.soft.length > 0 && (
              <View>
                <Text style={[styles.muted, { fontFamily: fontBold }]}>
                  SOFT SKILLS
                </Text>
                <View style={styles.pillRow}>
                  {skills.soft.map((s, idx) => (
                    <Text key={idx} style={styles.neutralPill}>
                      {s}
                    </Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        );

      case 'projects':
        return (
          <View key="projects" style={styles.section}>
            {renderHeaderLine('Projects')}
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
                      <View style={styles.pillRow}>
                        {proj.technologies.map((tech, idx) => (
                          <Text key={idx} style={styles.neutralPill}>
                            {tech}
                          </Text>
                        ))}
                      </View>
                    )}
                    {proj.description ? (
                      <Text style={{ color: '#374151', marginTop: 3 }}>
                        {proj.description}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
          </View>
        );

      case 'certifications':
        return (
          <View key="certifications" style={styles.section} wrap={false}>
            {renderHeaderLine('Certifications')}
            {certifications
              .filter((c) => c.name.trim() || c.issuer.trim())
              .map((cert) => (
                <View
                  key={cert.id}
                  style={[styles.rowBetween, { marginBottom: 3 }]}
                >
                  <Text style={{ flex: 1 }}>
                    <Text style={styles.entryTitle}>{cert.name}</Text>
                    {cert.issuer ? ` · ${cert.issuer}` : ''}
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
            {renderHeaderLine('Languages')}
            <View style={styles.pillRow}>
              {languages
                .filter((l) => l.language.trim())
                .map((l) => (
                  <Text key={l.id} style={styles.neutralPill}>
                    {l.language} ({l.proficiency})
                  </Text>
                ))}
            </View>
          </View>
        );

      case 'references':
        return (
          <View key="references" style={styles.section} wrap={false}>
            {renderHeaderLine('References')}
            {references.availableOnRequest ? (
              <Text style={styles.muted}>Available upon request.</Text>
            ) : (
              <View style={styles.refGrid}>
                {references.items
                  .filter((r) => r.name.trim())
                  .map((ref) => (
                    <View key={ref.id} style={styles.refCard} wrap={false}>
                      <Text style={styles.entryTitle}>{ref.name}</Text>
                      {(ref.designation || ref.organization) && (
                        <Text style={styles.muted}>
                          {[ref.designation, ref.organization]
                            .filter(Boolean)
                            .join(', ')}
                        </Text>
                      )}
                      {ref.email ? (
                        <Text style={styles.muted}>{ref.email}</Text>
                      ) : null}
                      {ref.phone ? (
                        <Text style={styles.muted}>{ref.phone}</Text>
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
            {renderHeaderLine(custom.title)}
            {custom.items
              .filter((i) => i.heading.trim() || i.description.trim())
              .map((item) => (
                <View key={item.id} style={styles.entry} wrap={false}>
                  <View style={styles.rowBetween}>
                    <Text>
                      <Text style={styles.entryTitle}>{item.heading}</Text>
                      {item.subheading ? ` · ${item.subheading}` : ''}
                    </Text>
                    {item.date ? (
                      <Text style={styles.muted}>{item.date}</Text>
                    ) : null}
                  </View>
                  {item.description ? (
                    <Text style={{ color: '#374151', marginTop: 2 }}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
              ))}
          </View>
        );
      }
    }
  };

  if (isSidebarLayout) {
    const sidebarSet = new Set(['skills', 'languages']);
    const mainSections = visibleSections.filter((s) => !sidebarSet.has(s));

    return (
      <Document title={resume.title || personalInfo.fullName || 'Resume'}>
        <Page size="A4" style={styles.page}>
          <View style={styles.splitContainer}>
            <View style={styles.sidebar}>
              {showPhoto && resolvedPhotoSrc ? (
                <View style={styles.photoWrapCenter}>
                  <View style={styles.photoFrame}>
                    <Image src={resolvedPhotoSrc} style={styles.photo} />
                  </View>
                </View>
              ) : null}

              <View style={styles.sidebarSection}>
                <Text style={styles.sidebarHeading}>Contact</Text>
                {personalInfo.email ? (
                  <Text style={[styles.muted, { marginBottom: 2 }]}>
                    {personalInfo.email}
                  </Text>
                ) : null}
                {personalInfo.phone ? (
                  <Text style={[styles.muted, { marginBottom: 2 }]}>
                    {personalInfo.phone}
                  </Text>
                ) : null}
                {personalInfo.address ? (
                  <Text style={[styles.muted, { marginBottom: 2 }]}>
                    {personalInfo.address}
                  </Text>
                ) : null}
                {personalInfo.linkedin ? (
                  <Link
                    src={normalizeUrl(personalInfo.linkedin)}
                    style={[styles.link, { fontSize: 8.5 * scale, marginTop: 2 }]}
                  >
                    {displayCleanUrl(personalInfo.linkedin)}
                  </Link>
                ) : null}
                {personalInfo.github ? (
                  <Link
                    src={normalizeUrl(personalInfo.github)}
                    style={[styles.link, { fontSize: 8.5 * scale, marginTop: 2 }]}
                  >
                    {displayCleanUrl(personalInfo.github)}
                  </Link>
                ) : null}
                {personalInfo.portfolio ? (
                  <Link
                    src={normalizeUrl(personalInfo.portfolio)}
                    style={[styles.link, { fontSize: 8.5 * scale, marginTop: 2 }]}
                  >
                    {displayCleanUrl(personalInfo.portfolio)}
                  </Link>
                ) : null}
              </View>

              {visibleSections.includes('skills') && (
                <View style={styles.sidebarSection}>
                  <Text style={styles.sidebarHeading}>Skills</Text>
                  {skills.technical.length > 0 && (
                    <View style={{ marginBottom: 6 }}>
                      <Text
                        style={[
                          styles.muted,
                          { fontFamily: fontBold, fontSize: 8 * scale },
                        ]}
                      >
                        TECHNICAL
                      </Text>
                      <View style={styles.pillRow}>
                        {skills.technical.map((s, idx) => (
                          <Text key={idx} style={styles.accentPill}>
                            {s}
                          </Text>
                        ))}
                      </View>
                    </View>
                  )}
                  {skills.soft.length > 0 && (
                    <View>
                      <Text
                        style={[
                          styles.muted,
                          { fontFamily: fontBold, fontSize: 8 * scale },
                        ]}
                      >
                        SOFT SKILLS
                      </Text>
                      <View style={styles.pillRow}>
                        {skills.soft.map((s, idx) => (
                          <Text key={idx} style={styles.neutralPill}>
                            {s}
                          </Text>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              )}

              {visibleSections.includes('languages') && (
                <View style={styles.sidebarSection}>
                  <Text style={styles.sidebarHeading}>Languages</Text>
                  {languages
                    .filter((l) => l.language.trim())
                    .map((lang) => (
                      <View
                        key={lang.id}
                        style={[styles.rowBetween, { marginBottom: 2 }]}
                      >
                        <Text style={styles.entryTitle}>{lang.language}</Text>
                        <Text style={styles.muted}>{lang.proficiency}</Text>
                      </View>
                    ))}
                </View>
              )}

              {personalInfo.showPersonalDetails &&
                (personalInfo.dateOfBirth ||
                  personalInfo.nationality ||
                  personalInfo.permanentAddress) && (
                  <View style={styles.sidebarSection}>
                    <Text style={styles.sidebarHeading}>Personal</Text>
                    {personalInfo.dateOfBirth ? (
                      <Text style={styles.muted}>
                        DOB: {personalInfo.dateOfBirth}
                      </Text>
                    ) : null}
                    {personalInfo.nationality ? (
                      <Text style={styles.muted}>
                        Nationality: {personalInfo.nationality}
                      </Text>
                    ) : null}
                    {personalInfo.permanentAddress ? (
                      <Text style={styles.muted}>
                        Permanent: {personalInfo.permanentAddress}
                      </Text>
                    ) : null}
                  </View>
                )}
            </View>

            <View style={styles.mainCol}>
              <View style={styles.mainHeader}>
                <Text style={styles.name}>
                  {personalInfo.fullName || 'Your Full Name'}
                </Text>
                {personalInfo.headline ? (
                  <Text style={styles.headline}>{personalInfo.headline}</Text>
                ) : null}
              </View>
              {mainSections.map(renderSection)}
            </View>
          </View>
        </Page>
      </Document>
    );
  }

  return (
    <Document title={resume.title || personalInfo.fullName || 'Resume'}>
      <Page size="A4" style={styles.page}>
        <View style={styles.topHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>
              {personalInfo.fullName || 'Your Full Name'}
            </Text>
            {personalInfo.headline ? (
              <Text style={styles.headline}>{personalInfo.headline}</Text>
            ) : null}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
                marginTop: 6,
              }}
            >
              {personalInfo.email ? (
                <Text style={styles.muted}>{personalInfo.email}</Text>
              ) : null}
              {personalInfo.phone ? (
                <Text style={styles.muted}>{personalInfo.phone}</Text>
              ) : null}
              {personalInfo.address ? (
                <Text style={styles.muted}>{personalInfo.address}</Text>
              ) : null}
              {personalInfo.linkedin ? (
                <Link
                  src={normalizeUrl(personalInfo.linkedin)}
                  style={styles.link}
                >
                  {displayCleanUrl(personalInfo.linkedin)}
                </Link>
              ) : null}
              {personalInfo.portfolio ? (
                <Link
                  src={normalizeUrl(personalInfo.portfolio)}
                  style={styles.link}
                >
                  {displayCleanUrl(personalInfo.portfolio)}
                </Link>
              ) : null}
              {personalInfo.github ? (
                <Link
                  src={normalizeUrl(personalInfo.github)}
                  style={styles.link}
                >
                  {displayCleanUrl(personalInfo.github)}
                </Link>
              ) : null}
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
              {renderHeaderLine('Personal Details')}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
                {personalInfo.dateOfBirth ? (
                  <Text style={styles.muted}>
                    <Text style={styles.entryTitle}>Date of Birth: </Text>
                    {personalInfo.dateOfBirth}
                  </Text>
                ) : null}
                {personalInfo.nationality ? (
                  <Text style={styles.muted}>
                    <Text style={styles.entryTitle}>Nationality: </Text>
                    {personalInfo.nationality}
                  </Text>
                ) : null}
                {personalInfo.permanentAddress ? (
                  <Text style={styles.muted}>
                    <Text style={styles.entryTitle}>Permanent Address: </Text>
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
