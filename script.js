// Navigation functionality
const navbar = document.getElementById("navbar");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");
const heroMascot = document.getElementsByClassName("hero-mascot");
const _logo = document.getElementById("logo");

// Floating navbar on scroll
let lastScroll = 0;
window.addEventListener("scroll", () => {
  const currentScroll = window.pageYOffset;
  if (currentScroll > 100) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  lastScroll = currentScroll;
});

// Mobile menu toggle
navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("active");
  navToggle.classList.toggle("active", isOpen);
  navbar.classList.toggle("active", isOpen);
  document.body.classList.toggle("nav-open", isOpen);
});

// Close mobile menu when clicking on a link
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    navToggle.classList.remove("active");
    navbar.classList.remove("active");
    document.body.classList.remove("nav-open");
  });
});

// Smooth scroll for navigation links
navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const targetId = link.getAttribute("href");
    const targetSection = document.querySelector(targetId);

    if (targetSection) {
      const navHeight = navbar.offsetHeight;
      const targetPosition = targetSection.offsetTop - navHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });
    }
  });
});

// // Intersection Observer for scroll animations
// const observerOptions = {
//   root: null, // Defaults to the browser viewport
//   rootMargin: "0px", // No extra margin
//   threshold: 0.1, // Trigger when 10% of the element is visible
// };

// const observer = new IntersectionObserver((entries) => {
//   entries.forEach((entry) => {
//     if (entry.isIntersecting) {
//       entry.target.classList.add("visible");
//     }
//   });
// }, observerOptions);

//carousals

const cards = document.querySelectorAll(".card");
const dots = document.querySelectorAll(".dot");
const leftArrow = document.querySelector(".nav-arrow.left");
const rightArrow = document.querySelector(".nav-arrow.right");
let currentIndex = 0;
let isAnimating = false;

function updateCarousel(newIndex) {
  if (isAnimating) return;
  isAnimating = true;

  currentIndex = (newIndex + cards.length) % cards.length;

  cards.forEach((card, i) => {
    const offset = (i - currentIndex + cards.length) % cards.length;

    card.classList.remove(
      "center",
      "left-1",
      "left-2",
      "right-1",
      "right-2",
      "hidden",
    );

    if (offset === 0) {
      card.classList.add("center");
    } else if (offset === 1) {
      card.classList.add("right-1");
    } else if (offset === 2) {
      card.classList.add("right-2");
    } else if (offset === cards.length - 1) {
      card.classList.add("left-1");
    } else if (offset === cards.length - 2) {
      card.classList.add("left-2");
    } else {
      card.classList.add("hidden");
    }
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === currentIndex);
  });

  setTimeout(() => {
    isAnimating = false;
  }, 800);
}

leftArrow.addEventListener("click", () => {
  updateCarousel(currentIndex - 1);
});

rightArrow.addEventListener("click", () => {
  updateCarousel(currentIndex + 1);
});

dots.forEach((dot, i) => {
  dot.addEventListener("click", () => {
    updateCarousel(i);
  });
});

cards.forEach((card, i) => {
  card.addEventListener("click", () => {
    updateCarousel(i);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    updateCarousel(currentIndex - 1);
  } else if (e.key === "ArrowRight") {
    updateCarousel(currentIndex + 1);
  }
});

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener("touchend", (e) => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  const swipeThreshold = 50;
  const diff = touchStartX - touchEndX;

  if (Math.abs(diff) > swipeThreshold) {
    if (diff > 0) {
      updateCarousel(currentIndex + 1);
    } else {
      updateCarousel(currentIndex - 1);
    }
  }
}

updateCarousel(0);

// Modal functionality
const modalOverlay = document.getElementById("modalOverlay");
const modalClose = document.getElementById("modalClose");
const modalForm = document.getElementById("modalForm");
const modalContainer = document.querySelector(".modal-container");
const modalContent = document.querySelector(".modal-content");

// Local storage key for leads captured from the modal (partial + submitted)
const LOCAL_LEADS_KEY = "humanoidLocalLeads";

function getLocalLeads() {
  try {
    const raw = localStorage.getItem(LOCAL_LEADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("Failed to parse local leads", e);
    return [];
  }
}

function saveLocalLeads(leads) {
  try {
    localStorage.setItem(LOCAL_LEADS_KEY, JSON.stringify(leads));
  } catch (e) {
    console.error("Failed to save local leads", e);
  }
}

// Capture data from modal if any field is filled
function captureModalLead(status) {
  // Inputs are defined later but exist by the time this runs
  const name = (nameInput?.value || "").trim();
  const email = (emailInput?.value || "").trim();
  const mobile = (mobileInput?.value || "").trim();
  const countryCode = countryCodeSelect?.value || "+1";

  // Only log if user has entered a complete email or a complete mobile number
  const hasValidEmail = email && validateEmail(email);
  const hasValidMobile = mobile && validateMobile(mobile);

  if (!hasValidEmail && !hasValidMobile) {
    return;
  }

  const fullPhone = mobile ? countryCode + mobile : "";

  const leads = getLocalLeads();
  leads.push({
    id: Date.now() + "-" + Math.random().toString(16).slice(2),
    name,
    email,
    phoneNumber: fullPhone || null,
    countryCode,
    mobile,
    status, // "submitted" | "dismissed"
    source: "landing-modal",
    createdAt: new Date().toISOString(),
  });

  saveLocalLeads(leads);
}

// Check if all form fields are valid
function isFormValid() {
  const nameInputEl = document.getElementById("userName");
  const emailInputEl = document.getElementById("userEmail");
  const mobileInputEl = document.getElementById("userMobile");

  if (!nameInputEl || !emailInputEl || !mobileInputEl) {
    return false;
  }

  const name = nameInputEl.value.trim();
  const email = emailInputEl.value.trim();
  const mobile = mobileInputEl.value.trim();

  return (
    validateName(name) &&
    email &&
    validateEmail(email) &&
    mobile &&
    validateMobile(mobile)
  );
}

// Update submit button state based on form validation
function updateSubmitButtonState() {
  const submitBtn = modalForm?.querySelector(".modal-submit-btn");
  if (!submitBtn) return;

  if (isFormValid()) {
    submitBtn.disabled = false;
    submitBtn.style.opacity = "1";
    submitBtn.style.cursor = "pointer";
    submitBtn.style.backgroundColor = "#4f39f6";
  } else {
    submitBtn.disabled = true;
    submitBtn.style.opacity = "0.6";
    submitBtn.style.cursor = "not-allowed";
    submitBtn.style.backgroundColor = "#828282";
  }
}

// Open modal
function openModal() {
  modalOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
  // Reset form
  modalForm.dataset.submitted = "false";
  modalForm.reset();
  // Reset country code to default (US +1)
  countryCodeSelect.value = "+1";
  modalContent.classList.remove("success");
  document.querySelectorAll(".error-message").forEach((error) => {
    error.textContent = "";
  });
  document.querySelectorAll(".form-group input").forEach((input) => {
    input.style.borderColor = "";
  });
  countryCodeSelect.style.borderColor = "";
  // Disable submit button initially
  updateSubmitButtonState();
}

// Close modal
function closeModal() {
  // If the form was successfully submitted in this session, we already logged it
  if (modalForm.dataset.submitted !== "true") {
    // Log partial data if any field was filled
    captureModalLead("dismissed");
  }

  modalOverlay.classList.remove("active");
  document.body.style.overflow = "";
  // Reset form state
  const submitBtn = modalForm.querySelector(".modal-submit-btn");
  submitBtn.classList.remove("loading");
  submitBtn.disabled = false;
}

//hero mascot animation when hover on image

// heroMascot.addEventListener("mouseover", (e) => {
//   document.getElementById("hero-peekaboo").classList.toggle("float-peekaboo");
// });
// heroMascot.addEventListener("mouseleave", (e) => {
//   document.getElementById("hero-peekaboo").classList.toggle("float-peekaboo");
// });

// CTA button click handlers
const ctaButtons = document.querySelectorAll(".cta-button");
ctaButtons.forEach((button) => {
  button.addEventListener("click", (e) => {
    e.preventDefault();
    openModal();
  });
});

const ContactLink = document.querySelectorAll(".mobile-contact");
ContactLink.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    openModal();
  });
});

// Close modal on overlay click
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) {
    closeModal();
  }
});

// Close modal on close button click
modalClose.addEventListener("click", closeModal);

// Close modal on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOverlay.classList.contains("active")) {
    closeModal();
  }
});

// Form validation
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validateName(name) {
  return name.trim().length >= 2;
}

function validateMobile(mobile) {
  // Since country code is separate, validate only the mobile number digits
  const digitsOnly = mobile.replace(/\D/g, "");
  // Check if it has 10 digits (varies by country, but this is a reasonable range)
  return digitsOnly.length == 10;
}

// Form submission
modalForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = modalForm.querySelector(".modal-submit-btn");

  // Reset errors
  nameError.textContent = "";
  emailError.textContent = "";
  mobileError.textContent = "";
  nameInput.style.borderColor = "";
  emailInput.style.borderColor = "";
  mobileInput.style.borderColor = "";
  countryCodeSelect.style.borderColor = "";

  // Get values
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const mobile = mobileInput.value.trim();
  const countryCode = countryCodeSelect.value;

  // Validate
  let isValid = true;

  if (!validateName(name)) {
    nameError.textContent = "Name must be at least 2 characters";
    nameInput.style.borderColor = "#e53e3e";
    isValid = false;
  }

  if (!email) {
    emailError.textContent = "Email is required";
    emailInput.style.borderColor = "#e53e3e";
    isValid = false;
  } else if (!validateEmail(email)) {
    emailError.textContent = "Please enter a valid email address";
    emailInput.style.borderColor = "#e53e3e";
    isValid = false;
  }

  if (!mobile) {
    mobileError.textContent = "Mobile number is required";
    mobileInput.style.borderColor = "#e53e3e";
    isValid = false;
  } else if (!validateMobile(mobile)) {
    mobileError.textContent = "Please enter a valid phone number (10 digits)";
    mobileInput.style.borderColor = "#e53e3e";
    isValid = false;
  }

  if (!isValid) {
    return;
  }

  // Show loading state
  submitBtn.classList.add("loading");
  submitBtn.disabled = true;

  // Prepare the payload matching the DTO structure
  const payload = {
    name: name,
    email: email,
    phoneNumber: countryCode + mobile, // Combine country code with mobile number
    // query is optional, so we can omit it or set it to empty string
  };

  // Make API call to backend
  try {
    const response = await fetch(
      "https://api.humanoid.marketing/api/user-leads",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      // Handle error response
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.message ||
        errorData.error ||
        errorData.details ||
        `Server error: ${response.status}`;
      throw new Error(errorMessage);
    }

    // Mark as submitted and capture this lead locally as a completed submission
    modalForm.dataset.submitted = "true";
    captureModalLead("submitted");

    // Show success message
    modalContent.classList.add("success");

    // Reset form after 3 seconds and close modal
    setTimeout(() => {
      closeModal();
      setTimeout(() => {
        modalContent.classList.remove("success");
      }, 300);
    }, 3000);
  } catch (error) {
    // Handle error - check if it's an email duplicate error
    const errorMessage =
      error.message || "Something went wrong. Please try again.";
    const isEmailError =
      errorMessage.toLowerCase().includes("email") ||
      errorMessage.toLowerCase().includes("already exists") ||
      errorMessage.toLowerCase().includes("duplicate") ||
      errorMessage.toLowerCase().includes("lead");

    if (isEmailError) {
      // Show simplified error message on email field only
      emailError.textContent = "Email already exists";
      emailInput.style.borderColor = "#e53e3e";
    } else {
      // Show generic error on email field
      emailError.textContent = errorMessage;
      emailInput.style.borderColor = "#e53e3e";
    }

    submitBtn.classList.remove("loading");
    updateSubmitButtonState(); // Re-enable button if form is still valid
  }
});

// Real-time validation
const nameInput = document.getElementById("userName");
const emailInput = document.getElementById("userEmail");
const mobileInput = document.getElementById("userMobile");
const countryCodeSelect = document.getElementById("countryCode");
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const mobileError = document.getElementById("mobileError");

// Add event listeners for real-time form validation and button state
[nameInput, emailInput, mobileInput, countryCodeSelect].forEach((input) => {
  if (input) {
    input.addEventListener("input", () => {
      updateSubmitButtonState();
      // Clear error messages when user starts typing
      if (input === emailInput) {
        emailError.textContent = "";
        emailInput.style.borderColor = "";
      }
    });
    input.addEventListener("blur", () => {
      updateSubmitButtonState();
    });
  }
});

nameInput.addEventListener("blur", () => {
  const name = nameInput.value.trim();
  if (name && !validateName(name)) {
    nameError.textContent = "Name must be at least 2 characters";
    nameInput.style.borderColor = "#e53e3e";
  } else if (name) {
    nameError.textContent = "";
    nameInput.style.borderColor = "";
  }
  updateSubmitButtonState();
});

emailInput.addEventListener("blur", () => {
  const email = emailInput.value.trim();
  if (email && !validateEmail(email)) {
    emailError.textContent = "Please enter a valid email address";
    emailInput.style.borderColor = "#e53e3e";
  } else if (email) {
    emailError.textContent = "";
    emailInput.style.borderColor = "";
  }
  updateSubmitButtonState();
});

mobileInput.addEventListener("blur", () => {
  const mobile = mobileInput.value.trim();
  if (mobile && !validateMobile(mobile)) {
    mobileError.textContent = "Please enter a valid phone number (10 digits)";
    mobileInput.style.borderColor = "#e53e3e";
  } else if (mobile) {
    mobileError.textContent = "";
    mobileInput.style.borderColor = "";
  }
  updateSubmitButtonState();
});

// Format mobile number as user types (only digits since country code is separate)
mobileInput.addEventListener("input", (e) => {
  // Allow only digits
  e.target.value = e.target.value.replace(/\D/g, "");
  updateSubmitButtonState();
});

// Get full phone number with country code
function getFullPhoneNumber() {
  const countryCode = countryCodeSelect.value;
  const mobileNumber = mobileInput.value.trim();
  return countryCode + mobileNumber;
}

// Add parallax effect to hero section
window.addEventListener("scroll", () => {
  const scrolled = window.pageYOffset;
  const hero = document.querySelector(".hero");
  const just1 = document.querySelector(".just-one");
  if (hero) {
    hero.style.transform = `translateY(${scrolled * 0.32}px)`;
    // heroC.style.transform = `translateY(${-scrolled * 0.35}px)`;
    // hero.style.opacity = Math.max(2 - scrolled / 300, 0);
    // heroC.style.opacity = Math.max(2 - scrolled / 250, 0);
    // hero.style.scale = Math.max(1 - scrolled / 2000, 0.7);
    // hero.style.filter = `blur(${Math.min(scrolled / 100, 5)}px)`;
    // heroC.style.filter = `blur(${Math.min(scrolled / 100, 24)}px)`;
  }
  if (just1) {
    // just1.style.transform = `translateY(${scrolled * 0.15}px)`;
  }
});

// Add active state to navigation links based on scroll position
function updateActiveNavLink() {
  const sections = document.querySelectorAll("section[id]");
  const scrollY = window.pageYOffset;

  sections.forEach((section) => {
    const sectionHeight = section.offsetHeight;
    const sectionTop = section.offsetTop - 100;
    const sectionId = section.getAttribute("id");

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      _logo.classList.remove("dark");
      navbar.classList.remove("dark");
      if (sectionId === "it-does") {
        _logo.classList.add("dark");
        navbar.classList.add("dark");
      }
      navLinks.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${sectionId}`) {
          link.classList.add("active");
        }
      });
    }
  });
}

window.addEventListener("scroll", updateActiveNavLink);

// Update KPI counter from API
async function updateKPICounter() {
  const kpiTicker = document.getElementById("hero-kpi-ticker");
  if (!kpiTicker) return;

  try {
    const response = await fetch(
      "https://api.humanoid.marketing/api/user-leads/count",
    );

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // Extract count from nested structure: { success: true, data: { count: number } }
    const count = data?.data?.count || data?.count || 0;
    kpiTicker.textContent = (count + 1374).toString();
  } catch (error) {
    // Silently fail and keep default 1374 value
    console.error("Failed to update KPI counter:", error);
  }
}

// Trigger KPI update after page load
window.addEventListener("load", () => {
  updateKPICounter();
});

const container = document.getElementById("fireflies");
const FIREFLY_COUNT = 40;

for (let i = 0; i < FIREFLY_COUNT; i++) {
  const firefly = document.createElement("div");
  firefly.className = "firefly";

  const size = Math.random() * 3 + 1;
  firefly.style.width = `${size}px`;
  firefly.style.height = `${size}px`;

  firefly.style.left = `${Math.random() * 100}vw`;
  firefly.style.top = `${Math.random() * 100}vh`;

  firefly.style.animationDuration = `
    ${Math.random() * 20 + 10}s,
    ${Math.random() * 3 + 2}s
  `;

  firefly.style.setProperty("--x", `${Math.random() * 200 - 100}px`);
  firefly.style.setProperty("--y", `${Math.random() * 200 - 100}px`);

  container.appendChild(firefly);
}
