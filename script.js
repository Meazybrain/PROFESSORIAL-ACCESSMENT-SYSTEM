// Database simulation using localStorage
class Database {
  constructor() {
    this.initializeData()
  }

  initializeData() {
    if (!localStorage.getItem("professors")) {
      localStorage.setItem("professors", JSON.stringify([]))
    }
    if (!localStorage.getItem("criteria")) {
      localStorage.setItem("criteria", JSON.stringify([]))
    }
    if (!localStorage.getItem("assessments")) {
      localStorage.setItem("assessments", JSON.stringify([]))
    }
    if (!localStorage.getItem("performanceData")) {
      localStorage.setItem("performanceData", JSON.stringify([]))
    }
  }

  // Generic CRUD operations
  create(table, data) {
    const items = this.getAll(table)
    data.id = Date.now().toString()
    data.createdAt = new Date().toISOString()
    items.push(data)
    localStorage.setItem(table, JSON.stringify(items))
    return data
  }

  getAll(table) {
    return JSON.parse(localStorage.getItem(table) || "[]")
  }

  getById(table, id) {
    const items = this.getAll(table)
    return items.find((item) => item.id === id)
  }

  update(table, id, data) {
    const items = this.getAll(table)
    const index = items.findIndex((item) => item.id === id)
    if (index !== -1) {
      items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() }
      localStorage.setItem(table, JSON.stringify(items))
      return items[index]
    }
    return null
  }

  delete(table, id) {
    const items = this.getAll(table)
    const filteredItems = items.filter((item) => item.id !== id)
    localStorage.setItem(table, JSON.stringify(filteredItems))
    return true
  }
}

// Initialize database
const db = new Database()

// Global variables
let currentSection = "dashboard"
let editingCriteriaId = null
let editingProfessorId = null

// Navigation functions
function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll(".section").forEach((section) => {
    section.classList.remove("active")
  })

  // Remove active class from all nav buttons
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("active")
  })

  // Show selected section
  document.getElementById(sectionName).classList.add("active")

  // Add active class to clicked nav button
  event.target.classList.add("active")

  currentSection = sectionName

  // Load section-specific data
  switch (sectionName) {
    case "dashboard":
      loadDashboard()
      break
    case "criteria":
      loadCriteria()
      break
    case "professors":
      loadProfessors()
      break
    case "assessments":
      loadAssessments()
      break
    case "data-collection":
      loadDataCollection()
      break
    case "reports":
      loadReports()
      break
  }
}

// Dashboard functions
function loadDashboard() {
  const professors = db.getAll("professors")
  const criteria = db.getAll("criteria")
  const assessments = db.getAll("assessments")

  document.getElementById("total-professors").textContent = professors.length
  document.getElementById("total-criteria").textContent = criteria.length
  document.getElementById("total-assessments").textContent = assessments.length

  // Calculate average score
  let totalScore = 0
  let scoreCount = 0
  assessments.forEach((assessment) => {
    if (assessment.responses) {
      assessment.responses.forEach((response) => {
        totalScore += response.score
        scoreCount++
      })
    }
  })

  const averageScore = scoreCount > 0 ? (totalScore / scoreCount).toFixed(1) : "0.0"
  document.getElementById("average-score").textContent = averageScore

  // Load recent activity
  loadRecentActivity()
}

function loadRecentActivity() {
  const assessments = db.getAll("assessments")
  const professors = db.getAll("professors")
  const activityList = document.getElementById("recent-activity-list")

  if (assessments.length === 0) {
    activityList.innerHTML = "<p>No recent activity</p>"
    return
  }

  // Sort assessments by creation date
  const recentAssessments = assessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  const activityHTML = recentAssessments
    .map((assessment) => {
      const professor = professors.find((p) => p.id === assessment.professorId)
      const professorName = professor ? professor.name : "Unknown Professor"
      const date = new Date(assessment.createdAt).toLocaleDateString()

      return `
            <div class="activity-item">
                <strong>${assessment.type}</strong> assessment for ${professorName} - ${date}
            </div>
        `
    })
    .join("")

  activityList.innerHTML = activityHTML
}

// Assessment Criteria functions
function loadCriteria() {
  const criteria = db.getAll("criteria")
  const criteriaList = document.getElementById("criteria-list")

  if (criteria.length === 0) {
    criteriaList.innerHTML = '<p>No assessment criteria defined. Click "Add Criteria" to get started.</p>'
    return
  }

  const criteriaHTML = criteria
    .map(
      (criterion) => `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">${criterion.name}</h3>
                <div class="card-actions">
                    <button class="btn btn-secondary" onclick="editCriteria('${criterion.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteCriteria('${criterion.id}')">Delete</button>
                </div>
            </div>
            <p><strong>Category:</strong> ${criterion.category}</p>
            <p><strong>Weight:</strong> ${criterion.weight}%</p>
            <p><strong>Scale:</strong> ${criterion.scale}</p>
            <p><strong>Description:</strong> ${criterion.description}</p>
        </div>
    `,
    )
    .join("")

  criteriaList.innerHTML = criteriaHTML
}

function openCriteriaModal(criteriaId = null) {
  const modal = document.getElementById("criteria-modal")
  const form = document.getElementById("criteria-form")
  const title = document.getElementById("criteria-modal-title")

  if (criteriaId) {
    const criteria = db.getById("criteria", criteriaId)
    title.textContent = "Edit Assessment Criteria"
    document.getElementById("criteria-id").value = criteria.id
    document.getElementById("criteria-name").value = criteria.name
    document.getElementById("criteria-description").value = criteria.description
    document.getElementById("criteria-category").value = criteria.category
    document.getElementById("criteria-weight").value = criteria.weight
    document.getElementById("criteria-scale").value = criteria.scale
    editingCriteriaId = criteriaId
  } else {
    title.textContent = "Add Assessment Criteria"
    form.reset()
    editingCriteriaId = null
  }

  modal.style.display = "block"
}

function closeCriteriaModal() {
  document.getElementById("criteria-modal").style.display = "none"
  document.getElementById("criteria-form").reset()
  editingCriteriaId = null
}

function editCriteria(id) {
  openCriteriaModal(id)
}

function deleteCriteria(id) {
  if (confirm("Are you sure you want to delete this criteria?")) {
    db.delete("criteria", id)
    loadCriteria()
    showNotification("Criteria deleted successfully", "success")
  }
}

// Professor functions
function loadProfessors() {
  const professors = db.getAll("professors")
  const professorsList = document.getElementById("professors-list")

  if (professors.length === 0) {
    professorsList.innerHTML = '<p>No professors added. Click "Add Professor" to get started.</p>'
    return
  }

  const professorsHTML = professors
    .map(
      (professor) => `
        <div class="card">
            <div class="card-header">
                <h3 class="card-title">${professor.name}</h3>
                <div class="card-actions">
                    <button class="btn btn-secondary" onclick="editProfessor('${professor.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteProfessor('${professor.id}')">Delete</button>
                </div>
            </div>
            <p><strong>Email:</strong> ${professor.email}</p>
            <p><strong>Department:</strong> ${professor.department}</p>
            <p><strong>Position:</strong> ${professor.position}</p>
            <p><strong>Hire Date:</strong> ${new Date(professor.hireDate).toLocaleDateString()}</p>
        </div>
    `,
    )
    .join("")

  professorsList.innerHTML = professorsHTML
}

function openProfessorModal(professorId = null) {
  const modal = document.getElementById("professor-modal")
  const form = document.getElementById("professor-form")
  const title = document.getElementById("professor-modal-title")

  if (professorId) {
    const professor = db.getById("professors", professorId)
    title.textContent = "Edit Professor"
    document.getElementById("professor-id").value = professor.id
    document.getElementById("professor-name").value = professor.name
    document.getElementById("professor-email").value = professor.email
    document.getElementById("professor-department").value = professor.department
    document.getElementById("professor-position").value = professor.position
    document.getElementById("professor-hire-date").value = professor.hireDate
    editingProfessorId = professorId
  } else {
    title.textContent = "Add Professor"
    form.reset()
    editingProfessorId = null
  }

  modal.style.display = "block"
}

function closeProfessorModal() {
  document.getElementById("professor-modal").style.display = "none"
  document.getElementById("professor-form").reset()
  editingProfessorId = null
}

function editProfessor(id) {
  openProfessorModal(id)
}

function deleteProfessor(id) {
  if (confirm("Are you sure you want to delete this professor?")) {
    db.delete("professors", id)
    loadProfessors()
    showNotification("Professor deleted successfully", "success")
  }
}

// Assessment functions
function loadAssessments() {
  const assessments = db.getAll("assessments")
  const professors = db.getAll("professors")
  const assessmentsList = document.getElementById("assessments-list")

  if (assessments.length === 0) {
    assessmentsList.innerHTML = '<p>No assessments completed. Click "New Assessment" to get started.</p>'
    return
  }

  const assessmentsHTML = assessments
    .map((assessment) => {
      const professor = professors.find((p) => p.id === assessment.professorId)
      const professorName = professor ? professor.name : "Unknown Professor"
      const date = new Date(assessment.createdAt).toLocaleDateString()

      // Calculate overall score
      let totalScore = 0
      let totalWeight = 0
      if (assessment.responses) {
        assessment.responses.forEach((response) => {
          totalScore += response.score * response.weight
          totalWeight += response.weight
        })
      }
      const overallScore = totalWeight > 0 ? (totalScore / totalWeight).toFixed(1) : "N/A"

      return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">${assessment.type} - ${professorName}</h3>
                    <div class="card-actions">
                        <button class="btn btn-secondary" onclick="viewAssessment('${assessment.id}')">View Details</button>
                        <button class="btn btn-danger" onclick="deleteAssessment('${assessment.id}')">Delete</button>
                    </div>
                </div>
                <p><strong>Period:</strong> ${assessment.period}</p>
                <p><strong>Date:</strong> ${date}</p>
                <p><strong>Overall Score:</strong> ${overallScore}</p>
            </div>
        `
    })
    .join("")

  assessmentsList.innerHTML = assessmentsHTML
}

function openAssessmentModal() {
  const professors = db.getAll("professors")
  const criteria = db.getAll("criteria")

  if (professors.length === 0) {
    showNotification("Please add professors first", "warning")
    return
  }

  if (criteria.length === 0) {
    showNotification("Please add assessment criteria first", "warning")
    return
  }

  const modal = document.getElementById("assessment-modal")
  const professorSelect = document.getElementById("assessment-professor")

  // Populate professor dropdown
  professorSelect.innerHTML = '<option value="">Select Professor</option>'
  professors.forEach((professor) => {
    professorSelect.innerHTML += `<option value="${professor.id}">${professor.name}</option>`
  })

  // Populate criteria
  loadAssessmentCriteria()

  modal.style.display = "block"
}

function closeAssessmentModal() {
  document.getElementById("assessment-modal").style.display = "none"
  document.getElementById("assessment-form").reset()
}

function loadAssessmentCriteria() {
  const criteria = db.getAll("criteria")
  const container = document.getElementById("assessment-criteria-container")

  const criteriaHTML = criteria
    .map(
      (criterion) => `
        <div class="assessment-criteria">
            <h4>${criterion.name} (Weight: ${criterion.weight}%)</h4>
            <p>${criterion.description}</p>
            <div class="score-input">
                <label>Score (${criterion.scale}):</label>
                <input type="number" 
                       id="score-${criterion.id}" 
                       min="${criterion.scale === "1-5" ? 1 : criterion.scale === "1-10" ? 1 : 0}" 
                       max="${criterion.scale === "1-5" ? 5 : criterion.scale === "1-10" ? 10 : 100}" 
                       required>
                <label>Comments:</label>
                <textarea id="comments-${criterion.id}" placeholder="Optional comments"></textarea>
            </div>
        </div>
    `,
    )
    .join("")

  container.innerHTML = criteriaHTML
}

function viewAssessment(id) {
  const assessment = db.getById("assessments", id)
  const professor = db.getById("professors", assessment.professorId)
  const criteria = db.getAll("criteria")

  let detailsHTML = `
        <h3>Assessment Details</h3>
        <p><strong>Professor:</strong> ${professor ? professor.name : "Unknown"}</p>
        <p><strong>Type:</strong> ${assessment.type}</p>
        <p><strong>Period:</strong> ${assessment.period}</p>
        <p><strong>Date:</strong> ${new Date(assessment.createdAt).toLocaleDateString()}</p>
        <h4>Scores:</h4>
    `

  if (assessment.responses) {
    assessment.responses.forEach((response) => {
      const criterion = criteria.find((c) => c.id === response.criteriaId)
      detailsHTML += `
                <div style="margin-bottom: 15px; padding: 10px; background: #f8f9fa; border-radius: 5px;">
                    <strong>${criterion ? criterion.name : "Unknown Criteria"}:</strong> ${response.score}
                    ${response.comments ? `<br><em>Comments: ${response.comments}</em>` : ""}
                </div>
            `
    })
  }

  alert(detailsHTML.replace(/<[^>]*>/g, "\n")) // Simple alert for demo
}

function deleteAssessment(id) {
  if (confirm("Are you sure you want to delete this assessment?")) {
    db.delete("assessments", id)
    loadAssessments()
    showNotification("Assessment deleted successfully", "success")
  }
}

// Data Collection functions
function loadDataCollection() {
  const performanceData = db.getAll("performanceData")
  const professors = db.getAll("professors")
  const dataList = document.getElementById("data-list")

  // Populate professor filter
  const professorFilter = document.getElementById("data-professor-filter")
  professorFilter.innerHTML = '<option value="">All Professors</option>'
  professors.forEach((professor) => {
    professorFilter.innerHTML += `<option value="${professor.id}">${professor.name}</option>`
  })

  filterPerformanceData()
}

function filterPerformanceData() {
  const performanceData = db.getAll("performanceData")
  const professors = db.getAll("professors")
  const professorFilter = document.getElementById("data-professor-filter").value
  const typeFilter = document.getElementById("data-type-filter").value
  const dataList = document.getElementById("data-list")

  let filteredData = performanceData

  if (professorFilter) {
    filteredData = filteredData.filter((data) => data.professorId === professorFilter)
  }

  if (typeFilter) {
    filteredData = filteredData.filter((data) => data.type === typeFilter)
  }

  if (filteredData.length === 0) {
    dataList.innerHTML = '<p>No performance data found. Click "Add Performance Data" to get started.</p>'
    return
  }

  const dataHTML = filteredData
    .map((data) => {
      const professor = professors.find((p) => p.id === data.professorId)
      const professorName = professor ? professor.name : "Unknown Professor"
      const date = new Date(data.createdAt).toLocaleDateString()

      return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">${data.type.charAt(0).toUpperCase() + data.type.slice(1)} - ${professorName}</h3>
                    <div class="card-actions">
                        <button class="btn btn-danger" onclick="deletePerformanceData('${data.id}')">Delete</button>
                    </div>
                </div>
                <p><strong>Date:</strong> ${date}</p>
                <div>${formatDataDetails(data)}</div>
            </div>
        `
    })
    .join("")

  dataList.innerHTML = dataHTML
}

function formatDataDetails(data) {
  let details = ""
  Object.keys(data).forEach((key) => {
    if (!["id", "professorId", "type", "createdAt", "updatedAt"].includes(key)) {
      const label = key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())
      details += `<p><strong>${label}:</strong> ${data[key]}</p>`
    }
  })
  return details
}

function openDataModal() {
  const professors = db.getAll("professors")

  if (professors.length === 0) {
    showNotification("Please add professors first", "warning")
    return
  }

  const modal = document.getElementById("data-modal")
  const professorSelect = document.getElementById("data-professor")

  // Populate professor dropdown
  professorSelect.innerHTML = '<option value="">Select Professor</option>'
  professors.forEach((professor) => {
    professorSelect.innerHTML += `<option value="${professor.id}">${professor.name}</option>`
  })

  modal.style.display = "block"
}

function closeDataModal() {
  document.getElementById("data-modal").style.display = "none"
  document.getElementById("data-form").reset()
  document.getElementById("dynamic-fields").innerHTML = ""
}

function updateDataFields() {
  const dataType = document.getElementById("data-type").value
  const dynamicFields = document.getElementById("dynamic-fields")

  let fieldsHTML = ""

  switch (dataType) {
    case "teaching":
      fieldsHTML = `
                <div class="form-group">
                    <label for="course-name">Course Name:</label>
                    <input type="text" id="course-name" required>
                </div>
                <div class="form-group">
                    <label for="semester">Semester:</label>
                    <input type="text" id="semester" required>
                </div>
                <div class="form-group">
                    <label for="student-rating">Student Rating (1-5):</label>
                    <input type="number" id="student-rating" min="1" max="5" step="0.1" required>
                </div>
                <div class="form-group">
                    <label for="enrollment">Enrollment:</label>
                    <input type="number" id="enrollment" required>
                </div>
            `
      break
    case "research":
      fieldsHTML = `
                <div class="form-group">
                    <label for="publication-title">Publication Title:</label>
                    <input type="text" id="publication-title" required>
                </div>
                <div class="form-group">
                    <label for="journal">Journal/Conference:</label>
                    <input type="text" id="journal" required>
                </div>
                <div class="form-group">
                    <label for="publication-date">Publication Date:</label>
                    <input type="date" id="publication-date" required>
                </div>
                <div class="form-group">
                    <label for="impact-factor">Impact Factor:</label>
                    <input type="number" id="impact-factor" step="0.01">
                </div>
            `
      break
    case "service":
      fieldsHTML = `
                <div class="form-group">
                    <label for="service-type">Service Type:</label>
                    <select id="service-type" required>
                        <option value="">Select Type</option>
                        <option value="committee">Committee</option>
                        <option value="editorial">Editorial Board</option>
                        <option value="review">Peer Review</option>
                        <option value="administrative">Administrative</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="organization">Organization:</label>
                    <input type="text" id="organization" required>
                </div>
                <div class="form-group">
                    <label for="role">Role:</label>
                    <input type="text" id="role" required>
                </div>
                <div class="form-group">
                    <label for="duration">Duration:</label>
                    <input type="text" id="duration" placeholder="e.g., 2023-2024" required>
                </div>
            `
      break
    case "development":
      fieldsHTML = `
                <div class="form-group">
                    <label for="activity-type">Activity Type:</label>
                    <select id="activity-type" required>
                        <option value="">Select Type</option>
                        <option value="conference">Conference</option>
                        <option value="workshop">Workshop</option>
                        <option value="certification">Certification</option>
                        <option value="course">Course</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="activity-name">Activity Name:</label>
                    <input type="text" id="activity-name" required>
                </div>
                <div class="form-group">
                    <label for="completion-date">Completion Date:</label>
                    <input type="date" id="completion-date" required>
                </div>
                <div class="form-group">
                    <label for="hours">Hours:</label>
                    <input type="number" id="hours" required>
                </div>
            `
      break
  }

  dynamicFields.innerHTML = fieldsHTML
}

function deletePerformanceData(id) {
  if (confirm("Are you sure you want to delete this performance data?")) {
    db.delete("performanceData", id)
    filterPerformanceData()
    showNotification("Performance data deleted successfully", "success")
  }
}

// Reports functions
function loadReports() {
  const professors = db.getAll("professors")
  const reportProfessor = document.getElementById("report-professor")

  // Populate professor dropdown
  reportProfessor.innerHTML = '<option value="">Select Professor</option>'
  professors.forEach((professor) => {
    reportProfessor.innerHTML += `<option value="${professor.id}">${professor.name}</option>`
  })
}

function generateReport() {
  const professorId = document.getElementById("report-professor").value
  const reportContent = document.getElementById("report-content")

  if (!professorId) {
    reportContent.innerHTML = "<p>Select a professor to generate a report</p>"
    return
  }

  const professor = db.getById("professors", professorId)
  const assessments = db.getAll("assessments").filter((a) => a.professorId === professorId)
  const performanceData = db.getAll("performanceData").filter((d) => d.professorId === professorId)
  const criteria = db.getAll("criteria")

  let reportHTML = `
        <h3>Performance Report: ${professor.name}</h3>
        <div class="professor-info">
            <p><strong>Department:</strong> ${professor.department}</p>
            <p><strong>Position:</strong> ${professor.position}</p>
            <p><strong>Hire Date:</strong> ${new Date(professor.hireDate).toLocaleDateString()}</p>
        </div>
    `

  if (assessments.length > 0) {
    reportHTML += "<h4>Assessment Summary</h4>"

    // Calculate average scores by criteria
    const criteriaScores = {}
    assessments.forEach((assessment) => {
      if (assessment.responses) {
        assessment.responses.forEach((response) => {
          if (!criteriaScores[response.criteriaId]) {
            criteriaScores[response.criteriaId] = []
          }
          criteriaScores[response.criteriaId].push(response.score)
        })
      }
    })

    reportHTML += '<div class="performance-chart">'
    Object.keys(criteriaScores).forEach((criteriaId) => {
      const criterion = criteria.find((c) => c.id === criteriaId)
      const scores = criteriaScores[criteriaId]
      const average = scores.reduce((a, b) => a + b, 0) / scores.length
      const maxScore = criterion.scale === "1-5" ? 5 : criterion.scale === "1-10" ? 10 : 100
      const percentage = (average / maxScore) * 100

      reportHTML += `
                <div class="chart-bar">
                    <div class="chart-label">${criterion ? criterion.name : "Unknown"}</div>
                    <div class="chart-progress">
                        <div class="chart-fill" style="width: ${percentage}%"></div>
                    </div>
                    <div class="chart-value">${average.toFixed(1)}</div>
                </div>
            `
    })
    reportHTML += "</div>"

    // Strengths and weaknesses
    const sortedCriteria = Object.keys(criteriaScores)
      .map((criteriaId) => {
        const criterion = criteria.find((c) => c.id === criteriaId)
        const scores = criteriaScores[criteriaId]
        const average = scores.reduce((a, b) => a + b, 0) / scores.length
        return { criterion, average }
      })
      .sort((a, b) => b.average - a.average)

    if (sortedCriteria.length > 0) {
      reportHTML += "<h4>Strengths</h4><ul>"
      sortedCriteria.slice(0, 3).forEach((item) => {
        reportHTML += `<li>${item.criterion.name} (${item.average.toFixed(1)})</li>`
      })
      reportHTML += "</ul>"

      reportHTML += "<h4>Areas for Improvement</h4><ul>"
      sortedCriteria
        .slice(-3)
        .reverse()
        .forEach((item) => {
          reportHTML += `<li>${item.criterion.name} (${item.average.toFixed(1)})</li>`
        })
      reportHTML += "</ul>"
    }
  }

  if (performanceData.length > 0) {
    reportHTML += "<h4>Performance Data Summary</h4>"
    const dataByType = {}
    performanceData.forEach((data) => {
      if (!dataByType[data.type]) {
        dataByType[data.type] = []
      }
      dataByType[data.type].push(data)
    })

    Object.keys(dataByType).forEach((type) => {
      reportHTML += `<p><strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${dataByType[type].length} records</p>`
    })
  }

  if (assessments.length === 0 && performanceData.length === 0) {
    reportHTML += "<p>No assessment or performance data available for this professor.</p>"
  }

  reportContent.innerHTML = reportHTML
}

function exportReport() {
  const professorId = document.getElementById("report-professor").value
  if (!professorId) {
    showNotification("Please select a professor first", "warning")
    return
  }

  const professor = db.getById("professors", professorId)
  const reportContent = document.getElementById("report-content").innerText

  const blob = new Blob([reportContent], { type: "text/plain" })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${professor.name}_Performance_Report.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)

  showNotification("Report exported successfully", "success")
}

// Form submission handlers
document.getElementById("criteria-form").addEventListener("submit", (e) => {
  e.preventDefault()

  const formData = {
    name: document.getElementById("criteria-name").value,
    description: document.getElementById("criteria-description").value,
    category: document.getElementById("criteria-category").value,
    weight: Number.parseInt(document.getElementById("criteria-weight").value),
    scale: document.getElementById("criteria-scale").value,
  }

  // Check total weight
  const existingCriteria = db.getAll("criteria")
  const currentWeight = editingCriteriaId
    ? existingCriteria.filter((c) => c.id !== editingCriteriaId).reduce((sum, c) => sum + c.weight, 0)
    : existingCriteria.reduce((sum, c) => sum + c.weight, 0)

  if (currentWeight + formData.weight > 100) {
    showNotification("Total weight cannot exceed 100%", "error")
    return
  }

  if (editingCriteriaId) {
    db.update("criteria", editingCriteriaId, formData)
    showNotification("Criteria updated successfully", "success")
  } else {
    db.create("criteria", formData)
    showNotification("Criteria added successfully", "success")
  }

  closeCriteriaModal()
  loadCriteria()
})

document.getElementById("professor-form").addEventListener("submit", (e) => {
  e.preventDefault()

  const formData = {
    name: document.getElementById("professor-name").value,
    email: document.getElementById("professor-email").value,
    department: document.getElementById("professor-department").value,
    position: document.getElementById("professor-position").value,
    hireDate: document.getElementById("professor-hire-date").value,
  }

  if (editingProfessorId) {
    db.update("professors", editingProfessorId, formData)
    showNotification("Professor updated successfully", "success")
  } else {
    db.create("professors", formData)
    showNotification("Professor added successfully", "success")
  }

  closeProfessorModal()
  loadProfessors()
})

document.getElementById("assessment-form").addEventListener("submit", (e) => {
  e.preventDefault()

  const professorId = document.getElementById("assessment-professor").value
  const type = document.getElementById("assessment-type").value
  const period = document.getElementById("assessment-period").value
  const criteria = db.getAll("criteria")

  const responses = []
  criteria.forEach((criterion) => {
    const score = Number.parseFloat(document.getElementById(`score-${criterion.id}`).value)
    const comments = document.getElementById(`comments-${criterion.id}`).value

    responses.push({
      criteriaId: criterion.id,
      score: score,
      weight: criterion.weight,
      comments: comments,
    })
  })

  const assessmentData = {
    professorId: professorId,
    type: type,
    period: period,
    responses: responses,
  }

  db.create("assessments", assessmentData)
  showNotification("Assessment saved successfully", "success")
  closeAssessmentModal()
  loadAssessments()
})

document.getElementById("data-form").addEventListener("submit", (e) => {
  e.preventDefault()

  const professorId = document.getElementById("data-professor").value
  const type = document.getElementById("data-type").value

  const formData = { professorId, type }

  // Collect dynamic field data
  const dynamicFields = document.getElementById("dynamic-fields")
  const inputs = dynamicFields.querySelectorAll("input, select, textarea")
  inputs.forEach((input) => {
    if (input.value) {
      const fieldName = input.id.replace(/-/g, "")
      formData[fieldName] = input.value
    }
  })

  db.create("performanceData", formData)
  showNotification("Performance data added successfully", "success")
  closeDataModal()
  filterPerformanceData()
})

// Utility functions
function showNotification(message, type = "success") {
  const notification = document.getElementById("notification")
  notification.textContent = message
  notification.className = `notification ${type}`
  notification.classList.add("show")

  setTimeout(() => {
    notification.classList.remove("show")
  }, 3000)
}

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  loadDashboard()
})

// Close modals when clicking outside
window.addEventListener("click", (event) => {
  const modals = document.querySelectorAll(".modal")
  modals.forEach((modal) => {
    if (event.target === modal) {
      modal.style.display = "none"
    }
  })
})
