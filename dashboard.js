/**
 * ============================================
 * SCHOOL DASHBOARD
 * Real statistics and data
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole, getCurrentRole } from '../shared/auth.js';
import { initSidebarToggle } from '../shared/ui-helpers.js';
import {
    getSchoolStatistics,
    getSchoolEmployees,
    getSchoolStavkas,
    getSchoolApplications,
    getSchoolPendingStavkas,
    formatCurrency,
    escapeHtml
} from '../shared/school-storage.js';
import {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    formatNotificationTime,
    addNotification
} from '../shared/notifications.js';
import {
    updateVacancyStatus,
    getStatusText,
    getStatusClass
} from '../shared/stavka-service.js';
import { formatDate } from '../shared/ui-helpers.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeDashboard();
});

async function initializeDashboard() {
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebarToggle();
    initUserMenu();
    loadStatistics();
    loadRecentApplications();
    loadStavkasForApproval();
    initStavkaApproval();
    initNotifications();
    updateNotificationBadge();
    
    // Logout button - calls shared auth.js logout()
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
    
    setInterval(() => {
        loadStatistics();
        updateNotificationBadge();
        loadNotifications();
        loadStavkasForApproval();
    }, 10000);
}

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

// Sidebar toggle is now handled by shared/ui-helpers.js initSidebarToggle()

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

function loadStatistics() {
    const stats = getSchoolStatistics();
    const applications = getSchoolApplications();
    
    updateStatCard('[data-stat="total"]', applications.length);
    updateStatCard('[data-stat="approved"]', applications.filter(a => a.status === 'tasdiqlandi').length);
    updateStatCard('[data-stat="rejected"]', applications.filter(a => a.status === 'rad etildi').length);
    updateStatCard('[data-stat="employees"]', stats.totalEmployees);
}

function updateStatCard(selector, value) {
    const element = document.querySelector(selector);
    if (element) {
        const currentValue = parseInt(element.textContent) || 0;
        if (currentValue !== value) {
            animateNumber(element, currentValue, value);
        }
    }
}

function animateNumber(element, from, to) {
    const duration = 500;
    const steps = 30;
    const increment = (to - from) / steps;
    const stepDuration = duration / steps;
    
    let current = from;
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= to) || (increment < 0 && current <= to)) {
            element.textContent = to;
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current);
        }
    }, stepDuration);
}

function loadRecentApplications() {
    const applications = getSchoolApplications();
    const container = document.getElementById('recentApplicationsList');
    
    if (!container) return;
    
    const recent = [...applications]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = '<p class="empty-state">Hozircha arizalar yo\'q</p>';
        return;
    }
    
    container.innerHTML = recent.map(app => `
        <div class="application-item">
            <div class="application-info">
                <h4>${escapeHtml(app.fullName || app.name || 'Nomzod')}</h4>
                <p>${escapeHtml(app.phone || 'N/A')}</p>
            </div>
            <div class="application-badge ${app.status === 'tasdiqlandi' ? 'approved' : app.status === 'rad etildi' ? 'rejected' : 'pending'}">
                ${app.status === 'tasdiqlandi' ? 'Tasdiqlandi' : app.status === 'rad etildi' ? 'Rad etilgan' : 'Kutilmoqda'}
            </div>
        </div>
    `).join('');
}

function initNotifications() {
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationMenu = document.getElementById('notificationMenu');
    const markAllReadBtn = document.getElementById('markAllReadBtn');
    
    if (notificationBtn && notificationMenu) {
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notificationMenu.classList.toggle('active');
            if (notificationMenu.classList.contains('active')) {
                loadNotifications();
            }
        });
    }
    
    document.addEventListener('click', (e) => {
        if (notificationMenu && !notificationMenu.contains(e.target)) {
            notificationMenu.classList.remove('active');
        }
    });
    
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', () => {
            const role = getCurrentRole() || 'school';
            markAllAsRead(role);
            updateNotificationBadge();
            loadNotifications();
        });
    }
}

function loadNotifications() {
    const role = getCurrentRole() || 'school';
    const notifications = getNotifications(role);
    const container = document.getElementById('notificationList');
    if (!container) return;
    
    const unread = notifications.filter(n => !n.read).slice(0, 10);
    
    if (unread.length === 0) {
        container.innerHTML = '<p class="empty-state">O\'qilmagan xabarnomalar yo\'q</p>';
        return;
    }
    
    container.innerHTML = unread.map(notif => `
        <div class="notification-item ${notif.read ? 'read' : 'unread'}" data-id="${notif.id}">
            <div class="notification-content">
                <p>${escapeHtml(notif.message)}</p>
                <span class="notification-time">${formatNotificationTime(notif.createdAt)}</span>
            </div>
            ${!notif.read ? `<button class="mark-read-btn" data-id="${notif.id}">O'qildi</button>` : ''}
        </div>
    `).join('');
    
    container.addEventListener('click', (e) => {
        const markReadBtn = e.target.closest('.mark-read-btn');
        if (markReadBtn) {
            const notifId = markReadBtn.dataset.id;
            const role = getCurrentRole() || 'school';
            markAsRead(role, notifId);
            updateNotificationBadge();
            loadNotifications();
        }
    });
}

function updateNotificationBadge() {
    const role = getCurrentRole() || 'school';
    const count = getUnreadCount(role);
    const badge = document.querySelector('.notification-badge');
    if (badge) {
        badge.textContent = count > 0 ? (count > 99 ? '99+' : count) : '0';
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
    
    const countBadge = document.getElementById('notificationCountBadge');
    if (countBadge) {
        countBadge.textContent = count > 0 ? (count > 99 ? '99+' : count) : '0';
    }
}

// ============================================
// STAVKA APPROVAL (CORE FEATURE)
// ============================================

/**
 * Load stavkas pending school approval (hokimlik_tasdiqladi)
 */
function loadStavkasForApproval() {
    const stavkas = getSchoolPendingStavkas();
    const container = document.getElementById('stavkasApprovalList');
    
    if (!container) return;
    
    if (stavkas.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 2rem; text-align: center;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 48px; height: 48px; margin: 0 auto 1rem; opacity: 0.3;">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <p style="color: var(--text-secondary);">Tasdiqlash uchun stavkalar mavjud emas</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = stavkas.map(stavka => {
        const subject = stavka.subject || stavka.fan || stavka.position || 'Noma\'lum';
        const hours = stavka.hours || stavka.soat || 0;
        const salary = stavka.salary || stavka.oylik || 0;
        const createdAt = formatDate(stavka.createdAt);
        const statusClass = getStatusClass(stavka.status);
        const statusText = getStatusText(stavka.status);
        
        return `
            <div class="stavka-approval-item" data-stavka-id="${stavka.id}">
                <div class="stavka-info">
                    <div class="stavka-header">
                        <h3>${escapeHtml(subject)}</h3>
                        <span class="status-badge ${statusClass}">${escapeHtml(statusText)}</span>
                    </div>
                    <div class="stavka-details">
                        <div class="detail-item">
                            <span class="detail-label">Soat:</span>
                            <span class="detail-value">${hours} soat</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Oylik:</span>
                            <span class="detail-value">${formatCurrency(salary)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Sana:</span>
                            <span class="detail-value">${createdAt}</span>
                        </div>
                    </div>
                </div>
                <div class="stavka-actions">
                    <button class="btn-success approve-stavka-btn" data-id="${stavka.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 6L9 17l-5-5"></path>
                        </svg>
                        Tasdiqlash
                    </button>
                    <button class="btn-danger reject-stavka-btn" data-id="${stavka.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                        Rad etish
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Initialize stavka approval handlers
 */
function initStavkaApproval() {
    const refreshBtn = document.getElementById('refreshStavkasBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadStavkasForApproval();
        });
    }
    
    // Use event delegation for dynamic buttons
    const container = document.getElementById('stavkasApprovalList');
    if (container) {
        container.addEventListener('click', (e) => {
            const approveBtn = e.target.closest('.approve-stavka-btn');
            const rejectBtn = e.target.closest('.reject-stavka-btn');
            
            if (approveBtn) {
                const stavkaId = approveBtn.dataset.id;
                handleApproveStavka(stavkaId);
            } else if (rejectBtn) {
                const stavkaId = rejectBtn.dataset.id;
                handleRejectStavka(stavkaId);
            }
        });
    }
}

/**
 * Handle approve stavka
 */
function handleApproveStavka(stavkaId) {
    if (!confirm('Bu stavkani tasdiqlashni xohlaysizmi? Stavka e\'lon qilinadi.')) {
        return;
    }
    
    const success = updateVacancyStatus(stavkaId, 'maktab_tasdiqladi');
    
    if (success) {
        showSuccessMessage('Stavka muvaffaqiyatli tasdiqlandi va e\'lon qilindi');
        loadStavkasForApproval();
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
}

/**
 * Handle reject stavka
 */
function handleRejectStavka(stavkaId) {
    const reason = prompt('Rad etish sababini kiriting:');
    if (!reason || reason.trim() === '') {
        return;
    }
    
    const success = updateVacancyStatus(stavkaId, 'rad_etildi', {
        rejectionReason: reason.trim(),
        rejectedBy: 'school'
    });
    
    if (success) {
        showSuccessMessage('Stavka rad etildi');
        loadStavkasForApproval();
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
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
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Show error message
 */
function showErrorMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

