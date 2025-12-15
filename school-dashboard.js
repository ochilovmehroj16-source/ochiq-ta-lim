/**
 * ============================================
 * SCHOOL DASHBOARD
 * Dynamic statistics and application overview
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { getSchoolApplications, getSchoolEmployees, getSchoolStavkas, getUnreadNotificationsCount, updateNotificationBadge, getNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../shared/storage.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeDashboard();
});

/**
 * Initialize dashboard
 */
async function initializeDashboard() {
    // Check authentication
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    initNotifications();
    updateStatistics();
    loadRecentApplications();
    initLogout();
    
    // Update statistics every 5 seconds
    setInterval(updateStatistics, 5000);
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
 * Update dashboard statistics dynamically
 */
function updateStatistics() {
    const applications = getSchoolApplications();
    const employees = getSchoolEmployees();
    
    // Calculate statistics
    const stats = {
        total: applications.length,
        approved: applications.filter(a => a.status === 'approved').length,
        rejected: applications.filter(a => a.status === 'rejected').length,
        employees: employees.length
    };
    
    // Update stat cards
    updateStatCard('[data-stat="total"]', stats.total);
    updateStatCard('[data-stat="approved"]', stats.approved);
    updateStatCard('[data-stat="rejected"]', stats.rejected);
    updateStatCard('[data-stat="employees"]', stats.employees);
    
    // Update notification badge
    updateNotificationBadge();
}

/**
 * Update individual stat card
 * @param {string} selector - CSS selector
 * @param {number} value - Stat value
 */
function updateStatCard(selector, value) {
    const element = document.querySelector(selector);
    if (element) {
        const currentValue = parseInt(element.textContent) || 0;
        if (currentValue !== value) {
            animateNumber(element, currentValue, value);
        }
    }
}

/**
 * Animate number change
 * @param {HTMLElement} element - Element to animate
 * @param {number} from - Start value
 * @param {number} to - End value
 */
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

/**
 * Load and render recent applications
 */
function loadRecentApplications() {
    const applications = getSchoolApplications();
    const container = document.getElementById('recentApplicationsList');
    
    if (!container) return;
    
    // Sort by creation date (newest first) and take first 5
    const recent = [...applications]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Hozircha arizalar yo'q</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recent.map(app => createApplicationItem(app)).join('');
}

/**
 * Create application item HTML
 * @param {Object} application - Application object
 * @returns {string} HTML string
 */
function createApplicationItem(application) {
    const statusConfig = {
        'pending': { class: 'pending', text: 'Kutilmoqda' },
        'approved': { class: 'approved', text: 'Tasdiqlangan' },
        'rejected': { class: 'rejected', text: 'Rad etilgan' },
        'interview': { class: 'interview', text: 'Suhbatga chaqirildi' }
    };
    
    const status = statusConfig[application.status] || statusConfig['pending'];
    const timeAgo = getTimeAgo(new Date(application.createdAt || Date.now()));
    
    return `
        <div class="application-item" data-application-id="${application.id}">
            <div class="application-header">
                <div class="application-info">
                    <h3>${escapeHtml(application.fullName || 'Nomzod')}</h3>
                    <span class="application-subject">${escapeHtml(application.region || 'Viloyat')}</span>
                </div>
                <div class="application-badge ${status.class}">${status.text}</div>
            </div>
            <div class="application-details">
                <span class="detail-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    ${escapeHtml(application.region || 'N/A')}
                </span>
                <span class="detail-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                    </svg>
                    ${timeAgo}
                </span>
            </div>
            <div class="application-actions">
                <a href="applications.html" class="btn-secondary">Batafsil</a>
            </div>
        </div>
    `;
}

/**
 * Get time ago string
 * @param {Date} date - Date object
 * @returns {string} Time ago string
 */
function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} kun oldin`;
    if (hours > 0) return `${hours} soat oldin`;
    if (minutes > 0) return `${minutes} daqiqa oldin`;
    return 'Hozir';
}

/**
 * Initialize notifications dropdown
 */
function initNotifications() {
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationMenu = document.getElementById('notificationMenu');
    const notificationDropdown = document.getElementById('notificationDropdown');
    const markAllReadBtn = document.querySelector('.mark-all-read');
    
    // Toggle dropdown
    if (notificationBtn && notificationMenu) {
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notificationMenu.classList.toggle('active');
            loadNotifications();
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (notificationMenu && !notificationMenu.contains(e.target)) {
            notificationMenu.classList.remove('active');
        }
    });
    
    // Mark all as read
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', () => {
            markAllNotificationsAsRead();
            loadNotifications();
            updateNotificationBadge();
        });
    }
    
    // Load notifications on page load
    loadNotifications();
    updateNotificationBadge();
    
    // Update badge every 5 seconds
    setInterval(() => {
        updateNotificationBadge();
    }, 5000);
}

/**
 * Load and render notifications
 */
function loadNotifications() {
    const notifications = getNotifications();
    const container = document.querySelector('.notification-list');
    
    if (!container) return;
    
    // Sort by date (newest first) and take first 10
    const recent = [...notifications]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 10);
    
    if (recent.length === 0) {
        container.innerHTML = `
            <div class="notification-empty">
                <p>Xabarnomalar yo'q</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recent.map(notif => createNotificationItem(notif)).join('');
    
    // Attach click handlers for mark as read
    container.addEventListener('click', (e) => {
        const markReadBtn = e.target.closest('.mark-read-btn');
        if (markReadBtn) {
            const notificationId = markReadBtn.dataset.id;
            markNotificationAsRead(notificationId);
            loadNotifications();
            updateNotificationBadge();
        }
    });
}

/**
 * Create notification item HTML
 * @param {Object} notification - Notification object
 * @returns {string} HTML string
 */
function createNotificationItem(notification) {
    const typeClass = notification.type || 'info';
    const readClass = notification.read ? 'read' : 'unread';
    const timeAgo = getTimeAgo(new Date(notification.createdAt || Date.now()));
    
    return `
        <div class="notification-item ${readClass}" data-notification-id="${notification.id}">
            <div class="notification-icon ${typeClass}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${typeClass === 'success' 
                        ? '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>'
                        : typeClass === 'error'
                        ? '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
                        : '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>'
                    }
                </svg>
            </div>
            <div class="notification-content">
                <h4>${escapeHtml(notification.title || 'Xabarnoma')}</h4>
                <p>${escapeHtml(notification.message || '')}</p>
                <span class="notification-time">${timeAgo}</span>
            </div>
            ${!notification.read ? `
                <button class="mark-read-btn" data-id="${notification.id}" title="O'qildi deb belgilash">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 11l3 3L22 4"></path>
                    </svg>
                </button>
            ` : ''}
        </div>
    `;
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
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

