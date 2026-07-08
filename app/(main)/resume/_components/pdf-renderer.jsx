import { Document, Page, Text, View, StyleSheet, Font, PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';

// Register fonts if needed
// Font.register({ family: 'Open Sans', src: '...' });

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#111',
    borderBottomStyle: 'solid',
    paddingBottom: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#1a2b4c',
  },
  contact: {
    fontSize: 10,
    color: '#666',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2563eb', // blue-600
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 15,
  },
  text: {
    fontSize: 10,
    lineHeight: 1.5,
    color: '#333',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  itemTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1a2b4c',
  },
  itemSubtitle: {
    fontSize: 10,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  itemDate: {
    fontSize: 10,
    color: '#666',
  }
});

export const ResumePDF = ({ formValues, userProfile }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      
      <View style={styles.header}>
        <Text style={styles.name}>
          {formValues.title === "Untitled Resume" 
            ? (userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Your Name") 
            : (formValues.title || (userProfile ? `${userProfile.firstName} ${userProfile.lastName}` : "Your Name"))}
        </Text>
        <Text style={styles.contact}>
          {formValues.targetRole || userProfile?.industry || "Target Role"} • {userProfile?.email || "name@email.com"} • {userProfile?.phone || "+1 555 012 3456"} • {userProfile?.location || "New York, NY"}
        </Text>
      </View>

      {formValues.summary ? (
        <View>
          <Text style={styles.sectionHeader}>Professional Summary</Text>
          <Text style={styles.text}>{formValues.summary}</Text>
        </View>
      ) : null}

      {formValues.coreSkills && formValues.coreSkills.length > 0 ? (
        <View>
          <Text style={styles.sectionHeader}>Skills</Text>
          <Text style={styles.text}>{formValues.coreSkills.join(", ")}</Text>
        </View>
      ) : null}

      {formValues.experiences && formValues.experiences.length > 0 ? (
        <View>
          <Text style={styles.sectionHeader}>Work Experience</Text>
          {formValues.experiences.map((exp, i) => (
            <View key={i} style={{ marginBottom: 10 }}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{exp.role}</Text>
                <Text style={styles.itemDate}>{exp.duration}</Text>
              </View>
              {exp.company && <Text style={styles.itemSubtitle}>{exp.company}</Text>}
              <Text style={styles.text}>{exp.description}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {formValues.projects && formValues.projects.length > 0 ? (
        <View>
          <Text style={styles.sectionHeader}>Projects</Text>
          {formValues.projects.map((proj, i) => (
            <View key={i} style={{ marginBottom: 10 }}>
              <Text style={styles.itemTitle}>{proj.name}</Text>
              <Text style={styles.text}>{proj.description}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {formValues.educations && formValues.educations.length > 0 ? (
        <View>
          <Text style={styles.sectionHeader}>Education</Text>
          {formValues.educations.map((edu, i) => (
            <View key={i} style={{ marginBottom: 5 }}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{edu.degree}</Text>
                <Text style={styles.itemDate}>{edu.passingYear}</Text>
              </View>
              {edu.institution && <Text style={styles.itemSubtitle}>{edu.institution}</Text>}
            </View>
          ))}
        </View>
      ) : null}

      {formValues.certifications && formValues.certifications.length > 0 ? (
        <View>
          <Text style={styles.sectionHeader}>Certifications</Text>
          {formValues.certifications.map((cert, i) => (
            <View key={i} style={{ marginBottom: 5 }}>
              <Text style={styles.text}>
                <Text style={{ fontWeight: 'bold' }}>{cert.name}</Text>
                {cert.issuer ? ` - ${cert.issuer}` : ''}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

    </Page>
  </Document>
);
