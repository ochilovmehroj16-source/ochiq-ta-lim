// ============================================
// PREMIUM LOGIN PAGE SCRIPT
// Direct credentials check, 30-day remember me
// ============================================

// FIXED: Use relative path for Live Server compatibility
// Relative paths work correctly with HTTP protocol (not file://)
import { 
    login, 
    showError, 
    showSuccess, 
    isAuthenticated,
    getDashboardPath, 
    getRememberedLogin, 
    getCurrentRole
} from './shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    initLoginPage();
});

function initLoginPage() {
    // Check if already authenticated - redirect to appropriate dashboard
    if (isAuthenticated()) {
        const role = getCurrentRole();
        if (role) {
            window.location.href = getDashboardPath(role);
            return;
        }
    }
    
    // Load remembered login data
    loadRememberedLogin();
    
    initLoginForm();
    initPasswordToggle();
}

// ============================================
// REMEMBER ME FUNCTIONALITY
// ============================================

/**
 * Load remembered login data
 * FIXED: Fully working remember me functionality - loads email and checkbox state
 */
function loadRememberedLogin() {
    try {
        const remembered = getRememberedLogin();
        if (remembered && remembered.email) {
            const emailInput = document.getElementById('email');
            const rememberCheckbox = document.getElementById('rememberMe');
            
            // Auto-fill email if remembered
            if (emailInput) {
                emailInput.value = remembered.email;
            }
            
            // Auto-check remember me checkbox if data exists and not expired
            if (rememberCheckbox) {
                rememberCheckbox.checked = true;
            }
        }
    } catch (error) {
        console.error('Error loading remembered login:', error);
    }
}

// ============================================
// LOGIN FORM HANDLING
// ============================================

function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim(); // FIXED: Trim password to remove whitespace
        const remember = document.getElementById('rememberMe').checked;
        
        // Validation
        if (!email || !password) {
            showError('Iltimos, email va parolni kiriting', 3000);
            shakeForm();
            return;
        }
        
        // Show loading state
        loginSubmitBtn.classList.add('loading');
        loginSubmitBtn.disabled = true;
        
        try {
            // QAYTA KONFIGURATSIYA: Faqat CREDENTIALS ro'yxati orqali login tekshiruvi
            // Emaildan rolni aniqlash funksiyasi o'chirilgan - faqat ro'yxatdan qidirish
            // Har bir rolda aniq login-parol tekshiriladi:
            // - nomzod@system / 1111 → candidate
            // - maktab@system / 2222 → school
            // - kollej@system / 3333 → college
            // - preschool@system / 4444 → preschool
            // - hokimlik@system / 5555 → authority
            // - admin@system / 9999 → admin
            const result = await login(email, password, remember);
            
            if (result.success) {
                // Success message va redirect
                const successDuration = 2000;
                showSuccess('Muvaffaqiyatli kirildi! Yo\'naltirilmoqda...', successDuration);
                
                // QAYTA KONFIGURATSIYA: getDashboardPath(role) orqali to'g'ri dashboard ga redirect
                setTimeout(() => {
                    const dashboardPath = getDashboardPath(result.role);
                    window.location.href = dashboardPath;
                }, successDuration);
            } else {
                // Xato xabari
                showError(result.message || 'Email yoki parol noto\'g\'ri', 3000);
                shakeForm();
                loginSubmitBtn.classList.remove('loading');
                loginSubmitBtn.disabled = false;
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('Tizim xatosi. Iltimos, qayta urinib ko\'ring.', 3000);
            loginSubmitBtn.classList.remove('loading');
            loginSubmitBtn.disabled = false;
        }
    });
}

// ============================================
// PASSWORD TOGGLE
// ============================================

/**
 * Initialize password toggle functionality
 * FIXED: Fully working password show/hide toggle with proper icon switching
 */
function initPasswordToggle() {
    const passwordToggle = document.getElementById('passwordToggle');
    const passwordInput = document.getElementById('password');
    
    if (!passwordToggle || !passwordInput) {
        console.warn('Password toggle elements not found');
        return;
    }
    
    // Set initial state - password is hidden by default
    passwordInput.type = 'password';
    passwordToggle.classList.remove('active');
    
    passwordToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const isPassword = passwordInput.type === 'password';
        
        // Toggle input type
        passwordInput.type = isPassword ? 'text' : 'password';
        
        // Toggle CSS class for icon visibility
        if (isPassword) {
            // Show password - add active class (shows eye-off-icon, hides eye-icon)
            passwordToggle.classList.add('active');
            passwordToggle.setAttribute('aria-label', 'Hide password');
        } else {
            // Hide password - remove active class (shows eye-icon, hides eye-off-icon)
            passwordToggle.classList.remove('active');
            passwordToggle.setAttribute('aria-label', 'Show password');
        }
    });
}

// ============================================
// SHAKE ANIMATION (ERROR)
// ============================================

function shakeForm() {
    const loginCard = document.querySelector('.login-card');
    if (loginCard) {
        loginCard.style.animation = 'shake 0.5s ease';
        setTimeout(() => {
            loginCard.style.animation = '';
        }, 500);
    }
}
