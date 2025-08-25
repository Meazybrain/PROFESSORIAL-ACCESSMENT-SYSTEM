// Professorial Assessment System Database Layer
// Using localStorage for client-side data persistence

class ProfessorialDatabase {
  constructor() {
    this.initializeDatabase()
  }

  // Initialize database with default structure
  initializeDatabase() {
    if (!localStorage.getItem("pas_professors")) {
      localStorage.setItem("pas_professors", JSON.stringify([]))
    }
    if (!localStorage.getItem("pas_assessment_criteria")) {
      localStorage.setItem("pas_assessment_criteria", JSON.stringify([]))
    }
    if (!localStorage.getItem("pas_assessments")) {
      localStorage.setItem("pas_assessments", JSON.stringify([]))
    }
    if (!localStorage.getItem("pas_data_collection")) {
      localStorage.setItem("pas_data_collection", JSON.stringify([]))
    }
    if (!localStorage.getItem("pas_reports")) {
      localStorage.setItem("pas_reports", JSON.stringify([]))
    }
  }

  // Professor Management
  addProfessor(professor) {
    const professors = this.getProfessors()
    const newProfessor = {
      id: this.generateId(),
      name: professor.name,
      department: professor.department,
      email: professor.email,
      position: professor.position,
      createdAt: new Date().toISOString(),
    }
    professors.push(newProfessor)
    localStorage.setItem("pas_professors", JSON.stringify(professors))
    return newProfessor
  }

  getProfessors() {
    return JSON.parse(localStorage.getItem("pas_professors") || "[]")
  }

  getProfessorById(id) {
    const professors = this.getProfessors()
    return professors.find((prof) => prof.id === id)
  }

  // Assessment Criteria Management
  addAssessmentCriteria(criteria) {
    const criteriaList = this.getAssessmentCriteria()
    const newCriteria = {
      id: this.generateId(),
      name: criteria.name,
      description: criteria.description,
      weight: criteria.weight,
      category: criteria.category,
      createdAt: new Date().toISOString(),
    }
    criteriaList.push(newCriteria)
    localStorage.setItem("pas_assessment_criteria", JSON.stringify(criteriaList))
    return newCriteria
  }

  getAssessmentCriteria() {
    return JSON.parse(localStorage.getItem("pas_assessment_criteria") || "[]")
  }

  // Assessment Management
  addAssessment(assessment) {
    const assessments = this.getAssessments()
    const newAssessment = {
      id: this.generateId(),
      professorId: assessment.professorId,
      assessorId: assessment.assessorId,
      criteriaScores: assessment.criteriaScores,
      overallScore: assessment.overallScore,
      comments: assessment.comments,
      status: assessment.status || "pending",
      createdAt: new Date().toISOString(),
    }
    assessments.push(newAssessment)
    localStorage.setItem("pas_assessments", JSON.stringify(assessments))
    return newAssessment
  }

  getAssessments() {
    return JSON.parse(localStorage.getItem("pas_assessments") || "[]")
  }

  getAssessmentsByProfessor(professorId) {
    const assessments = this.getAssessments()
    return assessments.filter((assessment) => assessment.professorId === professorId)
  }

  // Data Collection Management
  addDataCollection(data) {
    const dataCollection = this.getDataCollection()
    const newData = {
      id: this.generateId(),
      professorId: data.professorId,
      dataType: data.dataType,
      value: data.value,
      source: data.source,
      collectedAt: new Date().toISOString(),
    }
    dataCollection.push(newData)
    localStorage.setItem("pas_data_collection", JSON.stringify(dataCollection))
    return newData
  }

  getDataCollection() {
    return JSON.parse(localStorage.getItem("pas_data_collection") || "[]")
  }

  // Report Management
  generateReport(reportData) {
    const reports = this.getReports()
    const newReport = {
      id: this.generateId(),
      title: reportData.title,
      type: reportData.type,
      data: reportData.data,
      generatedAt: new Date().toISOString(),
    }
    reports.push(newReport)
    localStorage.setItem("pas_reports", JSON.stringify(reports))
    return newReport
  }

  getReports() {
    return JSON.parse(localStorage.getItem("pas_reports") || "[]")
  }

  // Utility Methods
  generateId() {
    return "pas_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
  }

  clearAllData() {
    localStorage.removeItem("pas_professors")
    localStorage.removeItem("pas_assessment_criteria")
    localStorage.removeItem("pas_assessments")
    localStorage.removeItem("pas_data_collection")
    localStorage.removeItem("pas_reports")
    this.initializeDatabase()
  }

  exportData() {
    return {
      professors: this.getProfessors(),
      assessmentCriteria: this.getAssessmentCriteria(),
      assessments: this.getAssessments(),
      dataCollection: this.getDataCollection(),
      reports: this.getReports(),
    }
  }
}

// Initialize global database instance
const pasDatabase = new ProfessorialDatabase()
