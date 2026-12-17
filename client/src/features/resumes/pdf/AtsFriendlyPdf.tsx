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

export default function AtsFriendlyPdf({ resume, resolvedPhotoSrc }: Props) {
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

  const scale = getFontScaleMultiplier(themeConfig.fontSize || 'md');
  const isSerif =
    themeConfig.fontFamily === 'georgia' || themeConfig.fontFamily === 'times';
  const fontRegular = isSerif ? 'Times-Roman' : 'Helvetica';
  const fontBold = isSerif ? 'Times-Bold' : 'Helvetica-Bold';
  const fontItalic = isSerif ? 'Times-Italic' : 'Helvetica-Oblique';
  const showPhoto = Boolean(themeConfig.showPhoto && resolvedPhotoSrc);
  const photoLeft = themeConfig.photoPosition === 'top-left';
  const visibleSections = getVisibleOrderedSections(resume);

  const photoRadius =
    themeConfig.photoShape === 'circle'
      ? 45
      : themeConfig.photoShape === 'rounded'
        ? 5
        : 2;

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

  const styles = StyleSheet.create({
    page: {
      fontFamily: fontRegular,
      fontSize: 9.8 * scale,
      color: '#000000',
      paddingTop: 34,
      paddingBottom: 36,
      paddingHorizontal: 42,
      lineHeight: 1.4,
    },
    centeredHeader: {
      textAlign: 'center',
      borderBottomWidth: 1,
      borderBottomColor: '#000000',
      paddingBottom: 10,
      marginBottom: 12,
    },
    photoHeader: {
      flexDirection: photoLeft ? 'row-reverse' : 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      borderBottomWidth: 1,
      borderBottomColor: '#000000',
      paddingBottom: 10,
      marginBottom: 12,
      gap: 14,
    },
    name: {
      fontFamily: fontBold,
      fontSize: 19 * scale,
      color: '#000000',
      lineHeight: 1.15,
    },
    headline: {
      fontSize: 10.5 * scale,
      marginTop: 2,
    },
    contactLine: {
      fontSize: 9 * scale,
      marginTop: 4,
    },
    linkRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      marginTop: 3,
      justifyContent: showPhoto ? 'flex-start' : 'center',
    },
    link: {
      color: '#000000',
      textDecoration: 'underline',
      fontSize: 9 * scale,
    },
    photoFrame: {
      width: 66,
      height: 82,
      borderWidth: 0.8,
      borderColor: '#6b7280',
      borderRadius: photoRadius,
      overflow: 'hidden',
    },
    photo: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
    },
    section: {
      marginBottom: 11,
    },
    sectionHeading: {
      fontFamily: fontBold,
      fontSize: 10.2 * scale,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      borderBottomWidth: 0.9,
      borderBottomColor: '#000000',
      paddingBottom: 2,
      marginBottom: 6,
    },
    entry: {
      marginBottom: 7,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 8,
    },
    bold: {
      fontFamily: fontBold,
    },
    italic: {
      fontFamily: fontItalic,
    },
    bulletRow: {
      flexDirection: 'row',
      marginTop: 2,
      paddingLeft: 8,
    },
    bulletDot: {
      width: 10,
    },
    bulletText: {
      flex: 1,
    },
  });

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <View key="summary" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              {summary.heading || 'Professional Summary'}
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
                      <Text style={styles.bold}>{item.position || 'Role'}</Text>
                      {dates ? <Text>{dates}</Text> : null}
                    </View>
                    <View style={styles.rowBetween}>
                      <Text style={styles.italic}>{item.company}</Text>
                      {item.location ? <Text>{item.location}</Text> : null}
                    </View>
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
            <Text style={styles.sectionHeading} minPresenceAhead={40}>
              Education
            </Text>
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
                    <Text style={styles.bold}>{edu.institution}</Text>
                    <Text>
                      {edu.currentlyStudying
                        ? edu.startYear
                          ? `${edu.startYear} – Present`
                          : 'Present'
                        : formatDateRange(edu.startYear, edu.graduationYear)}
                    </Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <Text>
                      {edu.degree}
                      {edu.department ? `, ${edu.department}` : ''}
                    </Text>
                    {edu.result ? <Text>{edu.result}</Text> : null}
                  </View>
                </View>
              ))}
          </View>
        );

      case 'skills':
        return (
          <View key="skills" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              Skills
            </Text>
            {skills.technical.length > 0 && (
              <Text style={{ marginBottom: 2 }}>
                <Text style={styles.bold}>Technical Skills: </Text>
                {skills.technical.join(', ')}
              </Text>
            )}
            {skills.soft.length > 0 && (
              <Text>
                <Text style={styles.bold}>Soft Skills: </Text>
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
                        <Text style={styles.bold}>{proj.name}</Text>
                        {proj.technologies.length > 0
                          ? ` | ${proj.technologies.join(', ')}`
                          : ''}
                      </Text>
                      {dates ? <Text>{dates}</Text> : null}
                    </View>
                    {proj.link ? (
                      <Link src={normalizeUrl(proj.link)} style={styles.link}>
                        {displayCleanUrl(proj.link)}
                      </Link>
                    ) : null}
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
              Certifications
            </Text>
            {certifications
              .filter((c) => c.name.trim() || c.issuer.trim())
              .map((cert) => (
                <View key={cert.id} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>
                    <Text style={styles.bold}>{cert.name}</Text>
                    {cert.issuer ? `, ${cert.issuer}` : ''}
                    {cert.date ? ` (${cert.date})` : ''}
                    {cert.credentialId ? ` — ID: ${cert.credentialId}` : ''}
                  </Text>
                </View>
              ))}
          </View>
        );

      case 'languages':
        return (
          <View key="languages" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              Languages
            </Text>
            <Text>
              {languages
                .filter((l) => l.language.trim())
                .map((l) => `${l.language} (${l.proficiency})`)
                .join(' • ')}
            </Text>
          </View>
        );

      case 'references':
        return (
          <View key="references" style={styles.section} wrap={false}>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>
              References
            </Text>
            {references.availableOnRequest ? (
              <Text>Available upon request.</Text>
            ) : (
              references.items
                .filter((r) => r.name.trim())
                .map((ref) => (
                  <Text key={ref.id} style={{ marginBottom: 3 }}>
                    <Text style={styles.bold}>{ref.name}</Text>
                    {ref.designation ? ` — ${ref.designation}` : ''}
                    {ref.organization ? `, ${ref.organization}` : ''}
                    {ref.phone || ref.email
                      ? ` (${[ref.phone, ref.email].filter(Boolean).join(' | ')})`
                      : ''}
                  </Text>
                ))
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
                      <Text style={styles.bold}>{item.heading}</Text>
                      {item.subheading ? ` — ${item.subheading}` : ''}
                    </Text>
                    {item.date ? <Text>{item.date}</Text> : null}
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
        {showPhoto && resolvedPhotoSrc ? (
          <View style={styles.photoHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                {personalInfo.fullName || 'Your Full Name'}
              </Text>
              {personalInfo.headline ? (
                <Text style={styles.headline}>{personalInfo.headline}</Text>
              ) : null}
              {contactItems.length > 0 ? (
                <Text style={styles.contactLine}>
                  {contactItems.join(' | ')}
                </Text>
              ) : null}
              {linkItems.length > 0 && (
                <View style={styles.linkRow}>
                  {linkItems.map((link, idx) => (
                    <Link key={idx} src={normalizeUrl(link)} style={styles.link}>
                      {displayCleanUrl(link)}
                    </Link>
                  ))}
                </View>
              )}
            </View>
            <View style={styles.photoFrame}>
              <Image src={resolvedPhotoSrc} style={styles.photo} />
            </View>
          </View>
        ) : (
          <View style={styles.centeredHeader}>
            <Text style={styles.name}>
              {personalInfo.fullName || 'Your Full Name'}
            </Text>
            {personalInfo.headline ? (
              <Text style={styles.headline}>{personalInfo.headline}</Text>
            ) : null}
            {contactItems.length > 0 ? (
              <Text style={styles.contactLine}>{contactItems.join(' | ')}</Text>
            ) : null}
            {linkItems.length > 0 && (
              <View style={styles.linkRow}>
                {linkItems.map((link, idx) => (
                  <Link key={idx} src={normalizeUrl(link)} style={styles.link}>
                    {displayCleanUrl(link)}
                  </Link>
                ))}
              </View>
            )}
          </View>
        )}

        {visibleSections.map(renderSection)}

        {personalInfo.showPersonalDetails &&
          (personalInfo.dateOfBirth ||
            personalInfo.nationality ||
            personalInfo.permanentAddress) && (
            <View style={styles.section} wrap={false}>
              <Text style={styles.sectionHeading} minPresenceAhead={30}>
                Personal Details
              </Text>
              <Text>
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
              </Text>
            </View>
          )}
      </Page>
    </Document>
  );
}
