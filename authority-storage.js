import { getVacancies, getSchools } from './stavka-service.js';
import { formatCurrency, formatDate, escapeHtml } from './ui-helpers.js';

/**
 * Get all schools with real statistics
 */
export function getAllSchools() {
    const schools = getSchools();
    const allStavkas = getVacancies();
    
    // Try to get employees from localStorage
    let allEmployees = [];
    try {
        const employeesData = localStorage.getItem('employees') || localStorage.getItem('school_employees');
        if (employeesData) {
            allEmployees = JSON.parse(employeesData);
        }
    } catch (e) {
        // Ignore
    }
    
    return schools.map(school => {
        const schoolId = school.id || school.schoolId;
        const schoolEmployees = allEmployees.filter(emp => 
            (emp.schoolId === schoolId) || (emp.school && emp.school.id === schoolId)
        );
        const schoolStavkas = allStavkas.filter(vac => 
            vac.schoolId === schoolId
        );
        const activeStavkas = schoolStavkas.filter(vac => 
            vac.status === 'hokimlik_tasdiqladi' || vac.status === 'maktab_tasdiqladi'
        ).length;

        let status = 'normal';
        if (schoolEmployees.length < 10 || activeStavkas > 5) {
            status = 'warning';
        }

        return {
            id: schoolId,
            schoolId: schoolId,
            name: school.name,
            location: school.location || school.address || 'N/A',
            employeesCount: schoolEmployees.length || school.staffCount || school.teachersCount || 0,
            teachersCount: schoolEmployees.length || school.staffCount || school.teachersCount || 0,
            studentsCount: school.studentsCount || 0,
            vacantStavkas: activeStavkas,
            status: status,
        };
    });
}

export function getAuthorityEmployees() {
    const mainData = getData();
    const allEmployees = mainData.employees || [];
    const schoolProfiles = mainData.schoolProfiles || [];

    return allEmployees.map(emp => {
        const school = schoolProfiles.find(s => s.schoolId === emp.schoolId);
        return {
            ...emp,
            schoolName: school ? school.name : 'Noma\'lum maktab',
            workingDuration: calculateWorkingDuration(emp.startDate),
        };
    });
}

/**
 * Get pending vacancies (admin_yubordi status)
 */
export function getPendingVacancies() {
    return getVacancies().filter(vac => vac.status === 'admin_yubordi');
}

/**
 * Get approved vacancies
 */
export function getApprovedVacancies() {
    return getVacancies().filter(vac => vac.status === 'hokimlik_tasdiqladi');
}

/**
 * Get rejected vacancies
 */
export function getRejectedVacancies() {
    return getVacancies().filter(vac => vac.status === 'rad_etildi');
}

/**
 * Approve vacancy (compatibility function)
 */
export function approveVacancy(vacancyId, comment = '') {
    // This is handled by stavka-service.js updateVacancyStatus
    return true;
}

/**
 * Reject vacancy (compatibility function)
 */
export function rejectVacancy(vacancyId, comment = '') {
    // This is handled by stavka-service.js updateVacancyStatus
    return true;
}

/**
 * Get alerts/activity logs
 */
export function getAlerts() {
    try {
        const alertsData = localStorage.getItem('activity_logs') || localStorage.getItem('alerts');
        if (alertsData) {
            const alerts = JSON.parse(alertsData);
            return Array.isArray(alerts) ? alerts.sort((a, b) => 
                new Date(b.createdAt || b.timestamp || 0) - new Date(a.createdAt || a.timestamp || 0)
            ) : [];
        }
    } catch (e) {
        // Ignore
    }
    return [];
}

export function addActivityLog(log) {
    const mainData = getData();
    const newLog = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        ...log,
    };
    mainData.activityLogs.push(newLog);
    saveData(mainData);
}

/**
 * Chat functions for authority panel
 */
const CHAT_STORAGE_KEY = 'authority_chats';

export function getUnreadChatCount() {
    try {
        const chatsData = localStorage.getItem(CHAT_STORAGE_KEY);
        if (chatsData) {
            const chats = JSON.parse(chatsData);
            return chats.filter(chat => 
                (chat.type === 'admin_authority' || chat.type === 'school_authority') && 
                chat.receiverRole === 'authority' && 
                !chat.readStatus?.authority
            ).length;
        }
    } catch (e) {
        // Ignore
    }
    return 0;
}

export function getAdminAuthorityChat() {
    try {
        const chatsData = localStorage.getItem(CHAT_STORAGE_KEY);
        if (chatsData) {
            const chats = JSON.parse(chatsData);
            return chats.filter(chat => chat.type === 'admin_authority')
                .sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt));
        }
    } catch (e) {
        // Ignore
    }
    return [];
}

export function getSchoolAuthorityChat(schoolId) {
    try {
        const chatsData = localStorage.getItem(CHAT_STORAGE_KEY);
        if (chatsData) {
            const chats = JSON.parse(chatsData);
            return chats.filter(chat => chat.type === 'school_authority' && chat.schoolId === schoolId)
                .sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt));
        }
    } catch (e) {
        // Ignore
    }
    return [];
}

export function addChatMessage(message) {
    try {
        const chatsData = localStorage.getItem(CHAT_STORAGE_KEY);
        const chats = chatsData ? JSON.parse(chatsData) : [];
        
        const newMsg = {
            id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            readStatus: {
                'admin': false,
                'authority': false,
                'school': false,
            },
            ...message,
        };
        newMsg.readStatus[message.senderRole] = true;
        
        chats.push(newMsg);
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats));
        return newMsg;
    } catch (e) {
        return null;
    }
}

export function markChatAsRead(chatType, role, schoolId = null) {
    try {
        const chatsData = localStorage.getItem(CHAT_STORAGE_KEY);
        if (!chatsData) return;
        
        const chats = JSON.parse(chatsData);
        chats.forEach(chat => {
            if (chat.type === chatType && chat.receiverRole === role) {
                if (chatType === 'school_authority' && chat.schoolId !== schoolId) {
                    return;
                }
                if (!chat.readStatus) {
                    chat.readStatus = {};
                }
                chat.readStatus[role] = true;
            }
        });
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chats));
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Get authority statistics (REAL numbers from localStorage)
 */
export function getAuthorityStatistics() {
    const allSchools = getAllSchools();
    const allStavkas = getVacancies();
    
    // Get employees count
    let totalEmployees = 0;
    try {
        const employeesData = localStorage.getItem('employees') || localStorage.getItem('school_employees');
        if (employeesData) {
            const employees = JSON.parse(employeesData);
            totalEmployees = Array.isArray(employees) ? employees.length : 0;
        }
    } catch (e) {
        // Calculate from schools
        totalEmployees = allSchools.reduce((sum, school) => sum + (school.employeesCount || 0), 0);
    }
    
    const totalSchools = allSchools.length;
    const vacantStavkas = allStavkas.filter(vac => 
        vac.status === 'maktab_tasdiqladi'
    ).length;
    const pendingApprovals = allStavkas.filter(vac => 
        vac.status === 'admin_yubordi'
    ).length;
    
    // Today's approved/rejected
    const today = new Date().toDateString();
    const todayApproved = allStavkas.filter(vac => {
        if (vac.status === 'hokimlik_tasdiqladi' && vac.approvedByAuthorityAt) {
            return new Date(vac.approvedByAuthorityAt).toDateString() === today;
        }
        return false;
    }).length;
    
    const todayRejected = allStavkas.filter(vac => {
        if (vac.status === 'rad_etildi' && vac.rejectedAt) {
            return new Date(vac.rejectedAt).toDateString() === today;
        }
        return false;
    }).length;

    return {
        totalSchools,
        totalEmployees,
        vacantStavkas,
        pendingApprovals,
        todayApproved,
        todayRejected,
        todayActivity: todayApproved + todayRejected
    };
}

export { formatCurrency, formatDate };
