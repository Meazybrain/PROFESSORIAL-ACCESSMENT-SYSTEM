// Dashboard functionality
document.addEventListener("DOMContentLoaded", () => {
  // Check authentication
  const auth = window.auth // Declare the auth variable
  if (!auth.isAuthenticated()) {
    window.location.href = "login.html"
    return
  }

  // Display user info
  const userInfo = document.getElementById("userInfo")
  if (userInfo) {
    const user = auth.getCurrentUser()
    userInfo.textContent = `Welcome, ${user.name}`
  }

  // Load dashboard statistics
  const db = window.db // Declare the db variable
  loadDashboardStats()
})

function loadDashboardStats() {
  const professors = db.getProfessors()
  const criteria = db.getCriteria()
  const assessments = db.getAssessments()
  const performanceData = db.getPerformanceData()

  // Update stat cards
  document.getElementById("totalProfessors").textContent = professors.length
  document.getElementById("totalCriteria").textContent = criteria.length
  document.getElementById("totalAssessments").textContent = assessments.length
  document.getElementById("totalDataPoints").textContent = performanceData.length
}
