/**
 * ============================================
 * AUTHORITY STATISTICS PAGE
 * Real-time statistics from localStorage
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole, getCurrentRole } from '../shared/auth.js';
import { getVacancies, getSchools } from '../shared/stavka-service.js';
import {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    formatNotificationTime
} from '../shared/notifications.js';
import { escapeHtml } from '../shared/ui-helpers.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeStatistics();
});

/**
 * Initialize statistics page
 */
async function initializeStatistics() {
    if (!requireAuth() || !requireRole('authority')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    initNotifications();
    updateNotificationBadge();
    initLogout();
    loadStatistics();
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshStatsBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadStatistics();
        });
    }
    
    // Auto-refresh every 5 seconds
    setInterval(() => {
        loadStatistics();
        updateNotificationBadge();
    }, 5000);
}

/**
 * Load user data
 */
function loadUserData() {
    const user = getCurrentUser();
    const role = getCurrentRole();
    
    if (user) {
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userAvatarEl = document.getElementById('userAvatar');
        
        const displayName = user.user?.name || user.name || 'Hokimlik';
        const displayEmail = user.email || 'authority@example.com';
        
        if (userNameEl) {
            userNameEl.textContent = `${displayName} (Hokimlik)`;
        }
        if (userEmailEl) {
            userEmailEl.textContent = displayEmail;
        }
        if (userAvatarEl) {
            const name = displayName || 'H';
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
    
    if (!sidebar || !toggleBtn) return;
    
    // Load saved state
    const sidebarOpen = localStorage.getItem('sidebar_open');
    if (sidebarOpen === 'false') {
        sidebar.classList.add('collapsed');
    }
    
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        const isCollapsed = sidebar.classList.contains('collapsed');
        
        if (isCollapsed) {
            sidebar.classList.remove('collapsed');
            localStorage.setItem('sidebar_open', 'true');
        } else {
            sidebar.classList.add('collapsed');
            localStorage.setItem('sidebar_open', 'false');
        }
    });
}

/**
 * Initialize user menu
 */
function initUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userAvatar && userMenu) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('active');
        });
    }
    
    document.addEventListener('click', (e) => {
        if (userMenu && !userMenu.contains(e.target)) {
            userMenu.classList.remove('active');
        }
    });
}

/**
 * Initialize notifications
 */
function initNotifications() {
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationMenu = document.getElementById('notificationMenu');
    const notificationDropdown = document.getElementById('notificationDropdown');
    const markAllReadBtn = document.getElementById('markAllReadBtn');
    
    if (notificationBtn && notificationDropdown) {
        notificationBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isActive = notificationDropdown.classList.contains('active');
            
            if (isActive) {
                notificationDropdown.classList.remove('active');
            } else {
                notificationDropdown.classList.add('active');
                loadNotifications();
            }
        });
    }
    
    document.addEventListener('click', (e) => {
        if (notificationMenu && !notificationMenu.contains(e.target)) {
            const dropdown = notificationMenu.querySelector('.notification-dropdown');
            if (dropdown) {
                dropdown.classList.remove('active');
            }
        }
    });
    
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const role = getCurrentRole() || 'authority';
            if (markAllAsRead(role)) {
                updateNotificationBadge();
                loadNotifications();
            }
        });
    }
}

/**
 * Load notifications
 */
function loadNotifications() {
    const role = getCurrentRole() || 'authority';
    const notifications = getNotifications(role);
    const container = document.getElementById('notificationList');
    if (!container) return;
    
    const sorted = [...notifications].sort((a, b) => 
        new Date(b.createdAt || b.timestamp || 0) - new Date(a.createdAt || a.timestamp || 0)
    );
    
    const unread = sorted.filter(n => !n.read);
    const read = sorted.filter(n => n.read).slice(0, 10 - unread.length);
    const displayNotifications = [...unread, ...read].slice(0, 10);
    
    if (displayNotifications.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 2rem; text-align: center;">
                <p style="color: var(--text-secondary);">Xabarnomalar yo'q</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = displayNotifications.map(notif => `
        <div class="notification-item ${notif.read ? 'read' : 'unread'}" data-id="${notif.id}">
            <div class="notification-content">
                <p>${escapeHtml(notif.message || notif.text || 'Xabarnoma')}</p>
                <span class="notification-time">${formatNotificationTime(notif.createdAt || notif.timestamp)}</span>
            </div>
            ${!notif.read ? `<button class="mark-read-btn" data-id="${notif.id}">O'qildi</button>` : ''}
        </div>
    `).join('');
    
    container.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const notifId = btn.dataset.id;
            const role = getCurrentRole() || 'authority';
            if (markAsRead(role, notifId)) {
                updateNotificationBadge();
                loadNotifications();
            }
        });
    });
}

/**
 * Update notification badge
 */
function updateNotificationBadge() {
    const role = getCurrentRole() || 'authority';
    const count = getUnreadCount(role);
    const badge = document.querySelector('.notification-badge');
    
    if (badge) {
        if (count > 0) {
            badge.textContent = count > 99 ? '99+' : count.toString();
            badge.style.display = 'flex';
            badge.style.visibility = 'visible';
        } else {
            badge.textContent = '';
            badge.style.display = 'none';
            badge.style.visibility = 'hidden';
        }
    }
}

/**
 * Load statistics from localStorage (REAL DATA)
 */
function loadStatistics() {
    // Get schools from localStorage
    const schools = getSchools();
    const schoolsCount = schools.length;
    
    // Get all employees from localStorage
    let totalEmployees = 0;
    try {
        const employeesData = localStorage.getItem('employees') || localStorage.getItem('school_employees');
        if (employeesData) {
            const employees = JSON.parse(employeesData);
            totalEmployees = Array.isArray(employees) ? employees.length : 0;
        } else {
            // Calculate from schools if employees not found
            totalEmployees = schools.reduce((sum, school) => {
                return sum + (school.staffCount || school.teachersCount || school.employeesCount || 0);
            }, 0);
        }
    } catch (e) {
        // Fallback: calculate from schools
        totalEmployees = schools.reduce((sum, school) => {
            return sum + (school.staffCount || school.teachersCount || school.employeesCount || 0);
        }, 0);
    }
    
    // Get stavkas from localStorage
    const allStavkas = getVacancies();
    
    // Pending stavkas (status === "admin_yubordi")
    const pendingStavkas = allStavkas.filter(v => v.status === 'admin_yubordi').length;
    
    // Active stavkas (status === "maktab_tasdiqladi")
    const activeStavkas = allStavkas.filter(v => v.status === 'maktab_tasdiqladi').length;
    
    // Update stat cards
    updateStatValue('statSchools', schoolsCount);
    updateStatValue('statEmployees', totalEmployees);
    updateStatValue('statPending', pendingStavkas);
    updateStatValue('statActive', activeStavkas);
    
    // Load detailed statistics
    loadDetailedStats(schools, allStavkas, totalEmployees);
}

/**
 * Update stat value with animation
 */
function updateStatValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const currentValue = parseInt(element.textContent) || 0;
    if (currentValue !== value) {
        animateNumber(element, currentValue, value);
    }
}

/**
 * Animate number change
 */
function animateNumber(element, from, to) {
    if (from === to) {
        element.textContent = to;
        return;
    }
    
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
 * Load detailed statistics
 */
function loadDetailedStats(schools, stavkas, totalEmployees) {
    const container = document.getElementById('detailedStats');
    if (!container) return;
    
    // Group stavkas by status
    const stavkasByStatus = {
        'admin_yubordi': stavkas.filter(v => v.status === 'admin_yubordi'),
        'hokimlik_tasdiqladi': stavkas.filter(v => v.status === 'hokimlik_tasdiqladi'),
        'maktab_tasdiqladi': stavkas.filter(v => v.status === 'maktab_tasdiqladi'),
        'rad_etildi': stavkas.filter(v => v.status === 'rad_etildi')
    };
    
    container.innerHTML = `
        <div class="stats-detail-grid">
            <div class="detail-card">
                <h3>Maktablar bo'yicha</h3>
                <div class="detail-value">${schools.length}</div>
                <p class="detail-label">Jami maktablar</p>
            </div>
            <div class="detail-card">
                <h3>Xodimlar bo'yicha</h3>
                <div class="detail-value">${totalEmployees}</div>
                <p class="detail-label">Jami xodimlar</p>
            </div>
            <div class="detail-card">
                <h3>Stavkalar bo'yicha</h3>
                <div class="detail-stats">
                    <div class="detail-stat-item">
                        <span class="stat-label">Kutilmoqda:</span>
                        <span class="stat-value">${stavkasByStatus['admin_yubordi'].length}</span>
                    </div>
                    <div class="detail-stat-item">
                        <span class="stat-label">Hokimlik tasdiqladi:</span>
                        <span class="stat-value">${stavkasByStatus['hokimlik_tasdiqladi'].length}</span>
                    </div>
                    <div class="detail-stat-item">
                        <span class="stat-label">Maktab tasdiqladi:</span>
                        <span class="stat-value">${stavkasByStatus['maktab_tasdiqladi'].length}</span>
                    </div>
                    <div class="detail-stat-item">
                        <span class="stat-label">Rad etilgan:</span>
                        <span class="stat-value">${stavkasByStatus['rad_etildi'].length}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Initialize logout
 */
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (confirm('Tizimdan chiqmoqchimisiz?')) {
                logout();
            }
        });
    }
}


