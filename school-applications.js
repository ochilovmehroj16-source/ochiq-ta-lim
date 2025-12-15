/**
 * ============================================
 * SCHOOL APPLICATIONS PAGE
 * Handles application listing, filtering, and actions
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { ApplicationsService, NotificationsService } from '../shared/data.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeApplications();
});

/**
 * Initialize applications page
 */
async function initializeApplications() {
    // Check authentication
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadApplications();
    initFilters();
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
 * Load and render applications from OT_DATA
 */
function loadApplications() {
    const applications = ApplicationsService.getAll();
    const container = document.getElementById('applicationsList');
    
    if (!container) return;
    
    // Sort by creation date (newest first)
    const sorted = [...applications].sort((a, b) => 
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    
    if (sorted.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                <h3>Hozircha arizalar yo'q</h3>
                <p>Nomzodlar ariza berganidan keyin bu yerda ko'rinadi</p>
            </div>
        `;
        return;
    }
    
    // Render applications
    container.innerHTML = sorted.map(app => createApplicationCard(app)).join('');
    
    // Attach event listeners
    attachEventListeners(sorted);
}

/**
 * Create application card HTML
 * @param {Object} application - Application object
 * @returns {string} HTML string
 */
function createApplicationCard(application) {
    const statusConfig = {
        'pending': { class: 'pending', text: 'Kutilmoqda', icon: 'clock' },
        'approved': { class: 'approved', text: 'Tasdiqlangan', icon: 'check' },
        'rejected': { class: 'rejected', text: 'Rad etilgan', icon: 'x' },
        'interview': { class: 'interview', text: 'Suhbatga chaqirildi', icon: 'calendar' }
    };
    
    const status = statusConfig[application.status] || statusConfig['pending'];
    const createdDate = new Date(application.createdAt || Date.now()).toLocaleDateString('uz-UZ');
    
    return `
        <div class="application-card" data-application-id="${application.id}">
            <div class="application-header">
                <div class="application-info">
                    <h3>${escapeHtml(application.fullName || 'Nomzod')}</h3>
                    <p class="application-meta">
                        <span>Telefon: ${escapeHtml(application.phone || 'N/A')}</span>
                        <span>•</span>
                        <span>Viloyat: ${escapeHtml(application.region || 'N/A')}</span>
                        <span>•</span>
                        <span>Tajriba: ${application.experience || 0} yil</span>
                    </p>
                    <div class="application-date">
                        <span>Yuborilgan: ${createdDate}</span>
                    </div>
                </div>
                <div class="application-status ${status.class}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${getStatusIcon(status.icon)}
                    </svg>
                    <span>${status.text}</span>
                </div>
            </div>
            <div class="application-actions">
                ${application.status === 'pending' ? `
                    <button class="btn-success approve-btn" data-id="${application.id}">Tasdiqlash</button>
                    <button class="btn-danger reject-btn" data-id="${application.id}">Rad etish</button>
                    <button class="btn-primary interview-btn" data-id="${application.id}">Suhbatga chaqirish</button>
                ` : ''}
                ${application.status === 'approved' ? `
                    <span class="status-badge approved">Tasdiqlangan</span>
                ` : ''}
                ${application.status === 'rejected' ? `
                    <span class="status-badge rejected">Rad etilgan</span>
                ` : ''}
                ${application.status === 'interview' ? `
                    <span class="status-badge interview">Suhbatga chaqirildi</span>
                ` : ''}
            </div>
        </div>
    `;
}

/**
 * Get status icon SVG
 * @param {string} type - Icon type
 * @returns {string} SVG path
 */
function getStatusIcon(type) {
    const icons = {
        clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
        check: '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>',
        x: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>'
    };
    return icons[type] || icons.clock;
}

/**
 * Attach event listeners to application cards
 * @param {Array} applications - Array of applications
 */
function attachEventListeners(applications) {
    applications.forEach(app => {
        const approveBtn = document.querySelector(`.approve-btn[data-id="${app.id}"]`);
        const rejectBtn = document.querySelector(`.reject-btn[data-id="${app.id}"]`);
        const interviewBtn = document.querySelector(`.interview-btn[data-id="${app.id}"]`);
        
        if (approveBtn) {
            approveBtn.addEventListener('click', () => handleApprove(app.id));
        }
        
        if (rejectBtn) {
            rejectBtn.addEventListener('click', () => handleReject(app.id));
        }
        
        if (interviewBtn) {
            interviewBtn.addEventListener('click', () => handleInterview(app.id));
        }
    });
}

/**
 * Handle approve action
 * @param {string} applicationId - Application ID
 */
function handleApprove(applicationId) {
    if (!confirm('Bu arizani tasdiqlashni xohlaysizmi?')) {
        return;
    }
    
    // Update status (automatically adds employee on approve)
    if (ApplicationsService.updateStatus(applicationId, 'approved')) {
        // Create notification for candidate
        const application = ApplicationsService.getById(applicationId);
        if (application) {
            NotificationsService.add({
                type: 'success',
                title: 'Arizangiz tasdiqlandi!',
                message: 'Tabriklaymiz! Arizangiz muvaffaqiyatli tasdiqlandi va xodimlar ro\'yxatiga qo\'shildi.',
                createdAt: new Date().toISOString()
            });
        }
        
        // Re-render UI
        loadApplications();
        showSuccessMessage('Ariza muvaffaqiyatli tasdiqlandi va xodim qo\'shildi!');
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
}

/**
 * Handle reject action
 * @param {string} applicationId - Application ID
 */
function handleReject(applicationId) {
    const reason = prompt('Rad etish sababini kiriting (ixtiyoriy):');
    
    // Update status
    if (ApplicationsService.updateStatus(applicationId, 'rejected')) {
        // Create notification for candidate
        const application = ApplicationsService.getById(applicationId);
        if (application) {
            NotificationsService.add({
                type: 'error',
                title: 'Arizangiz rad etildi',
                message: reason || 'Arizangiz rad etildi',
                createdAt: new Date().toISOString()
            });
        }
        
        // Re-render UI
        loadApplications();
        showSuccessMessage('Ariza rad etildi.');
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
}

/**
 * Handle interview action
 * @param {string} applicationId - Application ID
 */
function handleInterview(applicationId) {
    const application = ApplicationsStorage.getById(applicationId);
    if (!application) {
        showErrorMessage('Ariza topilmadi.');
        return;
    }
    
    // Show interview scheduling modal
    showInterviewModal(application);
}

/**
 * Handle interview action - Update status to interview
 * @param {string} applicationId - Application ID
 */
function handleInterview(applicationId) {
    if (!confirm('Bu nomzodni suhbatga chaqirishni xohlaysizmi?')) {
        return;
    }
    
    // Update status to interview
    if (ApplicationsService.updateStatus(applicationId, 'interview')) {
        // Create notification
        const application = ApplicationsService.getById(applicationId);
        if (application) {
            NotificationsService.add({
                type: 'info',
                title: 'Suhbatga chaqirildingiz',
                message: 'Siz suhbatga chaqirildingiz. Tez orada siz bilan bog\'lanamiz.',
                createdAt: new Date().toISOString()
            });
        }
        
        // Re-render UI
        loadApplications();
        showSuccessMessage('Nomzod suhbatga chaqirildi!');
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
}

/**
 * Initialize filters
 */
function initFilters() {
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            filterApplications();
        });
    }
}

/**
 * Filter applications by status
 */
function filterApplications() {
    const statusFilter = document.getElementById('statusFilter');
    const selectedStatus = statusFilter?.value || 'all';
    const cards = document.querySelectorAll('.application-card');
    
    cards.forEach(card => {
        if (selectedStatus === 'all' || selectedStatus === '') {
            card.style.display = 'block';
        } else {
            const applicationId = card.dataset.applicationId;
            const application = ApplicationsService.getById(applicationId);
            
            if (application && application.status === selectedStatus) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        }
    });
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

