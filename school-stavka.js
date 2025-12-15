/**
 * ============================================
 * SCHOOL STAVKA (VACANCIES) PAGE
 * Vacancy management: Create, List, Update Status
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { VacanciesService } from '../shared/data.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeStavka();
});

/**
 * Initialize stavka page
 */
async function initializeStavka() {
    // Check authentication
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadVacancies();
    initAddVacancyModal();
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
    const vacancies = VacanciesService.getAll();
    const container = document.getElementById('vacanciesList');
    
    if (!container) return;
    
    if (vacancies.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <h3>Hozircha stavkalar yo'q</h3>
                <p>Stavka qo'shish uchun "Stavka qo'shish" tugmasini bosing</p>
            </div>
        `;
        return;
    }
    
    // Render vacancies
    container.innerHTML = vacancies.map(vacancy => createVacancyCard(vacancy)).join('');
    
    // Attach status toggle event listeners using event delegation
    container.addEventListener('change', (e) => {
        if (e.target.classList.contains('vacancy-status-select')) {
            const vacancyId = e.target.dataset.id;
            const newStatus = e.target.value;
            handleUpdateStatus(vacancyId, newStatus);
        }
    });
}

/**
 * Create vacancy card HTML
 * @param {Object} vacancy - Vacancy object
 * @returns {string} HTML string
 */
function createVacancyCard(vacancy) {
    const statusClass = vacancy.status === 'open' ? 'open' : 'closed';
    const statusText = vacancy.status === 'open' ? 'Ochiq' : 'Yopiq';
    
    return `
        <div class="vacancy-card" data-vacancy-id="${vacancy.id}">
            <div class="vacancy-header">
                <div class="vacancy-info">
                    <h3>${escapeHtml(vacancy.subject || 'N/A')}</h3>
                    <p class="vacancy-meta">
                        <span>Stavka: ${escapeHtml(vacancy.stavka || 'N/A')}</span>
                        <span>•</span>
                        <span class="vacancy-status-badge ${statusClass}">${statusText}</span>
                    </p>
                </div>
                <select class="vacancy-status-select" data-id="${vacancy.id}">
                    <option value="open" ${vacancy.status === 'open' ? 'selected' : ''}>Ochiq</option>
                    <option value="closed" ${vacancy.status === 'closed' ? 'selected' : ''}>Yopiq</option>
                </select>
            </div>
        </div>
    `;
}

/**
 * Initialize add vacancy modal
 */
function initAddVacancyModal() {
    const addBtn = document.getElementById('addVacancyBtn');
    const modal = document.getElementById('addVacancyModal');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const form = document.getElementById('vacancyForm');
    
    // Open modal
    if (addBtn && modal) {
        addBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
            form.reset();
        });
    }
    
    // Close modal
    const closeModal = () => {
        if (modal) modal.style.display = 'none';
    };
    
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    
    // Form submit
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            const vacancy = {
                subject: formData.get('subject'),
                stavka: formData.get('stavka'),
                status: formData.get('status')
            };
            
            // Add vacancy
            VacanciesService.add(vacancy);
            
            // Re-render
            loadVacancies();
            closeModal();
            showSuccessMessage('Stavka muvaffaqiyatli qo\'shildi!');
        });
    }
}

/**
 * Handle update vacancy status
 * @param {string} vacancyId - Vacancy ID
 * @param {string} status - New status
 */
function handleUpdateStatus(vacancyId, status) {
    if (VacanciesService.updateStatus(vacancyId, status)) {
        loadVacancies();
        showSuccessMessage(`Stavka holati "${status === 'open' ? 'Ochiq' : 'Yopiq'}" ga o'zgartirildi!`);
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
 * @param {string} message - Message text
 */
function showSuccessMessage(message) {
    showToast(message, 'success');
}

/**
 * Show error message toast
 * @param {string} message - Message text
 */
function showErrorMessage(message) {
    showToast(message, 'error');
}

/**
 * Show toast notification
 * @param {string} message - Message text
 * @param {string} type - Toast type (success, error)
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
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



