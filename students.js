/**
 * ============================================
 * SCHOOL STUDENTS MANAGEMENT
 * Real-time students counter
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { getStudentsStats, updateStudentsStats } from '../shared/school-storage.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeStudents();
});

/**
 * Initialize students page
 */
async function initializeStudents() {
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadStudentsStats();
    initStudentsForm();
    initLogout();
}

/**
 * Load user data into UI
 */
function loadUserData() {
    const user = getCurrentUser();
    if (user) {
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userAvatarEl = document.getElementById('userAvatar');
        
        if (userNameEl) userNameEl.textContent = user.user?.name || 'Maktab';
        if (userEmailEl) userEmailEl.textContent = user.email || 'school@example.com';
        if (userAvatarEl) {
            const name = user.user?.name || 'M';
            userAvatarEl.textContent = name.charAt(0).toUpperCase();
        }
    }
}

/**
 * Initialize sidebar toggle
 */
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            sidebar?.classList.toggle('collapsed');
        });
    }
}

/**
 * Initialize user menu dropdown
 */
function initUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userAvatar) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu?.classList.toggle('active');
        });
    }
    
    document.addEventListener('click', (e) => {
        if (userMenu && !userMenu.contains(e.target)) {
            userMenu.classList.remove('active');
        }
    });
}

/**
 * Load students statistics
 */
function loadStudentsStats() {
    const stats = getStudentsStats();
    
    const totalEl = document.getElementById('totalStudents');
    const boysEl = document.getElementById('boysCount');
    const girlsEl = document.getElementById('girlsCount');
    const lastUpdatedEl = document.getElementById('lastUpdated');
    
    if (totalEl) totalEl.value = stats.totalStudents || 0;
    if (boysEl) boysEl.value = stats.boys || 0;
    if (girlsEl) girlsEl.value = stats.girls || 0;
    if (lastUpdatedEl) {
        const date = new Date(stats.lastUpdated || Date.now());
        lastUpdatedEl.textContent = `Oxirgi yangilanish: ${date.toLocaleString('uz-UZ')}`;
    }
    
    // Update summary cards
    updateSummaryCards(stats);
}

/**
 * Update summary cards
 * @param {Object} stats - Students stats
 */
function updateSummaryCards(stats) {
    const totalCard = document.querySelector('[data-stat="total-students"]');
    const boysCard = document.querySelector('[data-stat="boys-count"]');
    const girlsCard = document.querySelector('[data-stat="girls-count"]');
    
    if (totalCard) totalCard.textContent = stats.totalStudents || 0;
    if (boysCard) boysCard.textContent = stats.boys || 0;
    if (girlsCard) girlsCard.textContent = stats.girls || 0;
}

/**
 * Initialize students form
 */
function initStudentsForm() {
    const form = document.getElementById('studentsForm');
    const totalEl = document.getElementById('totalStudents');
    const boysEl = document.getElementById('boysCount');
    const girlsEl = document.getElementById('girlsCount');
    
    // Auto-calculate total
    if (boysEl && girlsEl && totalEl) {
        const updateTotal = () => {
            const boys = parseInt(boysEl.value) || 0;
            const girls = parseInt(girlsEl.value) || 0;
            totalEl.value = boys + girls;
        };
        
        boysEl.addEventListener('input', updateTotal);
        girlsEl.addEventListener('input', updateTotal);
    }
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveStudentsStats();
        });
    }
}

/**
 * Save students statistics
 */
function saveStudentsStats() {
    const totalEl = document.getElementById('totalStudents');
    const boysEl = document.getElementById('boysCount');
    const girlsEl = document.getElementById('girlsCount');
    
    const stats = {
        totalStudents: parseInt(totalEl?.value) || 0,
        boys: parseInt(boysEl?.value) || 0,
        girls: parseInt(girlsEl?.value) || 0
    };
    
    // Validate
    if (stats.boys + stats.girls !== stats.totalStudents) {
        showErrorMessage('O\'g\'il va qizlar soni jami o\'quvchilar soniga mos kelmaydi!');
        return;
    }
    
    if (updateStudentsStats(stats)) {
        loadStudentsStats();
        showSuccessMessage('O\'quvchilar soni muvaffaqiyatli yangilandi!');
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
}

/**
 * Initialize logout
 */
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Tizimdan chiqmoqchimisiz?')) {
                logout();
            }
        });
    }
}

/**
 * Show success message toast
 */
function showSuccessMessage(message) {
    showToast(message, 'success');
}

/**
 * Show error message toast
 */
function showErrorMessage(message) {
    showToast(message, 'error');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${type === 'success' 
                    ? '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>'
                    : '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
                }
            </svg>
        </div>
        <div class="toast-message">${escapeHtml(message)}</div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



