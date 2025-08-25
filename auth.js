// Authentication functionality
function handleLogin(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const email = formData.get("email")
  const password = formData.get("password")

  // Demo credentials
  const validCredentials = [
    { email: "admin@university.edu", password: "admin123", role: "admin", name: "Admin User" },
    { email: "evaluator@university.edu", password: "eval123", role: "evaluator", name: "Evaluator User" },
    { email: "dept_head@university.edu", password: "dept123", role: "dept_head", name: "Department Head" },
  ]

  const user = validCredentials.find((cred) => cred.email === email && cred.password === password)

  if (user) {
    // Store user session
    localStorage.setItem("currentUser", JSON.stringify(user))
    showNotification("Login successful! Redirecting...", "success")

    setTimeout(() => {
      window.location.href = "dashboard.html"
    }, 1500)
  } else {
    showNotification("Invalid email or password", "error")
  }
}

function handleSignup(event) {
  event.preventDefault()

  const formData = new FormData(event.target)
  const password = formData.get("password")
  const confirmPassword = formData.get("confirmPassword")

  if (password !== confirmPassword) {
    showNotification("Passwords do not match", "error")
    return
  }

  const userData = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    role: formData.get("role"),
    department: formData.get("department"),
    name: `${formData.get("firstName")} ${formData.get("lastName")}`,
  }

  // Store user data
  const users = JSON.parse(localStorage.getItem("users") || "[]")

  // Check if user already exists
  if (users.find((user) => user.email === userData.email)) {
    showNotification("User with this email already exists", "error")
    return
  }

  users.push(userData)
  localStorage.setItem("users", JSON.stringify(users))
  localStorage.setItem("currentUser", JSON.stringify(userData))

  showNotification("Account created successfully! Redirecting...", "success")

  setTimeout(() => {
    window.location.href = "dashboard.html"
  }, 1500)
}

function togglePassword() {
  const passwordInput = document.getElementById("password")
  const toggleButton = document.querySelector(".password-toggle i")

  if (passwordInput.type === "password") {
    passwordInput.type = "text"
    toggleButton.className = "fas fa-eye-slash"
  } else {
    passwordInput.type = "password"
    toggleButton.className = "fas fa-eye"
  }
}

function logout() {
  localStorage.removeItem("currentUser")
  showNotification("Logged out successfully", "success")
  setTimeout(() => {
    window.location.href = "index.html"
  }, 1000)
}

function showNotification(message, type = "success") {
  const notification = document.createElement("div")
  notification.className = `notification ${type}`
  notification.textContent = message

  document.body.appendChild(notification)

  setTimeout(() => {
    notification.remove()
  }, 3000)
}

// Check authentication on protected pages
function checkAuth() {
  const currentUser = localStorage.getItem("currentUser")
  if (
    !currentUser &&
    !window.location.pathname.includes("index.html") &&
    !window.location.pathname.includes("login.html") &&
    !window.location.pathname.includes("signup.html")
  ) {
    window.location.href = "login.html"
  }
}

// Initialize auth check
document.addEventListener("DOMContentLoaded", checkAuth)