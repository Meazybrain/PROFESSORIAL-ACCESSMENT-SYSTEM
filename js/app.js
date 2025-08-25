// Professorial Assessment System - Main Application Logic

const pasDatabase = {
  getProfessors: () => JSON.parse(localStorage.getItem("pas_professors")) || [],
  getAssessmentCriteria: () => JSON.parse(localStorage.getItem("pas_assessment_criteria")) || [],
  getAssessments: () => JSON.parse(localStorage.getItem("pas_assessments")) || [],
  getDataCollection: () => JSON.parse(localStorage.getItem("pas_data_collection")) || [],
  addAssessmentCriteria: (criteria) => {
    const criteriaList = pasDatabase.getAssessmentCriteria()
    criteriaList.push(criteria)
    localStorage.setItem("pas_assessment_criteria", JSON.stringify(criteriaList))
  },
  addProfessor: (professor) => {
    const professors = pasDatabase.getProfessors()
    professors.push(professor)
    localStorage.setItem("pas_professors", JSON.stringify(professors))
  },
  addAssessment: (assessment) => {
    const assessments = pasDatabase.getAssessments()
    assessments.push(assessment)
    localStorage.setItem("pas_assessments", JSON.stringify(assessments))
  },
  addDataCollection: (data) => {
    const dataCollection = pasDatabase.getDataCollection()
    dataCollection.push(data)
    localStorage.setItem("pas_data_collection", JSON.stringify(dataCollection))
  },
}

class ProfessorialApp {
  constructor() {
    this.currentPage = "dashboard"
    this.init()
  }

  init() {
    this.setupEventListeners()
    this.loadDashboard()
    this.updateStats()
  }

  setupEventListeners() {
    // Navigation event listeners
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const page = e.target.getAttribute("data-page")
        this.navigateToPage(page)
      })
    })

    // Modal close event listener
    document.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal-overlay")) {
        this.closeModal()
      }
    })
  }

  navigateToPage(page) {
    // Update navigation buttons
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.remove("active")
    })
    document.querySelector(`[data-page="${page}"]`).classList.add("active")

    // Update page content
    document.querySelectorAll(".page").forEach((pageEl) => {
      pageEl.classList.remove("active")
    })
    document.getElementById(page).classList.add("active")

    this.currentPage = page

    // Load page-specific content
    switch (page) {
      case "dashboard":
        this.loadDashboard()
        break
      case "criteria":
        this.loadCriteria()
        break
      case "professors":
        this.loadProfessors()
        break
      case "assessments":
        this.loadAssessments()
        break
      case "reports":
        this.loadReports()
        break
      case "data-collection":
        this.loadDataCollection()
        break
    }
  }

  // Dashboard Methods
  loadDashboard() {
    this.updateStats()
    this.loadRecentActivity()
  }

  updateStats() {
    const professors = pasDatabase.getProfessors()
    const criteria = pasDatabase.getAssessmentCriteria()
    const assessments = pasDatabase.getAssessments()
    const pendingAssessments = assessments.filter((a) => a.status === "pending")

    document.getElementById("total-professors").textContent = professors.length
    document.getElementById("total-criteria").textContent = criteria.length
    document.getElementById("total-assessments").textContent = assessments.length
    document.getElementById("pending-reviews").textContent = pendingAssessments.length
  }

  loadRecentActivity() {
    const activityList = document.getElementById("activity-list")
    const assessments = pasDatabase.getAssessments().slice(-5).reverse()
    const professors = pasDatabase.getProfessors()

    if (assessments.length === 0) {
      activityList.innerHTML = '<p class="loading">No recent activity</p>'
      return
    }

    activityList.innerHTML = assessments
      .map((assessment) => {
        const professor = professors.find((p) => p.id === assessment.professorId)
        const professorName = professor ? professor.name : "Unknown Professor"
        const date = new Date(assessment.createdAt).toLocaleDateString()

        return `
          <div class="activity-item">
            <div>
              <strong>Assessment for ${professorName}</strong>
              <br>
              <small>Status: ${assessment.status}</small>
            </div>
            <div>${date}</div>
          </div>
        `
      })
      .join("")
  }

  // Assessment Criteria Methods
  loadCriteria() {
    const criteriaList = document.getElementById("criteria-list")
    const criteria = pasDatabase.getAssessmentCriteria()

    if (criteria.length === 0) {
      criteriaList.innerHTML = '<p class="loading">No assessment criteria defined yet.</p>'
      return
    }

    criteriaList.innerHTML = criteria
      .map(
        (criterion) => `
        <div class="list-item">
          <h4>${criterion.name}</h4>
          <p><strong>Category:</strong> ${criterion.category}</p>
          <p><strong>Weight:</strong> ${criterion.weight}%</p>
          <p>${criterion.description}</p>
          <div class="list-item-actions">
            <button class="btn btn-secondary" onclick="window.app.editCriteria('${criterion.id}')">Edit</button>
            <button class="btn btn-danger" onclick="window.app.deleteCriteria('${criterion.id}')">Delete</button>
          </div>
        </div>
      `,
      )
      .join("")
  }

  showAddCriteriaModal() {
    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Add Assessment Criteria"
    modalBody.innerHTML = `
      <form id="criteria-form">
        <div class="form-group">
          <label for="criteria-name">Criteria Name</label>
          <input type="text" id="criteria-name" required>
        </div>
        <div class="form-group">
          <label for="criteria-category">Category</label>
          <select id="criteria-category" required>
            <option value="">Select Category</option>
            <option value="Teaching">Teaching</option>
            <option value="Research">Research</option>
            <option value="Service">Service</option>
            <option value="Professional Development">Professional Development</option>
          </select>
        </div>
        <div class="form-group">
          <label for="criteria-weight">Weight (%)</label>
          <input type="number" id="criteria-weight" min="1" max="100" required>
        </div>
        <div class="form-group">
          <label for="criteria-description">Description</label>
          <textarea id="criteria-description" required></textarea>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Add Criteria</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("criteria-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.addCriteria()
    })

    this.showModal()
  }

  addCriteria() {
    const name = document.getElementById("criteria-name").value
    const category = document.getElementById("criteria-category").value
    const weight = Number.parseInt(document.getElementById("criteria-weight").value)
    const description = document.getElementById("criteria-description").value

    // Validate total weight doesn't exceed 100%
    const existingCriteria = pasDatabase.getAssessmentCriteria()
    const totalWeight = existingCriteria.reduce((sum, c) => sum + c.weight, 0) + weight

    if (totalWeight > 100) {
      alert(`Total weight cannot exceed 100%. Current total: ${totalWeight - weight}%`)
      return
    }

    const newCriteria = {
      id: Date.now().toString(),
      name,
      category,
      weight,
      description,
    }

    pasDatabase.addAssessmentCriteria(newCriteria)
    this.closeModal()
    this.loadCriteria()
    this.updateStats()
    this.showNotification("Assessment criteria added successfully!")
  }

  editCriteria(criteriaId) {
    const criteria = pasDatabase.getAssessmentCriteria().find((c) => c.id === criteriaId)
    if (!criteria) return

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Edit Assessment Criteria"
    modalBody.innerHTML = `
      <form id="edit-criteria-form">
        <div class="form-group">
          <label for="edit-criteria-name">Criteria Name</label>
          <input type="text" id="edit-criteria-name" value="${criteria.name}" required>
        </div>
        <div class="form-group">
          <label for="edit-criteria-category">Category</label>
          <select id="edit-criteria-category" required>
            <option value="Teaching" ${criteria.category === "Teaching" ? "selected" : ""}>Teaching</option>
            <option value="Research" ${criteria.category === "Research" ? "selected" : ""}>Research</option>
            <option value="Service" ${criteria.category === "Service" ? "selected" : ""}>Service</option>
            <option value="Professional Development" ${criteria.category === "Professional Development" ? "selected" : ""}>Professional Development</option>
          </select>
        </div>
        <div class="form-group">
          <label for="edit-criteria-weight">Weight (%)</label>
          <input type="number" id="edit-criteria-weight" value="${criteria.weight}" min="1" max="100" required>
        </div>
        <div class="form-group">
          <label for="edit-criteria-description">Description</label>
          <textarea id="edit-criteria-description" required>${criteria.description}</textarea>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Update Criteria</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("edit-criteria-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.updateCriteria(criteriaId)
    })

    this.showModal()
  }

  updateCriteria(criteriaId) {
    const name = document.getElementById("edit-criteria-name").value
    const category = document.getElementById("edit-criteria-category").value
    const weight = Number.parseInt(document.getElementById("edit-criteria-weight").value)
    const description = document.getElementById("edit-criteria-description").value

    // Validate total weight doesn't exceed 100%
    const existingCriteria = pasDatabase.getAssessmentCriteria()
    const currentCriteria = existingCriteria.find((c) => c.id === criteriaId)
    const otherCriteriaWeight = existingCriteria
      .filter((c) => c.id !== criteriaId)
      .reduce((sum, c) => sum + c.weight, 0)
    const totalWeight = otherCriteriaWeight + weight

    if (totalWeight > 100) {
      alert(`Total weight cannot exceed 100%. Current total without this criteria: ${otherCriteriaWeight}%`)
      return
    }

    // Update criteria in localStorage
    const criteriaList = pasDatabase.getAssessmentCriteria()
    const criteriaIndex = criteriaList.findIndex((c) => c.id === criteriaId)
    if (criteriaIndex !== -1) {
      criteriaList[criteriaIndex] = {
        ...criteriaList[criteriaIndex],
        name,
        category,
        weight,
        description,
      }
      localStorage.setItem("pas_assessment_criteria", JSON.stringify(criteriaList))
    }

    this.closeModal()
    this.loadCriteria()
    this.showNotification("Assessment criteria updated successfully!")
  }

  deleteCriteria(criteriaId) {
    if (!confirm("Are you sure you want to delete this assessment criteria?")) {
      return
    }

    const criteriaList = pasDatabase.getAssessmentCriteria()
    const updatedCriteria = criteriaList.filter((c) => c.id !== criteriaId)
    localStorage.setItem("pas_assessment_criteria", JSON.stringify(updatedCriteria))

    this.loadCriteria()
    this.updateStats()
    this.showNotification("Assessment criteria deleted successfully!")
  }

  loadProfessors() {
    const professorsList = document.getElementById("professors-list")
    const professors = pasDatabase.getProfessors()

    if (professors.length === 0) {
      professorsList.innerHTML = '<p class="loading">No professors added yet.</p>'
      return
    }

    professorsList.innerHTML = professors
      .map(
        (professor) => `
        <div class="list-item">
          <h4>${professor.name}</h4>
          <p><strong>Department:</strong> ${professor.department}</p>
          <p><strong>Position:</strong> ${professor.position}</p>
          <p><strong>Email:</strong> ${professor.email}</p>
          <div class="list-item-actions">
            <button class="btn btn-primary" onclick="window.app.startAssessment('${professor.id}')">Start Assessment</button>
            <button class="btn btn-secondary" onclick="window.app.editProfessor('${professor.id}')">Edit</button>
            <button class="btn btn-danger" onclick="window.app.deleteProfessor('${professor.id}')">Delete</button>
          </div>
        </div>
      `,
      )
      .join("")
  }

  showAddProfessorModal() {
    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Add Professor"
    modalBody.innerHTML = `
      <form id="professor-form">
        <div class="form-group">
          <label for="professor-name">Full Name</label>
          <input type="text" id="professor-name" required>
        </div>
        <div class="form-group">
          <label for="professor-email">Email</label>
          <input type="email" id="professor-email" required>
        </div>
        <div class="form-group">
          <label for="professor-department">Department</label>
          <input type="text" id="professor-department" required>
        </div>
        <div class="form-group">
          <label for="professor-position">Position</label>
          <select id="professor-position" required>
            <option value="">Select Position</option>
            <option value="Assistant Professor">Assistant Professor</option>
            <option value="Associate Professor">Associate Professor</option>
            <option value="Full Professor">Full Professor</option>
            <option value="Lecturer">Lecturer</option>
            <option value="Adjunct Professor">Adjunct Professor</option>
          </select>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Add Professor</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("professor-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.addProfessor()
    })

    this.showModal()
  }

  addProfessor() {
    const name = document.getElementById("professor-name").value
    const email = document.getElementById("professor-email").value
    const department = document.getElementById("professor-department").value
    const position = document.getElementById("professor-position").value

    const newProfessor = {
      id: Date.now().toString(),
      name,
      email,
      department,
      position,
      createdAt: new Date().toISOString(),
    }

    pasDatabase.addProfessor(newProfessor)
    this.closeModal()
    this.loadProfessors()
    this.updateStats()
    this.showNotification("Professor added successfully!")
  }

  editProfessor(professorId) {
    const professor = pasDatabase.getProfessors().find((p) => p.id === professorId)
    if (!professor) return

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Edit Professor"
    modalBody.innerHTML = `
      <form id="edit-professor-form">
        <div class="form-group">
          <label for="edit-professor-name">Full Name</label>
          <input type="text" id="edit-professor-name" value="${professor.name}" required>
        </div>
        <div class="form-group">
          <label for="edit-professor-email">Email</label>
          <input type="email" id="edit-professor-email" value="${professor.email}" required>
        </div>
        <div class="form-group">
          <label for="edit-professor-department">Department</label>
          <input type="text" id="edit-professor-department" value="${professor.department}" required>
        </div>
        <div class="form-group">
          <label for="edit-professor-position">Position</label>
          <select id="edit-professor-position" required>
            <option value="Assistant Professor" ${professor.position === "Assistant Professor" ? "selected" : ""}>Assistant Professor</option>
            <option value="Associate Professor" ${professor.position === "Associate Professor" ? "selected" : ""}>Associate Professor</option>
            <option value="Full Professor" ${professor.position === "Full Professor" ? "selected" : ""}>Full Professor</option>
            <option value="Lecturer" ${professor.position === "Lecturer" ? "selected" : ""}>Lecturer</option>
            <option value="Adjunct Professor" ${professor.position === "Adjunct Professor" ? "selected" : ""}>Adjunct Professor</option>
          </select>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Update Professor</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("edit-professor-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.updateProfessor(professorId)
    })

    this.showModal()
  }

  updateProfessor(professorId) {
    const name = document.getElementById("edit-professor-name").value
    const email = document.getElementById("edit-professor-email").value
    const department = document.getElementById("edit-professor-department").value
    const position = document.getElementById("edit-professor-position").value

    const professors = pasDatabase.getProfessors()
    const professorIndex = professors.findIndex((p) => p.id === professorId)
    if (professorIndex !== -1) {
      professors[professorIndex] = {
        ...professors[professorIndex],
        name,
        email,
        department,
        position,
      }
      localStorage.setItem("pas_professors", JSON.stringify(professors))
    }

    this.closeModal()
    this.loadProfessors()
    this.showNotification("Professor updated successfully!")
  }

  deleteProfessor(professorId) {
    if (!confirm("Are you sure you want to delete this professor?")) {
      return
    }

    const professors = pasDatabase.getProfessors()
    const updatedProfessors = professors.filter((p) => p.id !== professorId)
    localStorage.setItem("pas_professors", JSON.stringify(updatedProfessors))

    this.loadProfessors()
    this.updateStats()
    this.showNotification("Professor deleted successfully!")
  }

  startAssessment(professorId) {
    const professor = pasDatabase.getProfessors().find((p) => p.id === professorId)
    const criteria = pasDatabase.getAssessmentCriteria()

    if (criteria.length === 0) {
      alert("Please define assessment criteria before starting an assessment.")
      return
    }

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = `Assessment for ${professor.name}`
    modalBody.innerHTML = `
      <form id="assessment-form">
        <div class="assessment-info">
          <p><strong>Professor:</strong> ${professor.name}</p>
          <p><strong>Department:</strong> ${professor.department}</p>
          <p><strong>Position:</strong> ${professor.position}</p>
        </div>
        <hr style="margin: 1rem 0;">
        <div class="criteria-assessment">
          ${criteria
            .map(
              (criterion) => `
            <div class="criterion-group">
              <h4>${criterion.name} (${criterion.weight}%)</h4>
              <p class="criterion-description">${criterion.description}</p>
              <div class="form-group">
                <label for="score-${criterion.id}">Score (1-5)</label>
                <select id="score-${criterion.id}" required>
                  <option value="">Select Score</option>
                  <option value="1">1 - Poor</option>
                  <option value="2">2 - Below Average</option>
                  <option value="3">3 - Average</option>
                  <option value="4">4 - Good</option>
                  <option value="5">5 - Excellent</option>
                </select>
              </div>
              <div class="form-group">
                <label for="comment-${criterion.id}">Comments (Optional)</label>
                <textarea id="comment-${criterion.id}" placeholder="Provide specific feedback..."></textarea>
              </div>
            </div>
          `,
            )
            .join("")}
        </div>
        <div class="form-group">
          <label for="overall-comments">Overall Comments</label>
          <textarea id="overall-comments" placeholder="Provide overall assessment comments..."></textarea>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Submit Assessment</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("assessment-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.submitAssessment(professorId)
    })

    this.showModal()
  }

  submitAssessment(professorId) {
    const criteria = pasDatabase.getAssessmentCriteria()
    const criteriaScores = {}
    let totalWeightedScore = 0
    let allScoresProvided = true

    // Collect scores and calculate weighted average
    criteria.forEach((criterion) => {
      const score = document.getElementById(`score-${criterion.id}`).value
      const comment = document.getElementById(`comment-${criterion.id}`).value

      if (!score) {
        allScoresProvided = false
        return
      }

      const numericScore = Number.parseInt(score)
      criteriaScores[criterion.id] = {
        score: numericScore,
        comment: comment,
        criterionName: criterion.name,
        weight: criterion.weight,
      }

      totalWeightedScore += (numericScore * criterion.weight) / 100
    })

    if (!allScoresProvided) {
      alert("Please provide scores for all criteria.")
      return
    }

    const overallComments = document.getElementById("overall-comments").value

    const newAssessment = {
      id: Date.now().toString(),
      professorId: professorId,
      assessorId: "current_user", // In a real system, this would be the logged-in user
      criteriaScores: criteriaScores,
      overallScore: Math.round(totalWeightedScore * 100) / 100,
      overallComments: overallComments,
      status: "completed",
      createdAt: new Date().toISOString(),
    }

    pasDatabase.addAssessment(newAssessment)
    this.closeModal()
    this.updateStats()
    this.loadRecentActivity()
    this.showNotification("Assessment submitted successfully!")
  }

  loadAssessments() {
    const assessmentsList = document.getElementById("assessments-list")
    const assessments = pasDatabase.getAssessments()
    const professors = pasDatabase.getProfessors()

    if (assessments.length === 0) {
      assessmentsList.innerHTML = '<p class="loading">No assessments completed yet.</p>'
      return
    }

    assessmentsList.innerHTML = assessments
      .map((assessment) => {
        const professor = professors.find((p) => p.id === assessment.professorId)
        const professorName = professor ? professor.name : "Unknown Professor"
        const date = new Date(assessment.createdAt).toLocaleDateString()

        return `
          <div class="list-item">
            <h4>Assessment for ${professorName}</h4>
            <p><strong>Overall Score:</strong> ${assessment.overallScore}/5.0</p>
            <p><strong>Status:</strong> ${assessment.status}</p>
            <p><strong>Date:</strong> ${date}</p>
            <div class="list-item-actions">
              <button class="btn btn-secondary" onclick="window.app.viewAssessment('${assessment.id}')">View Details</button>
            </div>
          </div>
        `
      })
      .join("")
  }

  viewAssessment(assessmentId) {
    const assessment = pasDatabase.getAssessments().find((a) => a.id === assessmentId)
    const professor = pasDatabase.getProfessors().find((p) => p.id === assessment.professorId)

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = `Assessment Details - ${professor.name}`
    modalBody.innerHTML = `
      <div class="assessment-details">
        <div class="assessment-header">
          <p><strong>Professor:</strong> ${professor.name}</p>
          <p><strong>Department:</strong> ${professor.department}</p>
          <p><strong>Overall Score:</strong> ${assessment.overallScore}/5.0</p>
          <p><strong>Date:</strong> ${new Date(assessment.createdAt).toLocaleDateString()}</p>
        </div>
        <hr>
        <div class="criteria-scores">
          <h4>Criteria Scores:</h4>
          ${Object.values(assessment.criteriaScores)
            .map(
              (criteriaScore) => `
            <div class="score-item">
              <h5>${criteriaScore.criterionName} (${criteriaScore.weight}%)</h5>
              <p><strong>Score:</strong> ${criteriaScore.score}/5</p>
              ${criteriaScore.comment ? `<p><strong>Comment:</strong> ${criteriaScore.comment}</p>` : ""}
            </div>
          `,
            )
            .join("")}
        </div>
        ${
          assessment.overallComments
            ? `
          <hr>
          <div class="overall-comments">
            <h4>Overall Comments:</h4>
            <p>${assessment.overallComments}</p>
          </div>
        `
            : ""
        }
        <div class="form-group">
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Close</button>
        </div>
      </div>
    `

    this.showModal()
  }

  loadDataCollection() {
    const dataCollectionContainer = document.getElementById("data-collection-content")
    if (!dataCollectionContainer) {
      // Create data collection content if it doesn't exist
      const dataCollectionPage = document.getElementById("data-collection")
      if (dataCollectionPage) {
        dataCollectionPage.innerHTML = `
          <h2>Data Collection Dashboard</h2>
          <div class="page-actions">
            <button class="btn btn-primary" onclick="window.app.showAddDataModal()">Add Performance Data</button>
            <button class="btn btn-secondary" onclick="window.app.showBulkImportModal()">Bulk Import</button>
            <button class="btn btn-secondary" onclick="window.app.exportDataCollection()">Export Data</button>
          </div>
          <div class="data-collection-stats">
            <div class="stats-grid">
              <div class="stat-card">
                <h3>Teaching Data</h3>
                <span class="stat-number" id="teaching-data-count">0</span>
              </div>
              <div class="stat-card">
                <h3>Research Data</h3>
                <span class="stat-number" id="research-data-count">0</span>
              </div>
              <div class="stat-card">
                <h3>Service Data</h3>
                <span class="stat-number" id="service-data-count">0</span>
              </div>
              <div class="stat-card">
                <h3>Total Records</h3>
                <span class="stat-number" id="total-data-count">0</span>
              </div>
            </div>
          </div>
          <div class="data-filters">
            <div class="filter-group">
              <label for="professor-filter">Filter by Professor:</label>
              <select id="professor-filter" onchange="window.app.filterDataCollection()">
                <option value="">All Professors</option>
              </select>
            </div>
            <div class="filter-group">
              <label for="data-type-filter">Filter by Data Type:</label>
              <select id="data-type-filter" onchange="window.app.filterDataCollection()">
                <option value="">All Types</option>
                <option value="Teaching Evaluation">Teaching Evaluation</option>
                <option value="Research Output">Research Output</option>
                <option value="Service Activity">Service Activity</option>
                <option value="Professional Development">Professional Development</option>
              </select>
            </div>
          </div>
          <div id="data-collection-list" class="data-collection-list">
            <!-- Data collection items will be populated by JavaScript -->
          </div>
        `
      }
    }

    this.updateDataCollectionStats()
    this.loadDataCollectionFilters()
    this.displayDataCollection()
  }

  updateDataCollectionStats() {
    const dataCollection = pasDatabase.getDataCollection()
    const teachingData = dataCollection.filter((d) => d.dataType === "Teaching Evaluation")
    const researchData = dataCollection.filter((d) => d.dataType === "Research Output")
    const serviceData = dataCollection.filter((d) => d.dataType === "Service Activity")

    document.getElementById("teaching-data-count").textContent = teachingData.length
    document.getElementById("research-data-count").textContent = researchData.length
    document.getElementById("service-data-count").textContent = serviceData.length
    document.getElementById("total-data-count").textContent = dataCollection.length
  }

  loadDataCollectionFilters() {
    const professorFilter = document.getElementById("professor-filter")
    const professors = pasDatabase.getProfessors()

    // Clear existing options except "All Professors"
    professorFilter.innerHTML = '<option value="">All Professors</option>'

    professors.forEach((professor) => {
      const option = document.createElement("option")
      option.value = professor.id
      option.textContent = professor.name
      professorFilter.appendChild(option)
    })
  }

  displayDataCollection() {
    const dataCollectionList = document.getElementById("data-collection-list")
    const dataCollection = pasDatabase.getDataCollection()
    const professors = pasDatabase.getProfessors()

    if (dataCollection.length === 0) {
      dataCollectionList.innerHTML = '<p class="loading">No performance data collected yet.</p>'
      return
    }

    // Apply filters
    const professorFilter = document.getElementById("professor-filter")?.value || ""
    const dataTypeFilter = document.getElementById("data-type-filter")?.value || ""

    let filteredData = dataCollection
    if (professorFilter) {
      filteredData = filteredData.filter((d) => d.professorId === professorFilter)
    }
    if (dataTypeFilter) {
      filteredData = filteredData.filter((d) => d.dataType === dataTypeFilter)
    }

    dataCollectionList.innerHTML = filteredData
      .sort((a, b) => new Date(b.collectedAt) - new Date(a.collectedAt))
      .map((data) => {
        const professor = professors.find((p) => p.id === data.professorId)
        const professorName = professor ? professor.name : "Unknown Professor"
        const date = new Date(data.collectedAt).toLocaleDateString()

        return `
          <div class="list-item data-item">
            <div class="data-header">
              <h4>${data.title || data.dataType}</h4>
              <span class="data-type-badge ${data.dataType.toLowerCase().replace(" ", "-")}">${data.dataType}</span>
            </div>
            <p><strong>Professor:</strong> ${professorName}</p>
            <p><strong>Value/Score:</strong> ${data.value}</p>
            <p><strong>Source:</strong> ${data.source}</p>
            <p><strong>Date Collected:</strong> ${date}</p>
            ${data.notes ? `<p><strong>Notes:</strong> ${data.notes}</p>` : ""}
            <div class="list-item-actions">
              <button class="btn btn-secondary" onclick="window.app.editDataCollection('${data.id}')">Edit</button>
              <button class="btn btn-danger" onclick="window.app.deleteDataCollection('${data.id}')">Delete</button>
            </div>
          </div>
        `
      })
      .join("")
  }

  filterDataCollection() {
    this.displayDataCollection()
  }

  showAddDataModal() {
    const professors = pasDatabase.getProfessors()
    if (professors.length === 0) {
      alert("Please add professors before collecting performance data.")
      return
    }

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Add Performance Data"
    modalBody.innerHTML = `
      <form id="data-collection-form">
        <div class="form-group">
          <label for="data-professor">Professor</label>
          <select id="data-professor" required>
            <option value="">Select Professor</option>
            ${professors.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label for="data-type">Data Type</label>
          <select id="data-type" required onchange="window.app.updateDataFields()">
            <option value="">Select Data Type</option>
            <option value="Teaching Evaluation">Teaching Evaluation</option>
            <option value="Research Output">Research Output</option>
            <option value="Service Activity">Service Activity</option>
            <option value="Professional Development">Professional Development</option>
          </select>
        </div>
        <div class="form-group">
          <label for="data-title">Title/Description</label>
          <input type="text" id="data-title" required placeholder="e.g., Fall 2024 Student Evaluations">
        </div>
        <div id="dynamic-fields">
          <!-- Dynamic fields based on data type -->
        </div>
        <div class="form-group">
          <label for="data-source">Data Source</label>
          <input type="text" id="data-source" required placeholder="e.g., Student Evaluation System, Self-Report">
        </div>
        <div class="form-group">
          <label for="data-notes">Additional Notes</label>
          <textarea id="data-notes" placeholder="Any additional context or notes..."></textarea>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Add Data</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("data-collection-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.addDataCollection()
    })

    this.showModal()
  }

  updateDataFields() {
    const dataType = document.getElementById("data-type").value
    const dynamicFields = document.getElementById("dynamic-fields")

    switch (dataType) {
      case "Teaching Evaluation":
        dynamicFields.innerHTML = `
          <div class="form-group">
            <label for="data-value">Average Rating (1-5)</label>
            <input type="number" id="data-value" min="1" max="5" step="0.1" required>
          </div>
          <div class="form-group">
            <label for="course-info">Course Information</label>
            <input type="text" id="course-info" placeholder="e.g., CS101 - Introduction to Programming">
          </div>
          <div class="form-group">
            <label for="student-count">Number of Students</label>
            <input type="number" id="student-count" min="1">
          </div>
        `
        break
      case "Research Output":
        dynamicFields.innerHTML = `
          <div class="form-group">
            <label for="data-value">Impact Score/Citation Count</label>
            <input type="number" id="data-value" min="0" required>
          </div>
          <div class="form-group">
            <label for="publication-type">Publication Type</label>
            <select id="publication-type">
              <option value="">Select Type</option>
              <option value="Journal Article">Journal Article</option>
              <option value="Conference Paper">Conference Paper</option>
              <option value="Book Chapter">Book Chapter</option>
              <option value="Book">Book</option>
              <option value="Patent">Patent</option>
            </select>
          </div>
          <div class="form-group">
            <label for="publication-venue">Publication Venue</label>
            <input type="text" id="publication-venue" placeholder="e.g., Journal of Computer Science">
          </div>
        `
        break
      case "Service Activity":
        dynamicFields.innerHTML = `
          <div class="form-group">
            <label for="data-value">Hours/Commitment Level (1-10)</label>
            <input type="number" id="data-value" min="1" max="10" required>
          </div>
          <div class="form-group">
            <label for="service-type">Service Type</label>
            <select id="service-type">
              <option value="">Select Type</option>
              <option value="Committee Work">Committee Work</option>
              <option value="Editorial Board">Editorial Board</option>
              <option value="Conference Organization">Conference Organization</option>
              <option value="Peer Review">Peer Review</option>
              <option value="Community Service">Community Service</option>
            </select>
          </div>
          <div class="form-group">
            <label for="service-role">Role/Position</label>
            <input type="text" id="service-role" placeholder="e.g., Committee Chair, Reviewer">
          </div>
        `
        break
      case "Professional Development":
        dynamicFields.innerHTML = `
          <div class="form-group">
            <label for="data-value">Completion Status (1-5)</label>
            <input type="number" id="data-value" min="1" max="5" required>
          </div>
          <div class="form-group">
            <label for="development-type">Development Type</label>
            <select id="development-type">
              <option value="">Select Type</option>
              <option value="Workshop">Workshop</option>
              <option value="Conference Attendance">Conference Attendance</option>
              <option value="Certification">Certification</option>
              <option value="Training Program">Training Program</option>
              <option value="Sabbatical">Sabbatical</option>
            </select>
          </div>
          <div class="form-group">
            <label for="development-provider">Provider/Institution</label>
            <input type="text" id="development-provider" placeholder="e.g., IEEE, ACM, University">
          </div>
        `
        break
      default:
        dynamicFields.innerHTML = `
          <div class="form-group">
            <label for="data-value">Value/Score</label>
            <input type="text" id="data-value" required placeholder="Enter the data value">
          </div>
        `
    }
  }

  addDataCollection() {
    const professorId = document.getElementById("data-professor").value
    const dataType = document.getElementById("data-type").value
    const title = document.getElementById("data-title").value
    const value = document.getElementById("data-value").value
    const source = document.getElementById("data-source").value
    const notes = document.getElementById("data-notes").value

    // Collect additional fields based on data type
    const additionalData = {}
    switch (dataType) {
      case "Teaching Evaluation":
        additionalData.courseInfo = document.getElementById("course-info")?.value || ""
        additionalData.studentCount = document.getElementById("student-count")?.value || ""
        break
      case "Research Output":
        additionalData.publicationType = document.getElementById("publication-type")?.value || ""
        additionalData.publicationVenue = document.getElementById("publication-venue")?.value || ""
        break
      case "Service Activity":
        additionalData.serviceType = document.getElementById("service-type")?.value || ""
        additionalData.serviceRole = document.getElementById("service-role")?.value || ""
        break
      case "Professional Development":
        additionalData.developmentType = document.getElementById("development-type")?.value || ""
        additionalData.developmentProvider = document.getElementById("development-provider")?.value || ""
        break
    }

    const newData = {
      id: Date.now().toString(),
      professorId,
      dataType,
      title,
      value,
      source,
      notes,
      additionalData,
      collectedAt: new Date().toISOString(),
    }

    pasDatabase.addDataCollection(newData)
    this.closeModal()
    this.loadDataCollection()
    this.showNotification("Performance data added successfully!")
  }

  editDataCollection(dataId) {
    const data = pasDatabase.getDataCollection().find((d) => d.id === dataId)
    if (!data) return

    const professors = pasDatabase.getProfessors()
    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Edit Performance Data"
    modalBody.innerHTML = `
      <form id="edit-data-form">
        <div class="form-group">
          <label for="edit-data-professor">Professor</label>
          <select id="edit-data-professor" required>
            ${professors.map((p) => `<option value="${p.id}" ${p.id === data.professorId ? "selected" : ""}>${p.name}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label for="edit-data-type">Data Type</label>
          <select id="edit-data-type" required>
            <option value="Teaching Evaluation" ${data.dataType === "Teaching Evaluation" ? "selected" : ""}>Teaching Evaluation</option>
            <option value="Research Output" ${data.dataType === "Research Output" ? "selected" : ""}>Research Output</option>
            <option value="Service Activity" ${data.dataType === "Service Activity" ? "selected" : ""}>Service Activity</option>
            <option value="Professional Development" ${data.dataType === "Professional Development" ? "selected" : ""}>Professional Development</option>
          </select>
        </div>
        <div class="form-group">
          <label for="edit-data-title">Title/Description</label>
          <input type="text" id="edit-data-title" value="${data.title}" required>
        </div>
        <div class="form-group">
          <label for="edit-data-value">Value/Score</label>
          <input type="text" id="edit-data-value" value="${data.value}" required>
        </div>
        <div class="form-group">
          <label for="edit-data-source">Data Source</label>
          <input type="text" id="edit-data-source" value="${data.source}" required>
        </div>
        <div class="form-group">
          <label for="edit-data-notes">Additional Notes</label>
          <textarea id="edit-data-notes">${data.notes || ""}</textarea>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Update Data</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("edit-data-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.updateDataCollection(dataId)
    })

    this.showModal()
  }

  updateDataCollection(dataId) {
    const professorId = document.getElementById("edit-data-professor").value
    const dataType = document.getElementById("edit-data-type").value
    const title = document.getElementById("edit-data-title").value
    const value = document.getElementById("edit-data-value").value
    const source = document.getElementById("edit-data-source").value
    const notes = document.getElementById("edit-data-notes").value

    const dataCollection = pasDatabase.getDataCollection()
    const dataIndex = dataCollection.findIndex((d) => d.id === dataId)
    if (dataIndex !== -1) {
      dataCollection[dataIndex] = {
        ...dataCollection[dataIndex],
        professorId,
        dataType,
        title,
        value,
        source,
        notes,
      }
      localStorage.setItem("pas_data_collection", JSON.stringify(dataCollection))
    }

    this.closeModal()
    this.loadDataCollection()
    this.showNotification("Performance data updated successfully!")
  }

  deleteDataCollection(dataId) {
    if (!confirm("Are you sure you want to delete this performance data?")) {
      return
    }

    const dataCollection = pasDatabase.getDataCollection()
    const updatedData = dataCollection.filter((d) => d.id !== dataId)
    localStorage.setItem("pas_data_collection", JSON.stringify(updatedData))

    this.loadDataCollection()
    this.showNotification("Performance data deleted successfully!")
  }

  showBulkImportModal() {
    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Bulk Import Data"
    modalBody.innerHTML = `
      <div class="bulk-import-container">
        <p>Import performance data from CSV file. The CSV should have the following columns:</p>
        <ul>
          <li>Professor Name</li>
          <li>Data Type</li>
          <li>Title</li>
          <li>Value</li>
          <li>Source</li>
          <li>Notes (optional)</li>
        </ul>
        <div class="form-group">
          <label for="csv-file">Select CSV File</label>
          <input type="file" id="csv-file" accept=".csv" required>
        </div>
        <div class="form-group">
          <button type="button" class="btn btn-primary" onclick="window.app.processBulkImport()">Import Data</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </div>
    `

    this.showModal()
  }

  processBulkImport() {
    const fileInput = document.getElementById("csv-file")
    const file = fileInput.files[0]

    if (!file) {
      alert("Please select a CSV file.")
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const csv = e.target.result
      const lines = csv.split("\n")
      const headers = lines[0].split(",").map((h) => h.trim())

      let importedCount = 0
      const professors = pasDatabase.getProfessors()

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim())
        if (values.length < 5) continue

        const professorName = values[0]
        const professor = professors.find((p) => p.name.toLowerCase() === professorName.toLowerCase())

        if (professor) {
          const newData = {
            id: Date.now().toString() + "_" + i,
            professorId: professor.id,
            dataType: values[1],
            title: values[2],
            value: values[3],
            source: values[4],
            notes: values[5] || "",
            additionalData: {},
            collectedAt: new Date().toISOString(),
          }

          pasDatabase.addDataCollection(newData)
          importedCount++
        }
      }

      this.closeModal()
      this.loadDataCollection()
      this.showNotification(`Successfully imported ${importedCount} records!`)
    }

    reader.readAsText(file)
  }

  exportDataCollection() {
    const dataCollection = pasDatabase.getDataCollection()
    const professors = pasDatabase.getProfessors()

    if (dataCollection.length === 0) {
      alert("No data to export.")
      return
    }

    const csvContent = [
      ["Professor Name", "Data Type", "Title", "Value", "Source", "Notes", "Date Collected"].join(","),
      ...dataCollection.map((data) => {
        const professor = professors.find((p) => p.id === data.professorId)
        const professorName = professor ? professor.name : "Unknown"
        return [
          professorName,
          data.dataType,
          data.title,
          data.value,
          data.source,
          data.notes || "",
          new Date(data.collectedAt).toLocaleDateString(),
        ].join(",")
      }),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `performance_data_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    this.showNotification("Data exported successfully!")
  }

  // Reports Methods (placeholder for next task)
  loadReports() {
    const reportsContainer = document.getElementById("reports-content")
    if (!reportsContainer) {
      // Create reports content if it doesn't exist
      const reportsPage = document.getElementById("reports")
      if (reportsPage) {
        reportsPage.innerHTML = `
          <h2>Reports & Analytics</h2>
          <div class="page-actions">
            <button class="btn btn-primary" onclick="window.app.generatePerformanceReport()">Generate Performance Report</button>
            <button class="btn btn-secondary" onclick="window.app.generateSummaryReport()">Department Summary</button>
            <button class="btn btn-secondary" onclick="window.app.generateTrendReport()">Trend Analysis</button>
            <button class="btn btn-secondary" onclick="window.app.exportAllReports()">Export All Reports</button>
          </div>
          <div class="reports-dashboard">
            <div class="report-stats">
              <div class="stats-grid">
                <div class="stat-card">
                  <h3>Average Score</h3>
                  <span class="stat-number" id="avg-score">0.0</span>
                </div>
                <div class="stat-card">
                  <h3>Top Performer</h3>
                  <span class="stat-text" id="top-performer">-</span>
                </div>
                <div class="stat-card">
                  <h3>Assessments This Month</h3>
                  <span class="stat-number" id="monthly-assessments">0</span>
                </div>
                <div class="stat-card">
                  <h3>Data Points Collected</h3>
                  <span class="stat-number" id="data-points">0</span>
                </div>
              </div>
            </div>
            <div class="reports-visualization">
              <div class="chart-container">
                <h3>Performance by Category</h3>
                <canvas id="performance-chart" width="400" height="200"></canvas>
              </div>
              <div class="chart-container">
                <h3>Assessment Trends</h3>
                <canvas id="trend-chart" width="400" height="200"></canvas>
              </div>
            </div>
          </div>
          <div id="reports-list" class="reports-list">
            <!-- Generated reports will be displayed here -->
          </div>
        `
      }
    }

    this.updateReportStats()
    this.generateCharts()
    this.displayGeneratedReports()
  }

  updateReportStats() {
    const assessments = pasDatabase.getAssessments()
    const professors = pasDatabase.getProfessors()
    const dataCollection = pasDatabase.getDataCollection()

    // Calculate average score
    const avgScore =
      assessments.length > 0 ? assessments.reduce((sum, a) => sum + a.overallScore, 0) / assessments.length : 0

    // Find top performer
    let topPerformer = "-"
    if (assessments.length > 0) {
      const topAssessment = assessments.reduce((max, a) => (a.overallScore > max.overallScore ? a : max))
      const topProfessor = professors.find((p) => p.id === topAssessment.professorId)
      topPerformer = topProfessor ? topProfessor.name : "-"
    }

    // Count assessments this month
    const thisMonth = new Date().getMonth()
    const thisYear = new Date().getFullYear()
    const monthlyAssessments = assessments.filter((a) => {
      const assessmentDate = new Date(a.createdAt)
      return assessmentDate.getMonth() === thisMonth && assessmentDate.getFullYear() === thisYear
    }).length

    // Update display
    document.getElementById("avg-score").textContent = avgScore.toFixed(1)
    document.getElementById("top-performer").textContent = topPerformer
    document.getElementById("monthly-assessments").textContent = monthlyAssessments
    document.getElementById("data-points").textContent = dataCollection.length
  }

  generateCharts() {
    this.generatePerformanceChart()
    this.generateTrendChart()
  }

  generatePerformanceChart() {
    const canvas = document.getElementById("performance-chart")
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    const assessments = pasDatabase.getAssessments()
    const criteria = pasDatabase.getAssessmentCriteria()

    // Calculate average scores by category
    const categoryScores = {}
    criteria.forEach((criterion) => {
      categoryScores[criterion.category] = []
    })

    assessments.forEach((assessment) => {
      Object.values(assessment.criteriaScores).forEach((score) => {
        const criterion = criteria.find((c) => c.name === score.criterionName)
        if (criterion && categoryScores[criterion.category]) {
          categoryScores[criterion.category].push(score.score)
        }
      })
    })

    // Calculate averages
    const categories = Object.keys(categoryScores)
    const averages = categories.map((category) => {
      const scores = categoryScores[category]
      return scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0
    })

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (categories.length === 0) {
      ctx.fillStyle = "#718096"
      ctx.font = "16px Arial"
      ctx.textAlign = "center"
      ctx.fillText("No data available", canvas.width / 2, canvas.height / 2)
      return
    }

    // Draw bar chart
    const barWidth = (canvas.width / categories.length) * 0.8
    const maxScore = 5
    const colors = ["#667eea", "#764ba2", "#f093fb", "#f5576c", "#4facfe"]

    categories.forEach((category, index) => {
      const barHeight = (averages[index] / maxScore) * (canvas.height - 60)
      const x = (canvas.width / categories.length) * index + (canvas.width / categories.length - barWidth) / 2
      const y = canvas.height - barHeight - 40

      // Draw bar
      ctx.fillStyle = colors[index % colors.length]
      ctx.fillRect(x, y, barWidth, barHeight)

      // Draw category label
      ctx.fillStyle = "#2d3748"
      ctx.font = "12px Arial"
      ctx.textAlign = "center"
      ctx.fillText(category, x + barWidth / 2, canvas.height - 20)

      // Draw score label
      ctx.fillStyle = "#4a5568"
      ctx.font = "14px Arial"
      ctx.fillText(averages[index].toFixed(1), x + barWidth / 2, y - 5)
    })
  }

  generateTrendChart() {
    const canvas = document.getElementById("trend-chart")
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    const assessments = pasDatabase.getAssessments()

    if (assessments.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = "#718096"
      ctx.font = "16px Arial"
      ctx.textAlign = "center"
      ctx.fillText("No assessment data available", canvas.width / 2, canvas.height / 2)
      return
    }

    // Group assessments by month
    const monthlyData = {}
    assessments.forEach((assessment) => {
      const date = new Date(assessment.createdAt)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = []
      }
      monthlyData[monthKey].push(assessment.overallScore)
    })

    // Calculate monthly averages
    const months = Object.keys(monthlyData).sort()
    const averages = months.map((month) => {
      const scores = monthlyData[month]
      return scores.reduce((sum, score) => sum + score, 0) / scores.length
    })

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (months.length < 2) {
      ctx.fillStyle = "#718096"
      ctx.font = "16px Arial"
      ctx.textAlign = "center"
      ctx.fillText("Need more data for trend analysis", canvas.width / 2, canvas.height / 2)
      return
    }

    // Draw line chart
    const padding = 40
    const chartWidth = canvas.width - 2 * padding
    const chartHeight = canvas.height - 2 * padding
    const maxScore = 5
    const minScore = 0

    // Draw axes
    ctx.strokeStyle = "#e2e8f0"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, canvas.height - padding)
    ctx.lineTo(canvas.width - padding, canvas.height - padding)
    ctx.stroke()

    // Draw trend line
    ctx.strokeStyle = "#667eea"
    ctx.lineWidth = 3
    ctx.beginPath()

    averages.forEach((avg, index) => {
      const x = padding + (index / (averages.length - 1)) * chartWidth
      const y = canvas.height - padding - ((avg - minScore) / (maxScore - minScore)) * chartHeight

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }

      // Draw data points
      ctx.fillStyle = "#667eea"
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fill()
    })
    ctx.stroke()

    // Draw month labels
    ctx.fillStyle = "#4a5568"
    ctx.font = "10px Arial"
    ctx.textAlign = "center"
    months.forEach((month, index) => {
      const x = padding + (index / (averages.length - 1)) * chartWidth
      ctx.fillText(month, x, canvas.height - 10)
    })
  }

  generatePerformanceReport() {
    const professors = pasDatabase.getProfessors()
    if (professors.length === 0) {
      alert("No professors available for reporting.")
      return
    }

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Generate Performance Report"
    modalBody.innerHTML = `
      <form id="performance-report-form">
        <div class="form-group">
          <label for="report-professor">Select Professor</label>
          <select id="report-professor" required>
            <option value="">Choose Professor</option>
            ${professors.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label for="report-period">Report Period</label>
          <select id="report-period" required>
            <option value="all">All Time</option>
            <option value="year">Last 12 Months</option>
            <option value="quarter">Last 3 Months</option>
            <option value="month">Last Month</option>
          </select>
        </div>
        <div class="form-group">
          <button type="submit" class="btn btn-primary">Generate Report</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
        </div>
      </form>
    `

    document.getElementById("performance-report-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.createPerformanceReport()
    })

    this.showModal()
  }

  createPerformanceReport() {
    const professorId = document.getElementById("report-professor").value
    const period = document.getElementById("report-period").value

    const professor = pasDatabase.getProfessors().find((p) => p.id === professorId)
    const assessments = this.filterAssessmentsByPeriod(
      pasDatabase.getAssessments().filter((a) => a.professorId === professorId),
      period,
    )
    const dataCollection = this.filterDataByPeriod(
      pasDatabase.getDataCollection().filter((d) => d.professorId === professorId),
      period,
    )
    const criteria = pasDatabase.getAssessmentCriteria()

    if (assessments.length === 0) {
      alert("No assessment data found for the selected professor and period.")
      return
    }

    // Generate comprehensive report
    const report = this.generateComprehensiveReport(professor, assessments, dataCollection, criteria, period)

    // Save report
    const reportData = {
      id: Date.now().toString(),
      title: `Performance Report - ${professor.name}`,
      type: "Individual Performance",
      professorId: professorId,
      period: period,
      data: report,
      generatedAt: new Date().toISOString(),
    }

    // Save to localStorage
    const reports = JSON.parse(localStorage.getItem("pas_reports") || "[]")
    reports.push(reportData)
    localStorage.setItem("pas_reports", JSON.stringify(reports))

    this.closeModal()
    this.displayGeneratedReports()
    this.showReportModal(report, professor.name)
    this.showNotification("Performance report generated successfully!")
  }

  generateComprehensiveReport(professor, assessments, dataCollection, criteria, period) {
    // Calculate overall statistics
    const overallScore = assessments.reduce((sum, a) => sum + a.overallScore, 0) / assessments.length

    // Calculate category scores
    const categoryScores = {}
    criteria.forEach((criterion) => {
      categoryScores[criterion.category] = []
    })

    assessments.forEach((assessment) => {
      Object.values(assessment.criteriaScores).forEach((score) => {
        const criterion = criteria.find((c) => c.name === score.criterionName)
        if (criterion && categoryScores[criterion.category]) {
          categoryScores[criterion.category].push(score.score)
        }
      })
    })

    const categoryAverages = {}
    Object.keys(categoryScores).forEach((category) => {
      const scores = categoryScores[category]
      categoryAverages[category] = scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0
    })

    // Identify strengths and weaknesses
    const strengths = []
    const weaknesses = []
    const improvements = []

    Object.entries(categoryAverages).forEach(([category, average]) => {
      if (average >= 4.0) {
        strengths.push(`${category}: Excellent performance (${average.toFixed(1)}/5.0)`)
      } else if (average < 3.0) {
        weaknesses.push(`${category}: Below expectations (${average.toFixed(1)}/5.0)`)
        improvements.push(`Focus on improving ${category.toLowerCase()} skills and activities`)
      }
    })

    // Analyze data collection trends
    const dataAnalysis = this.analyzePerformanceData(dataCollection)

    // Generate recommendations
    const recommendations = this.generateRecommendations(categoryAverages, dataAnalysis)

    return {
      professor: professor,
      period: period,
      overallScore: overallScore,
      categoryAverages: categoryAverages,
      strengths: strengths,
      weaknesses: weaknesses,
      improvements: improvements,
      dataAnalysis: dataAnalysis,
      recommendations: recommendations,
      assessmentCount: assessments.length,
      dataPointCount: dataCollection.length,
    }
  }

  analyzePerformanceData(dataCollection) {
    const analysis = {
      teaching: { count: 0, avgScore: 0 },
      research: { count: 0, avgScore: 0 },
      service: { count: 0, avgScore: 0 },
      development: { count: 0, avgScore: 0 },
    }

    dataCollection.forEach((data) => {
      const numericValue = Number.parseFloat(data.value) || 0
      switch (data.dataType) {
        case "Teaching Evaluation":
          analysis.teaching.count++
          analysis.teaching.avgScore += numericValue
          break
        case "Research Output":
          analysis.research.count++
          analysis.research.avgScore += numericValue
          break
        case "Service Activity":
          analysis.service.count++
          analysis.service.avgScore += numericValue
          break
        case "Professional Development":
          analysis.development.count++
          analysis.development.avgScore += numericValue
          break
      }
    })

    // Calculate averages
    Object.keys(analysis).forEach((key) => {
      if (analysis[key].count > 0) {
        analysis[key].avgScore = analysis[key].avgScore / analysis[key].count
      }
    })

    return analysis
  }

  generateRecommendations(categoryAverages, dataAnalysis) {
    const recommendations = []

    // Category-based recommendations
    Object.entries(categoryAverages).forEach(([category, average]) => {
      if (average < 3.5) {
        switch (category) {
          case "Teaching":
            recommendations.push(
              "Consider attending teaching workshops or seeking mentorship from experienced educators",
            )
            recommendations.push("Implement more interactive teaching methods and seek regular student feedback")
            break
          case "Research":
            recommendations.push("Increase research collaboration and consider applying for research grants")
            recommendations.push("Focus on publishing in high-impact journals and presenting at conferences")
            break
          case "Service":
            recommendations.push("Take on more committee responsibilities and engage in peer review activities")
            recommendations.push("Participate in professional organizations and community service")
            break
          case "Professional Development":
            recommendations.push("Attend more conferences and professional development workshops")
            recommendations.push("Pursue additional certifications or advanced training in your field")
            break
        }
      }
    })

    // Data-based recommendations
    if (dataAnalysis.teaching.count < 2) {
      recommendations.push("Increase documentation of teaching activities and student feedback")
    }
    if (dataAnalysis.research.count < 3) {
      recommendations.push("Focus on increasing research output and documentation")
    }

    return recommendations.length > 0 ? recommendations : ["Continue excellent performance across all areas"]
  }

  showReportModal(report, professorName) {
    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = `Performance Report - ${professorName}`
    modalBody.innerHTML = `
      <div class="report-content">
        <div class="report-header">
          <h4>Overall Performance: ${report.overallScore.toFixed(1)}/5.0</h4>
          <p><strong>Period:</strong> ${report.period === "all" ? "All Time" : report.period}</p>
          <p><strong>Assessments:</strong> ${report.assessmentCount} | <strong>Data Points:</strong> ${report.dataPointCount}</p>
        </div>
        
        <div class="report-section">
          <h4>Category Performance</h4>
          ${Object.entries(report.categoryAverages)
            .map(
              ([category, average]) => `
            <div class="category-score">
              <span>${category}:</span>
              <span class="score ${average >= 4 ? "excellent" : average >= 3 ? "good" : "needs-improvement"}">
                ${average.toFixed(1)}/5.0
              </span>
            </div>
          `,
            )
            .join("")}
        </div>

        ${
          report.strengths.length > 0
            ? `
          <div class="report-section">
            <h4>Strengths</h4>
            <ul>
              ${report.strengths.map((strength) => `<li>${strength}</li>`).join("")}
            </ul>
          </div>
        `
            : ""
        }

        ${
          report.weaknesses.length > 0
            ? `
          <div class="report-section">
            <h4>Areas for Improvement</h4>
            <ul>
              ${report.weaknesses.map((weakness) => `<li>${weakness}</li>`).join("")}
            </ul>
          </div>
        `
            : ""
        }

        <div class="report-section">
          <h4>Recommendations</h4>
          <ul>
            ${report.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
          </ul>
        </div>

        <div class="form-group">
          <button type="button" class="btn btn-primary" onclick="window.app.exportReport('${report.professor.id}')">Export PDF</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Close</button>
        </div>
      </div>
    `

    this.showModal()
  }

  generateSummaryReport() {
    const professors = pasDatabase.getProfessors()
    const assessments = pasDatabase.getAssessments()
    const criteria = pasDatabase.getAssessmentCriteria()

    if (assessments.length === 0) {
      alert("No assessment data available for summary report.")
      return
    }

    // Group by department
    const departmentData = {}
    professors.forEach((professor) => {
      if (!departmentData[professor.department]) {
        departmentData[professor.department] = {
          professors: [],
          assessments: [],
          totalScore: 0,
          count: 0,
        }
      }
      departmentData[professor.department].professors.push(professor)
    })

    assessments.forEach((assessment) => {
      const professor = professors.find((p) => p.id === assessment.professorId)
      if (professor && departmentData[professor.department]) {
        departmentData[professor.department].assessments.push(assessment)
        departmentData[professor.department].totalScore += assessment.overallScore
        departmentData[professor.department].count++
      }
    })

    // Calculate department averages
    Object.keys(departmentData).forEach((dept) => {
      const data = departmentData[dept]
      data.average = data.count > 0 ? data.totalScore / data.count : 0
    })

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Department Summary Report"
    modalBody.innerHTML = `
      <div class="summary-report">
        <div class="report-header">
          <h4>University-wide Performance Summary</h4>
          <p><strong>Total Professors:</strong> ${professors.length}</p>
          <p><strong>Total Assessments:</strong> ${assessments.length}</p>
        </div>

        <div class="department-summary">
          <h4>Department Performance</h4>
          ${Object.entries(departmentData)
            .map(
              ([dept, data]) => `
            <div class="department-item">
              <h5>${dept}</h5>
              <p><strong>Professors:</strong> ${data.professors.length}</p>
              <p><strong>Assessments:</strong> ${data.count}</p>
              <p><strong>Average Score:</strong> 
                <span class="score ${data.average >= 4 ? "excellent" : data.average >= 3 ? "good" : "needs-improvement"}">
                  ${data.average.toFixed(1)}/5.0
                </span>
              </p>
            </div>
          `,
            )
            .join("")}
        </div>

        <div class="form-group">
          <button type="button" class="btn btn-primary" onclick="window.app.exportSummaryReport()">Export Summary</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Close</button>
        </div>
      </div>
    `

    this.showModal()
  }

  generateTrendReport() {
    const assessments = pasDatabase.getAssessments()

    if (assessments.length < 2) {
      alert("Need at least 2 assessments for trend analysis.")
      return
    }

    // Group assessments by month
    const monthlyData = {}
    assessments.forEach((assessment) => {
      const date = new Date(assessment.createdAt)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          assessments: [],
          totalScore: 0,
          count: 0,
        }
      }
      monthlyData[monthKey].assessments.push(assessment)
      monthlyData[monthKey].totalScore += assessment.overallScore
      monthlyData[monthKey].count++
    })

    // Calculate monthly averages and trends
    const months = Object.keys(monthlyData).sort()
    const trends = months.map((month) => ({
      month: month,
      average: monthlyData[month].totalScore / monthlyData[month].count,
      count: monthlyData[month].count,
    }))

    const modalTitle = document.getElementById("modal-title")
    const modalBody = document.getElementById("modal-body")

    modalTitle.textContent = "Trend Analysis Report"
    modalBody.innerHTML = `
      <div class="trend-report">
        <div class="report-header">
          <h4>Assessment Trends Over Time</h4>
          <p><strong>Analysis Period:</strong> ${months[0]} to ${months[months.length - 1]}</p>
        </div>

        <div class="trend-data">
          <h4>Monthly Performance</h4>
          ${trends
            .map(
              (trend) => `
            <div class="trend-item">
              <span><strong>${trend.month}:</strong></span>
              <span>${trend.average.toFixed(1)}/5.0 (${trend.count} assessments)</span>
            </div>
          `,
            )
            .join("")}
        </div>

        <div class="trend-analysis">
          <h4>Trend Analysis</h4>
          <p>${this.analyzeTrends(trends)}</p>
        </div>

        <div class="form-group">
          <button type="button" class="btn btn-primary" onclick="window.app.exportTrendReport()">Export Trends</button>
          <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Close</button>
        </div>
      </div>
    `

    this.showModal()
  }

  analyzeTrends(trends) {
    if (trends.length < 2) return "Insufficient data for trend analysis."

    const firstScore = trends[0].average
    const lastScore = trends[trends.length - 1].average
    const difference = lastScore - firstScore

    let analysis = ""
    if (difference > 0.2) {
      analysis = `Performance has improved significantly over time, with an increase of ${difference.toFixed(1)} points from ${firstScore.toFixed(1)} to ${lastScore.toFixed(1)}.`
    } else if (difference < -0.2) {
      analysis = `Performance has declined over time, with a decrease of ${Math.abs(difference).toFixed(1)} points from ${firstScore.toFixed(1)} to ${lastScore.toFixed(1)}.`
    } else {
      analysis = `Performance has remained relatively stable over time, with scores ranging from ${firstScore.toFixed(1)} to ${lastScore.toFixed(1)}.`
    }

    // Add volatility analysis
    const scores = trends.map((t) => t.average)
    const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - avgScore, 2), 0) / scores.length
    const stdDev = Math.sqrt(variance)

    if (stdDev > 0.5) {
      analysis += " Performance shows high volatility, suggesting inconsistent assessment results."
    } else {
      analysis += " Performance shows good consistency across assessment periods."
    }

    return analysis
  }

  filterAssessmentsByPeriod(assessments, period) {
    const now = new Date()
    let cutoffDate

    switch (period) {
      case "month":
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
        break
      case "quarter":
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
        break
      case "year":
        cutoffDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
        break
      default:
        return assessments
    }

    return assessments.filter((assessment) => new Date(assessment.createdAt) >= cutoffDate)
  }

  filterDataByPeriod(dataCollection, period) {
    const now = new Date()
    let cutoffDate

    switch (period) {
      case "month":
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
        break
      case "quarter":
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
        break
      case "year":
        cutoffDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
        break
      default:
        return dataCollection
    }

    return dataCollection.filter((data) => new Date(data.collectedAt) >= cutoffDate)
  }

  displayGeneratedReports() {
    const reportsList = document.getElementById("reports-list")
    const reports = JSON.parse(localStorage.getItem("pas_reports") || "[]")

    if (reports.length === 0) {
      reportsList.innerHTML = '<p class="loading">No reports generated yet.</p>'
      return
    }

    reportsList.innerHTML = `
      <h3>Generated Reports</h3>
      ${reports
        .sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt))
        .map(
          (report) => `
        <div class="list-item report-item">
          <h4>${report.title}</h4>
          <p><strong>Type:</strong> ${report.type}</p>
          <p><strong>Generated:</strong> ${new Date(report.generatedAt).toLocaleDateString()}</p>
          <div class="list-item-actions">
            <button class="btn btn-secondary" onclick="window.app.viewReport('${report.id}')">View</button>
            <button class="btn btn-secondary" onclick="window.app.exportReport('${report.id}')">Export</button>
            <button class="btn btn-danger" onclick="window.app.deleteReport('${report.id}')">Delete</button>
          </div>
        </div>
      `,
        )
        .join("")}
    `
  }

  viewReport(reportId) {
    const reports = JSON.parse(localStorage.getItem("pas_reports") || "[]")
    const report = reports.find((r) => r.id === reportId)

    if (!report) return

    if (report.type === "Individual Performance") {
      this.showReportModal(report.data, report.data.professor.name)
    }
  }

  exportReport(reportId) {
    const reports = JSON.parse(localStorage.getItem("pas_reports") || "[]")
    const report = reports.find((r) => r.id === reportId)

    if (!report) return

    // Create downloadable content
    let content = `${report.title}\n`
    content += `Generated: ${new Date(report.generatedAt).toLocaleDateString()}\n\n`

    if (report.type === "Individual Performance") {
      const data = report.data
      content += `Professor: ${data.professor.name}\n`
      content += `Department: ${data.professor.department}\n`
      content += `Overall Score: ${data.overallScore.toFixed(1)}/5.0\n\n`

      content += `Category Performance:\n`
      Object.entries(data.categoryAverages).forEach(([category, average]) => {
        content += `- ${category}: ${average.toFixed(1)}/5.0\n`
      })

      if (data.strengths.length > 0) {
        content += `\nStrengths:\n`
        data.strengths.forEach((strength) => (content += `- ${strength}\n`))
      }

      if (data.weaknesses.length > 0) {
        content += `\nAreas for Improvement:\n`
        data.weaknesses.forEach((weakness) => (content += `- ${weakness}\n`))
      }

      content += `\nRecommendations:\n`
      data.recommendations.forEach((rec) => (content += `- ${rec}\n`))
    }

    // Download as text file
    const blob = new Blob([content], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${report.title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.txt`
    a.click()
    window.URL.revokeObjectURL(url)

    this.showNotification("Report exported successfully!")
  }

  deleteReport(reportId) {
    if (!confirm("Are you sure you want to delete this report?")) {
      return
    }

    const reports = JSON.parse(localStorage.getItem("pas_reports") || "[]")
    const updatedReports = reports.filter((r) => r.id !== reportId)
    localStorage.setItem("pas_reports", JSON.stringify(updatedReports))

    this.displayGeneratedReports()
    this.showNotification("Report deleted successfully!")
  }

  exportAllReports() {
    const reports = JSON.parse(localStorage.getItem("pas_reports") || "[]")

    if (reports.length === 0) {
      alert("No reports to export.")
      return
    }

    // Create comprehensive export
    let content = "PROFESSORIAL ASSESSMENT SYSTEM - ALL REPORTS\n"
    content += `Export Date: ${new Date().toLocaleDateString()}\n`
    content += `Total Reports: ${reports.length}\n\n`
    content += "=" * 50 + "\n\n"

    reports.forEach((report, index) => {
      content += `REPORT ${index + 1}: ${report.title}\n`
      content += `Type: ${report.type}\n`
      content += `Generated: ${new Date(report.generatedAt).toLocaleDateString()}\n\n`

      if (report.type === "Individual Performance") {
        const data = report.data
        content += `Professor: ${data.professor.name}\n`
        content += `Overall Score: ${data.overallScore.toFixed(1)}/5.0\n`
        content += `Assessments: ${data.assessmentCount}\n\n`
      }

      content += "-" * 30 + "\n\n"
    })

    // Download comprehensive report
    const blob = new Blob([content], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `PAS_All_Reports_${new Date().toISOString().split("T")[0]}.txt`
    a.click()
    window.URL.revokeObjectURL(url)

    this.showNotification("All reports exported successfully!")
  }

  // Modal Methods
  showModal() {
    document.getElementById("modal-overlay").classList.add("active")
  }

  closeModal() {
    document.getElementById("modal-overlay").classList.remove("active")
  }

  // Notification Methods
  showNotification(message, type = "success") {
    // Create notification element
    const notification = document.createElement("div")
    notification.className = `notification notification-${type}`
    notification.textContent = message

    // Add to page
    document.body.appendChild(notification)

    // Remove after 3 seconds
    setTimeout(() => {
      notification.remove()
    }, 3000)
  }
}

function showAddCriteriaModal() {
  window.app.showAddCriteriaModal()
}

function showAddProfessorModal() {
  window.app.showAddProfessorModal()
}

function showNewAssessmentModal() {
  // Show professor selection for new assessment
  const professors = pasDatabase.getProfessors()
  if (professors.length === 0) {
    alert("Please add professors before creating assessments.")
    return
  }

  const modalTitle = document.getElementById("modal-title")
  const modalBody = document.getElementById("modal-body")

  modalTitle.textContent = "Select Professor to Assess"
  modalBody.innerHTML = `
    <div class="professor-selection">
      ${professors
        .map(
          (professor) => `
        <div class="professor-card" onclick="window.app.startAssessment('${professor.id}')">
          <h4>${professor.name}</h4>
          <p>${professor.department} - ${professor.position}</p>
        </div>
      `,
        )
        .join("")}
    </div>
    <div class="form-group">
      <button type="button" class="btn btn-secondary" onclick="window.app.closeModal()">Cancel</button>
    </div>
  `

  window.app.showModal()
}

function closeModal() {
  window.app.closeModal()
}

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.app = new ProfessorialApp()
})
