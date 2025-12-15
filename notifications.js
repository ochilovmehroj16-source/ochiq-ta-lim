/**
 * ============================================
 * NOTIFICATIONS SYSTEM
 * Centralized notification management
 * ============================================
 */

const STORAGE_KEY = 'OT_NOTIFICATIONS';
// Also support old key for backward compatibility
const OLD_STORAGE_KEY = 'notifications';

/**
 * Initialize notifications storage
 */
function initNotifications() {
    // Check if old key exists and migrate
    const oldData = localStorage.getItem(OLD_STORAGE_KEY);
    if (oldData && !localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, oldData);
    }
    
    if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({}));
    }
}

/**
 * Get all notifications for a role
 * @param {string} role - User role
 * @returns {Array}
 */
export function getNotifications(role) {
    try {
        initNotifications();
        const data = localStorage.getItem(STORAGE_KEY);
        const allNotifications = data ? JSON.parse(data) : {};
        return allNotifications[role] || [];
    } catch (error) {
        return [];
    }
}

/**
 * Add notification
 * @param {string} role - Target role
 * @param {string} message - Notification message
 * @param {string} type - Notification type (stavka, ariza, system)
 * @returns {object|null}
 */
export function addNotification(role, message, type = 'system') {
    try {
        initNotifications();
        const data = localStorage.getItem(STORAGE_KEY);
        const allNotifications = data ? JSON.parse(data) : {};
        
        if (!allNotifications[role]) {
            allNotifications[role] = [];
        }
        
        const notification = {
            id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            toRole: role,
            toId: null, // Can be set if specific user ID is needed
            message: message,
            type: type,
            relatedStavkaId: null, // Can be set when notification is related to a stavka
            read: false,
            createdAt: new Date().toISOString()
        };
        
        allNotifications[role].unshift(notification);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
        
        return notification;
    } catch (error) {
        return null;
    }
}

/**
 * Mark notification as read
 * @param {string} role - User role
 * @param {string} notificationId - Notification ID
 * @returns {boolean}
 */
export function markAsRead(role, notificationId) {
    try {
        initNotifications();
        const data = localStorage.getItem(STORAGE_KEY);
        const allNotifications = data ? JSON.parse(data) : {};
        
        if (!allNotifications[role]) {
            return false;
        }
        
        const notification = allNotifications[role].find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
            return true;
        }
        
        return false;
    } catch (error) {
        return false;
    }
}

/**
 * Mark all notifications as read
 * @param {string} role - User role
 * @returns {boolean}
 */
export function markAllAsRead(role) {
    try {
        initNotifications();
        const data = localStorage.getItem(STORAGE_KEY);
        const allNotifications = data ? JSON.parse(data) : {};
        
        if (!allNotifications[role]) {
            return false;
        }
        
        allNotifications[role].forEach(n => {
            n.read = true;
        });
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
        return true;
    } catch (error) {
        return false;
    }
}

/**
 * Get unread count
 * @param {string} role - User role
 * @returns {number}
 */
export function getUnreadCount(role) {
    const notifications = getNotifications(role);
    return notifications.filter(n => !n.read).length;
}

/**
 * Delete notification
 * @param {string} role - User role
 * @param {string} notificationId - Notification ID
 * @returns {boolean}
 */
export function deleteNotification(role, notificationId) {
    try {
        initNotifications();
        const data = localStorage.getItem(STORAGE_KEY);
        const allNotifications = data ? JSON.parse(data) : {};
        
        if (!allNotifications[role]) {
            return false;
        }
        
        allNotifications[role] = allNotifications[role].filter(n => n.id !== notificationId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
        return true;
    } catch (error) {
        return false;
    }
}

/**
 * Format time for display
 * @param {string} dateString - ISO date string
 * @returns {string}
 */
export function formatNotificationTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Hozir';
    if (minutes < 60) return `${minutes} daqiqa oldin`;
    if (hours < 24) return `${hours} soat oldin`;
    if (days < 7) return `${days} kun oldin`;
    
    return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


