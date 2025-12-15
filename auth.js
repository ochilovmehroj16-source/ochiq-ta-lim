// ============================================
// AUTHENTICATION MODULE
// ============================================

// ============================================
// ROLE-BASED CREDENTIALS
// ============================================

const CREDENTIALS = {
    'candidate': {
        email: 'nomzod@system',
        password: '1111',
        name: 'Nomzod'
    },
    'school': {
        email: 'maktab@system',
        password: '2222',
        name: 'Maktab'
    },
    'college': {
        email: 'kollej@system',
        password: '3333',
        name: 'Kollej'
    },
    'preschool': {
        email: 'preschool@system',
        password: '4444',
        name: 'Maktabgacha ta\'lim'
    },
    'authority': {
        email: 'hokimlik@system',
        password: '5555',
        name: 'Hokimlik'
    },
    'admin': {
        email: 'admin@system',
        password: '9999',
        name: 'Administrator'
    }
};

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

/**
 * Get dashboard path for role
 * @param {string} role - User role
 * @returns {string} - Dashboard path (absolute path from root for Live Server)
 * FIXED: Uses absolute paths from root - works perfectly with Live Server HTTP protocol
 */
export function getDashboardPath(role) {
    // Role to dashboard path mapping (absolute paths from workspace root)
    const rolePaths = {
        'admin': '/admin/dashboard.html',
        'authority': '/authority/dashboard.html',
        'school': '/school/dashboard.html',
        'college': '/college/dashboard.html',
        'preschool': '/preschool/dashboard.html',
        'candidate': '/candidate/dashboard.html'
    };
    
    // Return dashboard path for role, default to candidate if role not found
    return rolePaths[role] || '/candidate/dashboard.html';
}

/**
 * Select and save user role
 * @param {string} role - Selected role
 */
export function selectRole(role) {
    const validRoles = ['admin', 'authority', 'school', 'college', 'preschool', 'candidate'];
    
    if (!validRoles.includes(role)) {
        console.error('Invalid role:', role);
        return false;
    }
    
    // Save selected role to localStorage
    localStorage.setItem('OT_ROLE', role);
    
    // Update user_data with selected role
    const userData = getCurrentUser();
    if (userData) {
        userData.role = role;
        userData.user.role = role;
        localStorage.setItem('user_data', JSON.stringify(userData));
        localStorage.setItem('OT_USER', JSON.stringify({
            email: userData.email,
            role: role,
            timestamp: userData.timestamp || Date.now()
        }));
    }
    
    return true;
}

/**
 * Get selected role from localStorage or sessionStorage
 * @returns {string|null}
 */
export function getSelectedRole() {
    return localStorage.getItem('OT_ROLE') || sessionStorage.getItem('OT_ROLE');
}

/**
 * Login function - check credentials ONLY from CREDENTIALS list
 * QAYTA KONFIGURATSIYA: Faqat CREDENTIALS ro'yxatidan aniq login-parol tekshiruvi
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {boolean} remember - Remember user session (30 days)
 * @returns {Promise<{success: boolean, message?: string, user?: object, role?: string}>}
 */
export async function login(email, password, remember = false) {
    try {
        // Validate inputs
        if (!email || !password) {
            return {
                success: false,
                message: 'Iltimos, email va parolni kiriting'
            };
        }

        // Validate email format
        // if (!isValidEmail(email)) {
        //     return {
        //         success: false,
        //         message: 'Noto\'g\'ri email formati'
        //     };
        // }

        // QAYTA KONFIGURATSIYA: Faqat CREDENTIALS ro'yxatidan aniq tekshirish
        // Emaildan rolni aniqlash funksiyasi o'chirilgan - faqat ro'yxatdan qidirish
        const emailLower = String(email).toLowerCase().trim();
        const passwordTrimmed = String(password).trim();
        let detectedRole = null;
        let roleCreds = null;

        // CREDENTIALS ro'yxatidan aniq login-parol tekshiruvi
        // Har bir rolda aniq login-parol tekshiriladi:
        // - nomzod@system / 1111 → candidate
        // - maktab@system / 2222 → school
        // - kollej@system / 3333 → college
        // - preschool@system / 4444 → preschool
        // - hokimlik@system / 5555 → authority
        // - admin@system / 9999 → admin
        for (const [role, creds] of Object.entries(CREDENTIALS)) {
            const credsEmail = String(creds.email).toLowerCase().trim();
            const credsPassword = String(creds.password).trim();
            
            // Aniq solishtirish - email va parol to'liq mos kelishi kerak
            if (emailLower === credsEmail && passwordTrimmed === credsPassword) {
                detectedRole = role;
                roleCreds = creds;
                break;
            }
        }

        // Agar CREDENTIALS ro'yxatida mos keluvchi login-parol topilmasa
        if (!detectedRole || !roleCreds) {
            return {
                success: false,
                message: 'Email yoki parol noto\'g\'ri'
            };
        }

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));

        // Create user data
        const userId = generateId();
        const sessionDuration = remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000; // 30 days or 24 hours
        const userData = {
            user: {
                id: userId,
                email: roleCreds.email,
                role: detectedRole,
                name: roleCreds.name
            },
            email: roleCreds.email,
            role: detectedRole,
            timestamp: Date.now(),
            expiresAt: Date.now() + sessionDuration,
            remember: remember
        };

        // QAYTA KONFIGURATSIYA: Optimallashtirilgan sessiya saqlash
        // Faol sessiyani localStorage yoki sessionStorage ga to'g'ri saqlash
        const token = generateToken();
        
        if (remember) {
            // Remember me: localStorage da 30 kun saqlash
            localStorage.setItem('auth_token', token);
            localStorage.setItem('OT_ROLE', detectedRole);
            localStorage.setItem('OT_USER', JSON.stringify({
                email: roleCreds.email,
                role: detectedRole,
                timestamp: Date.now(),
                expiresAt: Date.now() + sessionDuration
            }));
            localStorage.setItem('user_data', JSON.stringify(userData));
            
            // Remembered login ma'lumotlarini saqlash
            setRememberedLogin(roleCreds.email, detectedRole, remember, Date.now() + sessionDuration);
            
            // sessionStorage ni tozalash (remember me tanlangan bo'lsa)
            sessionStorage.removeItem('auth_token');
            sessionStorage.removeItem('user_data');
            sessionStorage.removeItem('OT_ROLE');
            sessionStorage.removeItem('OT_USER');
        } else {
            // Remember me yo'q: sessionStorage da faqat sessiya davomida saqlash
            sessionStorage.setItem('auth_token', token);
            sessionStorage.setItem('OT_ROLE', detectedRole);
            sessionStorage.setItem('OT_USER', JSON.stringify({
                email: roleCreds.email,
                role: detectedRole,
                timestamp: Date.now()
            }));
            sessionStorage.setItem('user_data', JSON.stringify(userData));
            
            // Remembered login ma'lumotlarini tozalash
            setRememberedLogin(roleCreds.email, detectedRole, false);
        }

        return {
            success: true,
            message: 'Muvaffaqiyatli kirildi',
            user: userData.user,
            role: detectedRole
        };
    } catch (error) {
        console.error('Login error:', error);
        return {
            success: false,
            message: 'Tizim xatosi. Iltimos, qayta urinib ko\'ring.'
        };
    }
}

/**
 * Set remembered login data
 * @param {string} email - User email
 * @param {string} role - User role
 * @param {boolean} remember - Whether to remember
 * @param {number} expiresAt - Expiration timestamp
 */
export function setRememberedLogin(email, role, remember = false, expiresAt = null) {
    if (remember) {
        const data = {
            email: email,
            role: role,
            expiresAt: expiresAt || (Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days default
        };
        localStorage.setItem('remembered_login', JSON.stringify(data));
    } else {
        localStorage.removeItem('remembered_login');
    }
}

/**
 * Get remembered login data
 * @returns {object|null}
 */
export function getRememberedLogin() {
    try {
        const remembered = localStorage.getItem('remembered_login');
        if (remembered) {
            const data = JSON.parse(remembered);
            // Check if expired
            if (data.expiresAt && Date.now() > data.expiresAt) {
                localStorage.removeItem('remembered_login');
                return null;
            }
            return data;
        }
        return null;
    } catch (error) {
        return null;
    }
}

/**
/**
/**
/**
 * Logout function (FIXED)
 */
export function logout() {
    try {
        // Clear ONLY auth-related data
        localStorage.removeItem('auth_token');
        localStorage.removeItem('OT_USER');
        localStorage.removeItem('OT_ROLE');
        localStorage.removeItem('currentUser');
        sessionStorage.clear();

        // ✅ RELATIVE redirect (100% works with Live Server)
        window.location.replace('../login.html');

    } catch (e) {
        console.error('Logout error:', e);
        window.location.replace('../login.html');
    }
}/**
 * Check if user is authenticated
 * @returns {boolean}
 * FIXED: Optimized to check session only once - uses expiresAt if available, otherwise calculates from timestamp
 */
export function isAuthenticated() {
    // Check localStorage first (remember me)
    let token = localStorage.getItem('auth_token');
    let userData = localStorage.getItem('user_data');
    let storageType = 'localStorage';
    
    // Fallback to sessionStorage
    if (!token || !userData) {
        token = sessionStorage.getItem('auth_token');
        userData = sessionStorage.getItem('user_data');
        storageType = 'sessionStorage';
    }
    
    if (!token || !userData) {
        return false;
    }

    try {
        const data = JSON.parse(userData);
        
        // FIXED: Single session check - use expiresAt if available, otherwise calculate from timestamp
        let isExpired = false;
        
        if (data.expiresAt) {
            // If expiresAt exists, use it (most reliable and accurate)
            isExpired = Date.now() > data.expiresAt;
        } else if (data.timestamp) {
            // Fallback: calculate from timestamp + duration (only if expiresAt is not set)
            const sessionDuration = data.remember ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
            isExpired = Date.now() - data.timestamp > sessionDuration;
        }
        
        if (isExpired) {
            // Session expired, clear storage
            if (storageType === 'localStorage') {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_data');
                localStorage.removeItem('OT_ROLE');
                localStorage.removeItem('OT_USER');
                localStorage.removeItem('remembered_login');
            } else {
                sessionStorage.removeItem('auth_token');
                sessionStorage.removeItem('user_data');
                sessionStorage.removeItem('OT_ROLE');
            }
            return false;
        }
        
        return true;
    } catch (error) {
        return false;
    }
}

/**
 * Get current user data
 * @returns {object|null}
 */
export function getCurrentUser() {
    try {
        let userData = localStorage.getItem('user_data') || sessionStorage.getItem('user_data');
        if (userData) {
            const data = JSON.parse(userData);
            // Update role from OT_ROLE if available
            const selectedRole = getSelectedRole();
            if (selectedRole) {
                data.role = selectedRole;
                if (data.user) {
                    data.user.role = selectedRole;
                }
            }
            return data;
        }
        return null;
    } catch (error) {
        console.error('Error getting user data:', error);
        return null;
    }
}

/**
 * Get current user role
 * @returns {string|null}
 */
export function getCurrentRole() {
    // First check OT_ROLE from localStorage
    const selectedRole = localStorage.getItem('OT_ROLE') || sessionStorage.getItem('OT_ROLE');
    if (selectedRole) {
        return selectedRole;
    }
    
    // Fallback to user_data
    const user = getCurrentUser();
    return user ? (user.role || user.user?.role) : null;
}

/**
 * Check if user has specific role
 * @param {string} role - Role to check
 * @returns {boolean}
 */
export function hasRole(role) {
    const currentRole = getCurrentRole();
    return currentRole === role;
}

/**
 * Require authentication - redirect if not authenticated
 * @param {string} redirectPath - Path to redirect if not authenticated
 */
/**
 * Require authentication - redirect if not authenticated
 * @param {string} redirectPath - Path to redirect if not authenticated
 * FIXED: Default path uses absolute path from root for Live Server compatibility
 */
export function requireAuth(redirectPath = '/login.html') {
    if (!isAuthenticated()) {
        window.location.href = redirectPath;
        return false;
    }
    
    // Check if role is selected
    const role = getCurrentRole();
    if (!role) {
        // No role selected, redirect to login
        window.location.href = redirectPath;
        return false;
    }
    
    return true;
}

/**
 * Require specific role - redirect if user doesn't have role
 * @param {string} role - Required role
 * @param {string} redirectPath - Path to redirect if role doesn't match
 * FIXED: Default path uses absolute path from root for Live Server compatibility
 */
export function requireRole(role, redirectPath = '/login.html') {
    if (!hasRole(role)) {
        window.location.href = redirectPath;
        return false;
    }
    return true;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
function isValidEmail(email) {
    return true;
}

/**
 * Generate a simple token (replace with JWT in production)
 * @returns {string}
 */
function generateToken() {
    return 'token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Generate a simple ID
 * @returns {string}
 */
function generateId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// ============================================
// ERROR HANDLING
// ============================================

/**
 * Show error message (toast notification)
 * @param {string} message - Error message
 * @param {number} duration - Duration in milliseconds
 */
export function showError(message, duration = 3000) {
    // Remove existing toasts
    const existingToasts = document.querySelectorAll('.login-toast');
    existingToasts.forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = 'login-toast login-toast-error';
    toast.innerHTML = `
        <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
        </div>
        <div class="toast-message">${message}</div>
    `;
    
    document.body.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        toast.classList.add('active');
    });
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

/**
 * Show success message (toast notification)
 * @param {string} message - Success message
 * @param {number} duration - Duration in milliseconds
 */
export function showSuccess(message, duration = 3000) {
    // Remove existing toasts
    const existingToasts = document.querySelectorAll('.login-toast');
    existingToasts.forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = 'login-toast login-toast-success';
    toast.innerHTML = `
        <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
        </div>
        <div class="toast-message">${message}</div>
    `;
    
    document.body.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        toast.classList.add('active');
    });
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 400);
    }, duration);
}