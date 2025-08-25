// Database simulation using localStorage
class Database {
  constructor() {
    this.initializeData()
  }

  initializeData() {
    // Initialize with sample data if not exists
    if (!localStorage.getItem("professors")) {
      const sampleProfessors = [
        {
          id: 1,
          firstName: "John",
          lastName: "Smith",
          email: "john.smith@university.edu",
          department: "Computer Science",
          position: "Full Professor",
          hireDate: "2015-08-15",
          specialization: "Machine Learning, Data Science",
        },
        {
          id: 2,
          firstName: "Sarah",
          lastName: "Johnson",
          email: "sarah.johnson@university.edu",
          department: "Mathematics",
          position: "Associate Professor",
          hireDate: "2018-01-10",
          specialization: "Applied Mathematics, Statistics",
        },
      ]
      localStorage.setItem("professors", JSON.stringify(sampleProfessors))
    }

    if (!localStorage.getItem("criteria")) {
      const sampleCriteria = [
        {
          id: 1,
          name: "Teaching Effectiveness",
          description: "Quality of instruction and student engagement",
          category: "Teaching",
          weight: 40,
          scale: "1-5",
        },
        {
          id: 2,
          name: "Research Publications",
          description: "Number and quality of research publications",
          category: "Research",
          weight: 35,
          scale: "1-10",
        },
        {
          id: 3,
          name: "Service Contribution",
          description: "Contribution to university and community service",
          category: "Service",
          weight: 25,
          scale: "1-5",
        },
      ]
      localStorage.setItem("criteria", JSON.stringify(sampleCriteria))
    }

    if (!localStorage.getItem("assessments")) {
      localStorage.setItem("assessments", JSON.stringify([]))
    }

    if (!localStorage.getItem("users")) {
      const sampleUsers = [
        {
          id: 1,
          username: "admin",
          password: "admin123",
          role: "admin",
          name: "System Administrator",
        },
        {
          id: 2,
          username: "dept_head",
          password: "dept123",
          role: "department_head",
          name: "Department Head",
        },
        {
          id: 3,
          username: "evaluator",
          password: "eval123",
          role: "evaluator",
          name: "Assessment Evaluator",
        },
      ]
      localStorage.setItem("users", JSON.stringify(sampleUsers))
    }
  }

  // Generic CRUD operations
  getAll(table) {
    const data = localStorage.getItem(table)
    return data ? JSON.parse(data) : []
  }

  getById(table, id) {
    const items = this.getAll(table)
    return items.find((item) => item.id === Number.parseInt(id))
  }

  create(table, item) {
    const items = this.getAll(table)
    const newId = items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1
    const newItem = { ...item, id: newId }
    items.push(newItem)
    localStorage.setItem(table, JSON.stringify(items))
    return newItem
  }

  update(table, id, updatedItem) {
    const items = this.getAll(table)
    const index = items.findIndex((item) => item.id === Number.parseInt(id))
    if (index !== -1) {
      items[index] = { ...updatedItem, id: Number.parseInt(id) }
      localStorage.setItem(table, JSON.stringify(items))
      return items[index]
    }
    return null
  }

  delete(table, id) {
    const items = this.getAll(table)
    const filteredItems = items.filter((item) => item.id !== Number.parseInt(id))
    localStorage.setItem(table, JSON.stringify(filteredItems))
    return true
  }

  // Specific methods for professors
  getProfessors() {
    return this.getAll("professors")
  }

  createProfessor(professor) {
    return this.create("professors", professor)
  }

  updateProfessor(id, professor) {
    return this.update("professors", id, professor)
  }

  deleteProfessor(id) {
    return this.delete("professors", id)
  }

  // Specific methods for criteria
  getCriteria() {
    return this.getAll("criteria")
  }

  createCriteria(criteria) {
    return this.create("criteria", criteria)
  }

  updateCriteria(id, criteria) {
    return this.update("criteria", id, criteria)
  }

  deleteCriteria(id) {
    return this.delete("criteria", id)
  }

  // Specific methods for assessments
  getAssessments() {
    return this.getAll("assessments")
  }

  createAssessment(assessment) {
    return this.create("assessments", assessment)
  }

  // Statistics methods
  getStatistics() {
    const professors = this.getProfessors()
    const criteria = this.getCriteria()
    const assessments = this.getAssessments()

    const totalScores = assessments.reduce((sum, assessment) => {
      return sum + (assessment.totalScore || 0)
    }, 0)

    const avgScore = assessments.length > 0 ? (totalScores / assessments.length).toFixed(1) : 0

    return {
      totalProfessors: professors.length,
      totalCriteria: criteria.length,
      totalAssessments: assessments.length,
      avgScore: avgScore,
    }
  }
}

// Global database instance
const db = new Database()
