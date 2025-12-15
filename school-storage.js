/**
 * ============================================
 * SCHOOL STORAGE SERVICE
 * Centralized localStorage for School Panel
 * ============================================
 */

/**
 * Get current school ID from session
 */
export function getCurrentSchoolId() {
    try {
        const userData = localStorage.getItem('user_data') || sessionStorage.getItem('user_data');
        if (userData) {
            const data = JSON.parse(userData);
            return data.user?.id || data.email || 'school_default';
        }
        
        const otUser = localStorage.getItem('OT_USER') || sessionStorage.getItem('OT_USER');
        if (otUser) {
            const data = JSON.parse(otUser);
            return data.email || 'school_default';
        }
        
        return 'school_default';
    } catch (error) {
        return 'school_default';
    }
}

// ============================================
// STAVKAS
// ============================================

import { getVacancies, getVacanciesByStatus, updateVacancyStatus, getStatusText, getStatusClass } from './stavka-service.js';

/**
 * Get all stavkas for current school
 */
export function getSchoolStavkas() {
    try {
        const schoolId = getCurrentSchoolId();
        const allStavkas = getVacancies(); // Use unified service
        return allStavkas.filter(s => s.schoolId === schoolId);
    } catch (error) {
        return [];
    }
}

/**
 * Get stavkas pending school approval (hokimlik_tasdiqladi)
 * STRICT: Only stavkas where status === "hokimlik_tasdiqladi" AND schoolId === currentSchoolId
 */
export function getSchoolPendingStavkas() {
    try {
        const schoolId = getCurrentSchoolId();
        // Get stavkas with status "hokimlik_tasdiqladi" for this school ONLY
        const allStavkas = getVacancies();
        return allStavkas.filter(s => 
            s.status === 'hokimlik_tasdiqladi' && 
            (s.schoolId === schoolId || s.schoolId === getCurrentSchoolId() || s.schoolId === 'school_default')
        );
    } catch (error) {
        return [];
    }
}

/**
 * Add stavka
 */
export function addStavka(stavka) {
    try {
        const schoolId = getCurrentSchoolId();
        const data = localStorage.getItem('stavkas');
        const stavkas = data ? JSON.parse(data) : [];
        
        const newStavka = {
            id: 'stavka_' + Date.now(),
            schoolId: schoolId,
            fan: stavka.fan || '',
            soat: parseInt(stavka.soat) || 0,
            oylik: parseFloat(stavka.oylik) || 0,
            status: stavka.status || 'admin_yubordi',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        stavkas.push(newStavka);
        localStorage.setItem('stavkas', JSON.stringify(stavkas));
        return newStavka;
    } catch (error) {
        return null;
    }
}

/**
 * Update stavka status
 */
export function updateStavkaStatus(stavkaId, status) {
    try {
        const data = localStorage.getItem('stavkas');
        const stavkas = data ? JSON.parse(data) : [];
        const stavka = stavkas.find(s => s.id === stavkaId);
        
        if (stavka) {
            stavka.status = status;
            stavka.updatedAt = new Date().toISOString();
            localStorage.setItem('stavkas', JSON.stringify(stavkas));
            return true;
        }
        return false;
    } catch (error) {
        return false;
    }
}

/**
 * Get stavka status display
 */
export function getStavkaStatusDisplay(status) {
    const statusMap = {
        'admin_yubordi': 'Admin yubordi',
        'hokimlik_tasdiqladi': 'Hokimlik tasdiqladi',
        'maktab_tasdiqladi': 'Maktab tasdiqladi',
        'rad_etildi': 'Rad etilgan'
    };
    return statusMap[status] || status;
}

// ============================================
// EMPLOYEES
// ============================================

/**
 * Get all employees for current school
 */
export function getSchoolEmployees() {
    try {
        const schoolId = getCurrentSchoolId();
        const key = `school_employees_${schoolId}`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        return [];
    }
}

/**
 * Add employee
 */
export function addEmployee(employee) {
    try {
        const schoolId = getCurrentSchoolId();
        const key = `school_employees_${schoolId}`;
        const data = localStorage.getItem(key);
        const employees = data ? JSON.parse(data) : [];
        
        const newEmployee = {
            id: 'emp_' + Date.now(),
            ism: employee.ism || '',
            lavozim: employee.lavozim || 'o\'qituvchi',
            stavka: parseFloat(employee.stavka) || 1.0,
            oylik: parseFloat(employee.oylik) || 0,
            ishBoshlagan: employee.ishBoshlagan || new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString()
        };
        
        employees.push(newEmployee);
        localStorage.setItem(key, JSON.stringify(employees));
        return newEmployee;
    } catch (error) {
        return null;
    }
}

/**
 * Update employee
 */
export function updateEmployee(employeeId, updates) {
    try {
        const schoolId = getCurrentSchoolId();
        const key = `school_employees_${schoolId}`;
        const data = localStorage.getItem(key);
        const employees = data ? JSON.parse(data) : [];
        const employee = employees.find(e => e.id === employeeId);
        
        if (employee) {
            Object.assign(employee, updates);
            employee.updatedAt = new Date().toISOString();
            localStorage.setItem(key, JSON.stringify(employees));
            return true;
        }
        return false;
    } catch (error) {
        return false;
    }
}

/**
 * Delete employee
 */
export function deleteEmployee(employeeId) {
    try {
        const schoolId = getCurrentSchoolId();
        const key = `school_employees_${schoolId}`;
        const data = localStorage.getItem(key);
        const employees = data ? JSON.parse(data) : [];
        const filtered = employees.filter(e => e.id !== employeeId);
        localStorage.setItem(key, JSON.stringify(filtered));
        return true;
    } catch (error) {
        return false;
    }
}

/**
 * Calculate working days
 */
export function calculateWorkingDays(startDate) {
    if (!startDate) return 0;
    const start = new Date(startDate);
    const today = new Date();
    const diff = today - start;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
}

// ============================================
// APPLICATIONS
// ============================================

/**
 * Get applications for current school
 */
export function getSchoolApplications() {
    try {
        const schoolId = getCurrentSchoolId();
        const data = localStorage.getItem('applications');
        const allApps = data ? JSON.parse(data) : [];
        return allApps.filter(app => app.schoolId === schoolId);
    } catch (error) {
        return [];
    }
}

/**
 * Update application status
 */
export function updateApplicationStatus(applicationId, status) {
    try {
        const data = localStorage.getItem('applications');
        const applications = data ? JSON.parse(data) : [];
        const application = applications.find(a => a.id === applicationId);
        
        if (application) {
            application.status = status;
            application.updatedAt = new Date().toISOString();
            localStorage.setItem('applications', JSON.stringify(applications));
            
            return true;
        }
        return false;
    } catch (error) {
        return false;
    }
}

/**
 * Get application status display
 */
export function getApplicationStatusDisplay(status) {
    const statusMap = {
        'kutilmoqda': 'Kutilmoqda',
        'ko\'rib chiqildi': 'Ko\'rib chiqildi',
        'tasdiqlandi': 'Tasdiqlandi',
        'rad etildi': 'Rad etildi'
    };
    return statusMap[status] || status;
}

// ============================================
// NOTIFICATIONS
// ============================================

/**
 * Get notifications for current school
 */
export function getSchoolNotifications() {
    try {
        const schoolId = getCurrentSchoolId();
        const data = localStorage.getItem('notifications');
        const allNotifs = data ? JSON.parse(data) : [];
        return allNotifs.filter(n => n.toUserId === schoolId || n.toRole === 'school');
    } catch (error) {
        return [];
    }
}

/**
 * Create notification
 */
export function createNotification(notification) {
    try {
        const data = localStorage.getItem('notifications');
        const notifications = data ? JSON.parse(data) : [];
        
        const newNotif = {
            id: 'notif_' + Date.now(),
            toRole: notification.toRole || 'school',
            toUserId: notification.toUserId || null,
            message: notification.message || '',
            read: false,
            type: notification.type || 'info',
            createdAt: new Date().toISOString()
        };
        
        notifications.unshift(newNotif);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        return newNotif;
    } catch (error) {
        return null;
    }
}

/**
 * Mark notification as read
 */
export function markNotificationAsRead(notificationId) {
    try {
        const data = localStorage.getItem('notifications');
        const notifications = data ? JSON.parse(data) : [];
        const notif = notifications.find(n => n.id === notificationId);
        
        if (notif) {
            notif.read = true;
            localStorage.setItem('notifications', JSON.stringify(notifications));
            return true;
        }
        return false;
    } catch (error) {
        return false;
    }
}

/**
 * Get unread count
 */
export function getUnreadNotificationCount() {
    const notifications = getSchoolNotifications();
    return notifications.filter(n => !n.read).length;
}

// ============================================
// STATISTICS
// ============================================

/**
 * Get school statistics
 */
export function getSchoolStatistics() {
    const employees = getSchoolEmployees();
    const stavkas = getSchoolStavkas();
    const applications = getSchoolApplications();
    
    const activeStavkas = stavkas.filter(s => s.status === 'maktab_tasdiqladi');
    
    return {
        totalEmployees: employees.length,
        activeStavkas: activeStavkas.length,
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'kutilmoqda').length
    };
}

// ============================================
// LOCATION
// ============================================

/**
 * Get school location
 */
export function getSchoolLocation() {
    try {
        const schoolId = getCurrentSchoolId();
        const key = `school_location_${schoolId}`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        return null;
    }
}

/**
 * Save school location
 */
export function saveSchoolLocation(location) {
    try {
        const schoolId = getCurrentSchoolId();
        const key = `school_location_${schoolId}`;
        const locationData = {
            lat: parseFloat(location.lat) || null,
            lng: parseFloat(location.lng) || null,
            address: location.address || '',
            updatedAt: new Date().toISOString()
        };
        localStorage.setItem(key, JSON.stringify(locationData));
        return true;
    } catch (error) {
        return false;
    }
}

// ============================================
// CHAT
// ============================================

/**
 * Get chat messages
 */
export function getChatMessages(chatType) {
    try {
        const schoolId = getCurrentSchoolId();
        const key = chatType === 'admin' ? 'chat_school_admin' : 'chat_school_authority';
        const data = localStorage.getItem(key);
        const allChats = data ? JSON.parse(data) : [];
        
        const chat = allChats.find(c => c.schoolId === schoolId);
        return chat ? chat.messages : [];
    } catch (error) {
        return [];
    }
}

/**
 * Send chat message
 */
export function sendChatMessage(chatType, message) {
    try {
        const schoolId = getCurrentSchoolId();
        const key = chatType === 'admin' ? 'chat_school_admin' : 'chat_school_authority';
        const data = localStorage.getItem(key);
        const allChats = data ? JSON.parse(data) : [];
        
        let chat = allChats.find(c => c.schoolId === schoolId);
        if (!chat) {
            chat = {
                schoolId: schoolId,
                messages: []
            };
            allChats.push(chat);
        }
        
        const newMessage = {
            id: 'msg_' + Date.now(),
            senderRole: 'school',
            receiverRole: chatType === 'admin' ? 'admin' : 'authority',
            message: message,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        chat.messages.push(newMessage);
        localStorage.setItem(key, JSON.stringify(allChats));
        return newMessage;
    } catch (error) {
        return null;
    }
}

/**
 * Get unread chat count
 */
export function getUnreadChatCount(chatType) {
    const messages = getChatMessages(chatType);
    return messages.filter(m => m.receiverRole === 'school' && !m.read).length;
}

// ============================================
// UTILITIES
// ============================================

/**
 * Format currency
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('uz-UZ', {
        style: 'currency',
        currency: 'UZS',
        minimumFractionDigits: 0
    }).format(amount);
}

/**
 * Format date
 */
export function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('uz-UZ');
}

/**
 * Escape HTML
 */
export function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
