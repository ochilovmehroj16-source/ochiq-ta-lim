/**
 * ============================================
 * AUTHORITY ALERTS SYSTEM
 * View and manage alerts
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole, getCurrentRole } from '../shared/auth.js';
import { getNotifications, markAsRead, markAllAsRead, formatNotificationTime } from '../shared/notifications.js';
import { escapeHtml, formatDate } from '../shared/ui-helpers.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeAlerts();
});

/**
 * Initialize alerts page
 */
async function initializeAlerts() {
    if (!requireAuth() || !requireRole('authority')) {
        window.location.href = '/login.html';
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadAlerts();
    initLogout();
    
    // Auto-refresh every 10 seconds
    setInterval(() => {
        loadAlerts();
    }, 10000);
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
 * Load and render notifications
 */
function loadAlerts() {
    const role = getCurrentRole() || 'authority';
    const notifications = getNotifications(role);
    const container = document.getElementById('alertsList');
    
    if (!container) return;
    
    if (notifications.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 3rem; text-align: center;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 64px; height: 64px; margin: 0 auto 1rem; opacity: 0.3;">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                <p style="color: var(--text-secondary); font-size: 1.1rem;">Xabarnomalar yo'q</p>
            </div>
        `;
        return;
    }
    
    // Sort by date (newest first)
    const sorted = [...notifications].sort((a, b) => 
        new Date(b.createdAt || b.timestamp || 0) - new Date(a.createdAt || a.timestamp || 0)
    );
    
    container.innerHTML = sorted.map(notif => createNotificationCard(notif, role)).join('');
    
    // Attach mark as read handlers
    container.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const notifId = btn.dataset.id;
            if (markAsRead(role, notifId)) {
                loadAlerts();
            }
        });
    });
}

/**
 * Create notification card HTML
 */
function createNotificationCard(notif, role) {
    const type = notif.type || 'system';
    const isRead = notif.read || false;
    
    const iconMap = {
        'stavka': '<path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path>',
        'ariza': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>',
        'system': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
        'warning': '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>'
    };
    
    return `
        <div class="alert-card ${isRead ? 'read' : 'unread'}" data-id="${notif.id}">
            <div class="alert-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${iconMap[type] || iconMap.system}
                </svg>
            </div>
            <div class="alert-content">
                <h3>${escapeHtml(notif.message || notif.text || 'Xabarnoma')}</h3>
                <span class="alert-time">${formatNotificationTime(notif.createdAt || notif.timestamp)}</span>
            </div>
            ${!isRead ? `<button class="mark-read-btn" data-id="${notif.id}">O'qildi</button>` : ''}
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

// escapeHtml is imported from ui-helpers.js

