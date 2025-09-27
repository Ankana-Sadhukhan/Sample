interface StudentData {
  id: string
  name: string
  email: string
  mood: number
  stress: number
  sleep: number
  anxiety: number
  depression: number
  date: string
}

interface InstitutionInfo {
  name: string
  id: string
  totalStudents: number
}

interface ReportOptions {
  includeCharts?: boolean
  includeIndividualData?: boolean
  includeRiskAssessment?: boolean
  dateRange?: string
}

export function generateMentalHealthReport(
  studentsData: StudentData[],
  institutionInfo: InstitutionInfo,
  options: ReportOptions = {},
) {
  const {
    includeCharts = true,
    includeIndividualData = true,
    includeRiskAssessment = true,
    dateRange = "Current Week",
  } = options

  // Calculate statistics
  const averages = {
    mood:
      studentsData.length > 0
        ? (studentsData.reduce((sum, s) => sum + s.mood, 0) / studentsData.length).toFixed(1)
        : "0",
    stress:
      studentsData.length > 0
        ? (studentsData.reduce((sum, s) => sum + s.stress, 0) / studentsData.length).toFixed(1)
        : "0",
    sleep:
      studentsData.length > 0
        ? (studentsData.reduce((sum, s) => sum + s.sleep, 0) / studentsData.length).toFixed(1)
        : "0",
    anxiety:
      studentsData.length > 0
        ? (studentsData.reduce((sum, s) => sum + s.anxiety, 0) / studentsData.length).toFixed(1)
        : "0",
    depression:
      studentsData.length > 0
        ? (studentsData.reduce((sum, s) => sum + s.depression, 0) / studentsData.length).toFixed(1)
        : "0",
  }

  // Risk assessment
  const riskAssessment = {
    highStress: studentsData.filter((s) => s.stress >= 7).length,
    lowMood: studentsData.filter((s) => s.mood <= 4).length,
    highAnxiety: studentsData.filter((s) => s.anxiety >= 7).length,
    needingSupport: studentsData.filter((s) => s.depression >= 6).length,
    criticalCases: studentsData.filter((s) => s.depression >= 8 || s.anxiety >= 8 || s.stress >= 9).length,
  }

  // Generate report content
  let reportContent = `
MENTAL HEALTH REPORT
${institutionInfo.name || "Institution Name Not Set"}
Institution ID: ${institutionInfo.id || "Not Set"}

Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
Report Period: ${dateRange}
Total Students in Database: ${institutionInfo.totalStudents || "Not Set"}
Students Analyzed: ${studentsData.length}

═══════════════════════════════════════════════════════════════════

EXECUTIVE SUMMARY
═══════════════════════════════════════════════════════════════════

This report provides a comprehensive analysis of student mental health data
collected through the Synapse Mental Health Management Platform.

Key Findings:
• ${studentsData.length} students have been assessed during this period
• Average mood rating: ${averages.mood}/10 ${Number.parseFloat(averages.mood) >= 7 ? "(Good)" : Number.parseFloat(averages.mood) >= 5 ? "(Moderate)" : "(Concerning)"}
• Average stress level: ${averages.stress}/10 ${Number.parseFloat(averages.stress) <= 5 ? "(Manageable)" : Number.parseFloat(averages.stress) <= 7 ? "(Elevated)" : "(High)"}
• Average sleep duration: ${averages.sleep} hours ${Number.parseFloat(averages.sleep) >= 7 ? "(Adequate)" : "(Insufficient)"}

═══════════════════════════════════════════════════════════════════

STATISTICAL OVERVIEW
═══════════════════════════════════════════════════════════════════

Mental Health Metrics (Scale 1-10):
┌─────────────────┬─────────┬─────────────────────────────────────┐
│ Metric          │ Average │ Interpretation                      │
├─────────────────┼─────────┼─────────────────────────────────────┤
│ Mood            │ ${averages.mood.padEnd(7)} │ ${Number.parseFloat(averages.mood) >= 7 ? "Generally positive mood" : Number.parseFloat(averages.mood) >= 5 ? "Moderate mood levels" : "Concerning mood levels"} │
│ Stress          │ ${averages.stress.padEnd(7)} │ ${Number.parseFloat(averages.stress) <= 5 ? "Manageable stress levels" : Number.parseFloat(averages.stress) <= 7 ? "Elevated stress levels" : "High stress levels"} │
│ Anxiety         │ ${averages.anxiety.padEnd(7)} │ ${Number.parseFloat(averages.anxiety) <= 5 ? "Low anxiety levels" : Number.parseFloat(averages.anxiety) <= 7 ? "Moderate anxiety levels" : "High anxiety levels"} │
│ Depression      │ ${averages.depression.padEnd(7)} │ ${Number.parseFloat(averages.depression) <= 4 ? "Low depression indicators" : Number.parseFloat(averages.depression) <= 6 ? "Moderate depression indicators" : "High depression indicators"} │
└─────────────────┴─────────┴─────────────────────────────────────┘

Sleep Analysis:
• Average sleep duration: ${averages.sleep} hours per night
• Students getting adequate sleep (7+ hours): ${studentsData.filter((s) => s.sleep >= 7).length} (${((studentsData.filter((s) => s.sleep >= 7).length / studentsData.length) * 100).toFixed(1)}%)
• Students with insufficient sleep (<7 hours): ${studentsData.filter((s) => s.sleep < 7).length} (${((studentsData.filter((s) => s.sleep < 7).length / studentsData.length) * 100).toFixed(1)}%)

`

  if (includeRiskAssessment) {
    reportContent += `
═══════════════════════════════════════════════════════════════════

RISK ASSESSMENT & INTERVENTION PRIORITIES
═══════════════════════════════════════════════════════════════════

Students Requiring Attention:
┌─────────────────────────────┬───────┬─────────┐
│ Risk Category               │ Count │ Percent │
├─────────────────────────────┼───────┼─────────┤
│ High Stress (7+ rating)     │ ${riskAssessment.highStress.toString().padEnd(5)} │ ${((riskAssessment.highStress / studentsData.length) * 100).toFixed(1).padEnd(7)}% │
│ Low Mood (4 or below)       │ ${riskAssessment.lowMood.toString().padEnd(5)} │ ${((riskAssessment.lowMood / studentsData.length) * 100).toFixed(1).padEnd(7)}% │
│ High Anxiety (7+ rating)    │ ${riskAssessment.highAnxiety.toString().padEnd(5)} │ ${((riskAssessment.highAnxiety / studentsData.length) * 100).toFixed(1).padEnd(7)}% │
│ Depression Support Needed   │ ${riskAssessment.needingSupport.toString().padEnd(5)} │ ${((riskAssessment.needingSupport / studentsData.length) * 100).toFixed(1).padEnd(7)}% │
│ CRITICAL CASES (Urgent)     │ ${riskAssessment.criticalCases.toString().padEnd(5)} │ ${((riskAssessment.criticalCases / studentsData.length) * 100).toFixed(1).padEnd(7)}% │
└─────────────────────────────┴───────┴─────────┘

RECOMMENDATIONS:
${
  riskAssessment.criticalCases > 0
    ? `
🚨 URGENT: ${riskAssessment.criticalCases} student(s) show critical mental health indicators.
   Immediate intervention and professional support recommended.
`
    : ""
}
${
  riskAssessment.highStress > studentsData.length * 0.3
    ? `
⚠️  High stress levels detected in ${((riskAssessment.highStress / studentsData.length) * 100).toFixed(1)}% of students.
   Consider implementing stress management workshops and resources.
`
    : ""
}
${
  riskAssessment.lowMood > studentsData.length * 0.2
    ? `
⚠️  ${((riskAssessment.lowMood / studentsData.length) * 100).toFixed(1)}% of students report low mood levels.
   Mood enhancement programs and counseling services may be beneficial.
`
    : ""
}
${
  Number.parseFloat(averages.sleep) < 7
    ? `
⚠️  Average sleep duration (${averages.sleep}h) is below recommended levels.
   Sleep hygiene education and support programs recommended.
`
    : ""
}

`
  }

  if (includeIndividualData) {
    reportContent += `
═══════════════════════════════════════════════════════════════════

INDIVIDUAL STUDENT DATA
═══════════════════════════════════════════════════════════════════

${studentsData
  .map((student, index) => {
    const riskLevel =
      student.depression >= 8 || student.anxiety >= 8 || student.stress >= 9
        ? "CRITICAL"
        : student.depression >= 6 || student.anxiety >= 7 || student.stress >= 7 || student.mood <= 4
          ? "HIGH"
          : student.depression >= 4 || student.anxiety >= 5 || student.stress >= 5 || student.mood <= 6
            ? "MODERATE"
            : "LOW"

    return `
Student #${(index + 1).toString().padStart(3, "0")}
─────────────────────────────────────────────────────────────────
Name: ${student.name}
Email: ${student.email}
Assessment Date: ${new Date(student.date).toLocaleDateString()}

Mental Health Metrics:
• Mood: ${student.mood}/10 ${student.mood >= 7 ? "😊" : student.mood >= 5 ? "😐" : "😟"}
• Stress: ${student.stress}/10 ${student.stress <= 5 ? "✅" : student.stress <= 7 ? "⚠️" : "🚨"}
• Sleep: ${student.sleep} hours ${student.sleep >= 7 ? "✅" : "⚠️"}
• Anxiety: ${student.anxiety}/10 ${student.anxiety <= 5 ? "✅" : student.anxiety <= 7 ? "⚠️" : "🚨"}
• Depression: ${student.depression}/10 ${student.depression <= 4 ? "✅" : student.depression <= 6 ? "⚠️" : "🚨"}

Risk Level: ${riskLevel}
${
  riskLevel === "CRITICAL"
    ? "IMMEDIATE ATTENTION REQUIRED - Contact student services"
    : riskLevel === "HIGH"
      ? "Follow-up recommended within 1 week"
      : riskLevel === "MODERATE"
        ? "Monitor and provide resources as needed"
        : "Continue regular wellness support"
}
`
  })
  .join("")}

`
  }

  reportContent += `
═══════════════════════════════════════════════════════════════════

METHODOLOGY & DATA COLLECTION
═══════════════════════════════════════════════════════════════════

Data Collection Method: Synapse Mental Health Management Platform
Assessment Scale: 1-10 rating system for mood, stress, anxiety, and depression
Sleep Measurement: Hours per night (self-reported)
Data Period: ${dateRange}
Sample Size: ${studentsData.length} students

Rating Scale Interpretation:
• 1-3: Low/Minimal concern
• 4-6: Moderate levels requiring monitoring
• 7-8: High levels requiring intervention
• 9-10: Critical levels requiring immediate attention

═══════════════════════════════════════════════════════════════════

CONFIDENTIALITY NOTICE
═══════════════════════════════════════════════════════════════════

This report contains confidential student mental health information and should
be handled in accordance with FERPA guidelines and institutional privacy policies.

Distribution should be limited to authorized personnel including:
• Mental health counselors and support staff
• Academic advisors and student services personnel
• Institutional administrators with legitimate educational interest

Report generated by: Synapse Mental Health Management Platform
Platform Version: 1.0
Generated by: ${institutionInfo.name || "Institution"} Admin Panel

For technical support or questions about this report, please contact
your system administrator or the Synapse support team.

═══════════════════════════════════════════════════════════════════
END OF REPORT
═══════════════════════════════════════════════════════════════════
`

  return reportContent
}

export function downloadReport(
  studentsData: StudentData[],
  institutionInfo: InstitutionInfo,
  options: ReportOptions = {},
  filename?: string,
) {
  const reportContent = generateMentalHealthReport(studentsData, institutionInfo, options)

  const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8" })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename || `mental-health-report-${new Date().toISOString().split("T")[0]}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}

export function generateCSVExport(studentsData: StudentData[]) {
  const headers = ["Name", "Email", "Mood", "Stress", "Sleep", "Anxiety", "Depression", "Date", "Risk Level"]

  const csvContent = [
    headers.join(","),
    ...studentsData.map((student) => {
      const riskLevel =
        student.depression >= 8 || student.anxiety >= 8 || student.stress >= 9
          ? "CRITICAL"
          : student.depression >= 6 || student.anxiety >= 7 || student.stress >= 7 || student.mood <= 4
            ? "HIGH"
            : student.depression >= 4 || student.anxiety >= 5 || student.stress >= 5 || student.mood <= 6
              ? "MODERATE"
              : "LOW"

      return [
        `"${student.name}"`,
        `"${student.email}"`,
        student.mood,
        student.stress,
        student.sleep,
        student.anxiety,
        student.depression,
        `"${new Date(student.date).toLocaleDateString()}"`,
        `"${riskLevel}"`,
      ].join(",")
    }),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `student-mental-health-data-${new Date().toISOString().split("T")[0]}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}
