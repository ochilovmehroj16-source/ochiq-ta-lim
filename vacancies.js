/**
 * ============================================
 * SCHOOL VACANCIES (STAVKA) PAGE
 * Real vacancies with status workflow
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { initializeSeedData } from '../shared/seed.js';
import {
    getVacancies,
    updateVacancyStatus,
    formatCurrency,
    getVacancyStatusDisplay
} from '../shared/storage.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeVacancies();
});

/**
 * Initialize vacancies page
 */
async function initializeVacancies() {
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    // Initialize seed data
    initializeSeedData();

    loadUserData();
    initSidebar();
    initUserMenu();
    loadVacancies();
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
 * Load and render vacancies
 */
function loadVacancies() {
    const vacancies = getVacancies();
    const container = document.getElementById('vacanciesList');
    
    if (!container) return;
    
    if (vacancies.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Hozircha stavkalar yo'q</p>
            </div>
        `;
        return;
    }
    
    // Render vacancies
    container.innerHTML = vacancies.map(vacancy => createVacancyCard(vacancy)).join('');
    
    // Attach event listeners
    container.addEventListener('click', (e) => {
        const confirmBtn = e.target.closest('.confirm-vacancy-btn');
        
        if (confirmBtn) {
            const vacancyId = confirmBtn.dataset.id;
            handleConfirmVacancy(vacancyId);
        }
    });
}

/**
 * Create vacancy card HTML
 */
function createVacancyCard(vacancy) {
    const statusConfig = {
        'draft': { class: 'draft', canConfirm: false },
        'sent_to_authority': { class: 'pending', canConfirm: false },
        'approved_by_authority': { class: 'approved', canConfirm: true },
        'approved_by_school': { class: 'confirmed', canConfirm: false },
        'published': { class: 'published', canConfirm: false }
    };
    
    const config = statusConfig[vacancy.status] || statusConfig['draft'];
    
    return `
        <div class="vacancy-card" data-vacancy-id="${vacancy.vacancyId}">
            <div class="vacancy-header">
                <div class="vacancy-info">
                    <h3>${escapeHtml(vacancy.position || 'Lavozim')}</h3>
                    <p class="vacancy-meta">
                        <span>Stavka: ${vacancy.requiredStavka || 'N/A'}</span>
                        <span>•</span>
                        <span>Maosh: ${formatCurrency(vacancy.salary || 0)}</span>
                    </p>
                </div>
                <div class="vacancy-status ${config.class}">
                    <span>${getVacancyStatusDisplay(vacancy.status)}</span>
                </div>
            </div>
            <div class="vacancy-actions">
                ${config.canConfirm ? `
                    <button class="btn-success confirm-vacancy-btn" data-id="${vacancy.vacancyId}">
                        Tasdiqlash
                    </button>
                ` : ''}
                ${vacancy.status === 'approved_by_school' || vacancy.status === 'published' ? `
                    <span class="status-badge confirmed">Tasdiqlangan</span>
                ` : ''}
            </div>
        </div>
    `;
}

/**
 * Handle confirm vacancy
 */
function handleConfirmVacancy(vacancyId) {
    if (!confirm('Bu stavkani tasdiqlashni xohlaysizmi?')) {
        return;
    }
    
    if (updateVacancyStatus(vacancyId, 'approved_by_school')) {
        loadVacancies();
        showSuccessMessage('Stavka muvaffaqiyatli tasdiqlandi!');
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
 * Show success message
 */
function showSuccessMessage(message) {
    showToast(message, 'success');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



