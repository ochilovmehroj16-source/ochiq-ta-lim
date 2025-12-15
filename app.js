// ============================================
// OCHIQ TA'LIM - MAIN APPLICATION SCRIPT
// Authentication & Routing System
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// ============================================
// INITIALIZATION
// ============================================

function initializeApp() {
    // Only initialize landing page - login page is handled by login-app.js
    // Check if we're on login page - if so, don't run this script
    if (document.body.classList.contains('login-page')) {
        return; // Login page is handled by login-app.js
    }
    
    initLandingPage();
}

// ============================================
// LANDING PAGE FUNCTIONALITY
// ============================================

function initLandingPage() {
    initModal();
    initRoleCards();
    initStatistics();
    initSmoothScroll();
    initHeroButtons();
    initLoginButton();
}

// ============================================
// LOGIN BUTTON (from index.html)
// ============================================

function initLoginButton() {
    const loginBtn = document.getElementById('openLoginBtn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            // Redirect to login page
            window.location.href = 'login.html';
        });
    }
}

// ============================================
// MODAL FUNCTIONALITY (for index.html)
// ============================================

function initModal() {
    const openBtn = document.getElementById('openLoginBtn');
    const closeBtn = document.getElementById('closeLoginBtn');
    const modal = document.getElementById('loginModal');
    const loginForm = document.getElementById('loginForm');

    // Open modal
    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close modal
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Close on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // Handle form submission (if modal form exists)
    if (loginForm && modal) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Redirect to login page instead
            window.location.href = 'login.html';
        });
    }
}

function closeModal() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ============================================
// ROLE CARDS INTERACTION
// ============================================

function initRoleCards() {
    const roleCards = document.querySelectorAll('.role-card');
    
    roleCards.forEach(card => {
        card.addEventListener('click', () => {
            // Add click animation
            card.style.transform = 'scale(0.95)';
            setTimeout(() => {
                card.style.transform = '';
            }, 150);
            
            // Redirect to login page
            window.location.href = 'login.html';
        });

        // Add keyboard support
        card.setAttribute('tabindex', '0');
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
}

// ============================================
// ANIMATED STATISTICS
// ============================================

function initStatistics() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    if (statNumbers.length === 0) return;
    
    // Create Intersection Observer for scroll animation
    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                animateNumber(entry.target);
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);

    statNumbers.forEach(stat => {
        observer.observe(stat);
    });
}

function animateNumber(element) {
    const target = parseInt(element.dataset.target);
    if (isNaN(target)) return;
    
    const duration = 2000; // 2 seconds
    const steps = 60;
    const increment = target / steps;
    const stepDuration = duration / steps;
    
    let current = 0;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = formatNumber(target);
            clearInterval(timer);
        } else {
            element.textContent = formatNumber(Math.floor(current));
        }
    }, stepDuration);
}

function formatNumber(num) {
    if (num >= 1000) {
        return num.toLocaleString('uz-UZ');
    }
    return num.toString();
}

// ============================================
// SMOOTH SCROLL
// ============================================

function initSmoothScroll() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================
// HERO BUTTONS
// ============================================

function initHeroButtons() {
    const startBtn = document.getElementById('startBtn');
    const learnMoreBtn = document.getElementById('learnMoreBtn');

    if (startBtn) {
        // START button redirects to login.html (handled by href)
        // No additional action needed
    }

    if (learnMoreBtn) {
        learnMoreBtn.addEventListener('click', () => {
            const statsSection = document.querySelector('.statistics-section');
            if (statsSection) {
                statsSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }
}

// ============================================
// EXPORTS (removed - functions don't exist, login handled by login-app.js)
// ============================================

// FIXED: Removed undefined exports
// All authentication is handled by shared/auth.js via login-app.js
// This file only handles landing page functionality
