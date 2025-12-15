/**
 * ============================================
 * AUTHORITY VACANCY APPROVAL SYSTEM
 * Approve or reject vacancies with comments
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import {
    getPendingVacancies,
    getApprovedVacancies,
    getRejectedVacancies,
    approveVacancy,
    rejectVacancy,
    formatCurrency,
    getVacancyStatusDisplay
} from '../shared/authority-storage.js';

let currentTab = 'pending';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeApproval();
});

/**
 * Initialize approval page
 */
async function initializeApproval() {
    if (!requireAuth() || !requireRole('authority')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    initTabs();
    loadVacancies();
    initLogout();
    
    // Auto-refresh every 5 seconds
    setInterval(() => {
        loadVacancies();
    }, 5000);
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
        
        if (userNameEl) userNameEl.textContent = user.user?.name || 'Hokimlik';
        if (userEmailEl) userEmailEl.textContent = user.email || 'authority@example.com';
        if (userAvatarEl) {
            const name = user.user?.name || 'H';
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
 * Initialize tabs
 */
function initTabs() {
    const pendingTab = document.getElementById('pendingTab');
    const approvedTab = document.getElementById('approvedTab');
    const rejectedTab = document.getElementById('rejectedTab');
    
    if (pendingTab) {
        pendingTab.addEventListener('click', () => switchTab('pending'));
    }
    if (approvedTab) {
        approvedTab.addEventListener('click', () => switchTab('approved'));
    }
    if (rejectedTab) {
        rejectedTab.addEventListener('click', () => switchTab('rejected'));
    }
}

/**
 * Switch tab
 */
function switchTab(tab) {
    currentTab = tab;
    
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeTab = document.getElementById(tab + 'Tab');
    if (activeTab) activeTab.classList.add('active');
    
    loadVacancies();
}

/**
 * Load and render vacancies
 */
function loadVacancies() {
    let vacancies = [];
    
    if (currentTab === 'pending') {
        vacancies = getPendingVacancies();
    } else if (currentTab === 'approved') {
        vacancies = getApprovedVacancies();
    } else if (currentTab === 'rejected') {
        vacancies = getRejectedVacancies();
    }
    
    const container = document.getElementById('vacanciesList') || document.getElementById('stavkasList');
    if (!container) return;
    
    if (vacancies.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Stavkalar yo'q</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = vacancies.map(vac => createVacancyCard(vac)).join('');
    
    // Attach event listeners
    container.addEventListener('click', (e) => {
        const approveBtn = e.target.closest('.approve-btn');
        const rejectBtn = e.target.closest('.reject-btn');
        
        if (approveBtn) {
            const vacancyId = approveBtn.dataset.id;
            showApprovalModal(vacancyId, 'approve');
        }
        
        if (rejectBtn) {
            const vacancyId = rejectBtn.dataset.id;
            showApprovalModal(vacancyId, 'reject');
        }
    });
}

/**
 * Create vacancy card HTML
 */
function createVacancyCard(vacancy) {
    const statusClass = vacancy.status === 'approved_by_authority' ? 'approved' : 
                       vacancy.status === 'rejected_by_authority' ? 'rejected' : 'pending';
    
    return `
        <div class="vacancy-card" data-vacancy-id="${vacancy.vacancyId}">
            <div class="vacancy-header">
                <div class="vacancy-info">
                    <h3>${escapeHtml(vacancy.position || 'Lavozim')}</h3>
                    <p class="vacancy-meta">
                        <span>Maktab: ${escapeHtml(vacancy.schoolId || 'N/A')}</span>
                        <span>•</span>
                        <span>Stavka: ${vacancy.requiredStavka || 'N/A'}</span>
                        <span>•</span>
                        <span>Maosh: ${formatCurrency(vacancy.salary || 0)}</span>
                    </p>
                    ${vacancy.authorityComment ? `
                        <p class="vacancy-comment">
                            <strong>Izoh:</strong> ${escapeHtml(vacancy.authorityComment)}
                        </p>
                    ` : ''}
                </div>
                <div class="vacancy-status ${statusClass}">
                    <span>${getVacancyStatusDisplay(vacancy.status)}</span>
                </div>
            </div>
            <div class="vacancy-actions">
                ${currentTab === 'pending' ? `
                    <button class="btn-success approve-btn" data-id="${vacancy.vacancyId}">
                        Tasdiqlash
                    </button>
                    <button class="btn-danger reject-btn" data-id="${vacancy.vacancyId}">
                        Rad etish
                    </button>
                ` : ''}
            </div>
        </div>
    `;
}

/**
 * Show approval/rejection modal
 */
function showApprovalModal(vacancyId, action) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${action === 'approve' ? 'Stavkani tasdiqlash' : 'Stavkani rad etish'}</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
            </div>
            <div class="modal-body">
                <form id="approvalForm">
                    <div class="form-group">
                        <label for="comment">Izoh (ixtiyoriy)</label>
                        <textarea id="comment" name="comment" rows="4" placeholder="Izoh yozing..."></textarea>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn-secondary" onclick="this.closest('.modal').remove()">Bekor qilish</button>
                        <button type="submit" class="btn-${action === 'approve' ? 'success' : 'danger'}">
                            ${action === 'approve' ? 'Tasdiqlash' : 'Rad etish'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    const form = modal.querySelector('#approvalForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const comment = form.querySelector('#comment').value;
        
        if (action === 'approve') {
            if (approveVacancy(vacancyId, comment)) {
                showSuccessMessage('Stavka muvaffaqiyatli tasdiqlandi!');
                modal.remove();
                loadVacancies();
            }
        } else {
            if (rejectVacancy(vacancyId, comment)) {
                showSuccessMessage('Stavka rad etildi!');
                modal.remove();
                loadVacancies();
            }
        }
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

/**
 * Initialize logout
 */
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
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
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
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
