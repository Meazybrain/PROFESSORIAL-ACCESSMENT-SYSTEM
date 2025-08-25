// Animation utilities
document.addEventListener("DOMContentLoaded", () => {
  initializeAnimations()
})

function initializeAnimations() {
  // Fade in animation for elements
  const fadeElements = document.querySelectorAll(".hero-content, .process-cards, .auth-card")

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fade-in")
        }
      })
    },
    {
      threshold: 0.1,
    },
  )

  fadeElements.forEach((element) => {
    observer.observe(element)
  })

  // Stagger animation for cards
  const cards = document.querySelectorAll(".process-card, .action-card, .stat-card")
  cards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.1}s`
    card.classList.add("slide-up")
  })

  // Smooth scroll for navigation links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    })
  })

  // Add hover effects to interactive elements
  addHoverEffects()
}

function addHoverEffects() {
  const interactiveElements = document.querySelectorAll(".btn-primary, .btn-secondary, .process-card, .action-card")

  interactiveElements.forEach((element) => {
    element.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-2px)"
    })

    element.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)"
    })
  })
}

function toggleTheme() {
  document.body.classList.toggle("light-theme")
  const themeIcon = document.querySelector(".theme-toggle i")

  if (document.body.classList.contains("light-theme")) {
    themeIcon.className = "fas fa-sun"
    localStorage.setItem("theme", "light")
  } else {
    themeIcon.className = "fas fa-moon"
    localStorage.setItem("theme", "dark")
  }
}

// Load saved theme
document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme")
  if (savedTheme === "light") {
    document.body.classList.add("light-theme")
    const themeIcon = document.querySelector(".theme-toggle i")
    if (themeIcon) {
      themeIcon.className = "fas fa-sun"
    }
  }
})

// Page transition effects
function navigateWithTransition(url) {
  document.body.style.opacity = "0"
  setTimeout(() => {
    window.location.href = url
  }, 300)
}

// Form validation animations
function animateFormError(element) {
  element.style.animation = "shake 0.5s ease-in-out"
  setTimeout(() => {
    element.style.animation = ""
  }, 500)
}

// Add shake animation to CSS
const shakeKeyframes = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
}
`

const style = document.createElement("style")
style.textContent = shakeKeyframes
document.head.appendChild(style)
