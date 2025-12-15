/**
 * ============================================
 * LOCAL DATABASE (Fake Backend)
 * Centralized localStorage management for OchiqTalim
 * ============================================
 */

const DB_KEY = 'OT_DATABASE';

/**
 * Initialize database structure
 */
function initDatabase() {
    if (!localStorage.getItem(DB_KEY)) {
        const db = {
            employees: [],
            vacancies: [],
            salaries: [],
            studentsCount: {},
            schoolLocation: {},
            chats: {
                school_admin: {},
                school_authority: {}
            },
            activityLogs: []
        };
        localStorage.setItem(DB_KEY, JSON.stringify(db));
    }
}

/**
 * Get database
 * @returns {Object} Database object
 */
function getDatabase() {
    initDatabase();
    try {
        return JSON.parse(localStorage.getItem(DB_KEY));
    } catch (error) {
        console.error('Error loading database:', error);
        initDatabase();
        return JSON.parse(localStorage.getItem(DB_KEY));
    }
}

/**
 * Save database
 * @param {Object} db - Database object
 * @returns {boolean} Success status
 */
function saveDatabase(db) {
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        return true;
    } catch (error) {
        console.error('Error saving database:', error);
        return false;
    }
}

/**
 * Get current school ID
 * @returns {string} School ID
 */
function getCurrentSchoolId() {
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
// EMPLOYEES MANAGEMENT
// ============================================

/**
 * Get all employees for current school
 * @returns {Array} Array of employees
 */
export function getEmployees() {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    return db.employees.filter(emp => emp.schoolId === schoolId);
}

/**
 * Get all employees (for admin/authority)
 * @returns {Array} Array of all employees
 */
export function getAllEmployees() {
    const db = getDatabase();
    return db.employees;
}

/**
 * Add employee
 * @param {Object} employee - Employee object
 * @returns {Object} Created employee
 */
export function addEmployee(employee) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    const newEmployee = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        schoolId: schoolId,
        fullname: employee.fullname || '',
        role: employee.role || 'teacher',
        salary: parseFloat(employee.salary) || 0,
        stavka: parseFloat(employee.stavka) || 1.0,
        startDate: employee.startDate || new Date().toISOString().split('T')[0],
        status: employee.status || 'active',
        createdAt: new Date().toISOString()
    };
    
    db.employees.push(newEmployee);
    saveDatabase(db);
    
    // Log activity
    logActivity('employee_added', { employeeId: newEmployee.id, fullname: newEmployee.fullname });
    
    return newEmployee;
}

/**
 * Update employee
 * @param {string} employeeId - Employee ID
 * @param {Object} updates - Employee updates
 * @returns {boolean} Success status
 */
export function updateEmployee(employeeId, updates) {
    const db = getDatabase();
    const employee = db.employees.find(emp => emp.id === employeeId);
    
    if (employee) {
        Object.assign(employee, updates);
        employee.updatedAt = new Date().toISOString();
        saveDatabase(db);
        
        logActivity('employee_updated', { employeeId, fullname: employee.fullname });
        return true;
    }
    
    return false;
}

/**
 * Delete employee
 * @param {string} employeeId - Employee ID
 * @returns {boolean} Success status
 */
export function deleteEmployee(employeeId) {
    const db = getDatabase();
    const employee = db.employees.find(emp => emp.id === employeeId);
    const index = db.employees.findIndex(emp => emp.id === employeeId);
    
    if (index >= 0) {
        db.employees.splice(index, 1);
        saveDatabase(db);
        
        if (employee) {
            logActivity('employee_deleted', { employeeId, fullname: employee.fullname });
        }
        return true;
    }
    
    return false;
}

/**
 * Calculate total salary budget
 * @returns {number} Total monthly salary
 */
export function calculateTotalSalary() {
    const employees = getEmployees();
    return employees
        .filter(emp => emp.status === 'active')
        .reduce((total, emp) => total + (emp.salary || 0), 0);
}

// ============================================
// VACANCIES MANAGEMENT
// ============================================

/**
 * Get vacancies for current school
 * @returns {Array} Array of vacancies
 */
export function getVacancies() {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    return db.vacancies.filter(v => v.schoolId === schoolId);
}

/**
 * Get all vacancies (for admin/authority)
 * @returns {Array} Array of all vacancies
 */
export function getAllVacancies() {
    const db = getDatabase();
    return db.vacancies;
}

/**
 * Add vacancy
 * @param {Object} vacancy - Vacancy object
 * @returns {Object} Created vacancy
 */
export function addVacancy(vacancy) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    const newVacancy = {
        vacancyId: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        schoolId: schoolId,
        position: vacancy.position || '',
        requiredStavka: parseFloat(vacancy.requiredStavka) || 1.0,
        salary: parseFloat(vacancy.salary) || 0,
        status: vacancy.status || 'draft',
        createdAt: new Date().toISOString()
    };
    
    db.vacancies.push(newVacancy);
    saveDatabase(db);
    
    logActivity('vacancy_created', { vacancyId: newVacancy.vacancyId, position: newVacancy.position });
    
    return newVacancy;
}

/**
 * Update vacancy status
 * @param {string} vacancyId - Vacancy ID
 * @param {string} status - New status
 * @returns {boolean} Success status
 */
export function updateVacancyStatus(vacancyId, status) {
    const db = getDatabase();
    const vacancy = db.vacancies.find(v => v.vacancyId === vacancyId);
    
    if (vacancy) {
        vacancy.status = status;
        vacancy.updatedAt = new Date().toISOString();
        saveDatabase(db);
        
        logActivity('vacancy_status_updated', { vacancyId, status, position: vacancy.position });
        return true;
    }
    
    return false;
}

/**
 * Get vacancies by status
 * @param {string} status - Status filter
 * @returns {Array} Filtered vacancies
 */
export function getVacanciesByStatus(status) {
    const vacancies = getVacancies();
    return vacancies.filter(v => v.status === status);
}

// ============================================
// STUDENTS COUNT
// ============================================

/**
 * Get students count for current school
 * @returns {Object} Students count object
 */
export function getStudentsCount() {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    if (!db.studentsCount[schoolId]) {
        db.studentsCount[schoolId] = {
            total: 0,
            boys: 0,
            girls: 0,
            lastUpdated: new Date().toISOString()
        };
        saveDatabase(db);
    }
    
    return db.studentsCount[schoolId];
}

/**
 * Update students count
 * @param {Object} count - Students count object
 * @returns {boolean} Success status
 */
export function updateStudentsCount(count) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    db.studentsCount[schoolId] = {
        total: parseInt(count.total) || 0,
        boys: parseInt(count.boys) || 0,
        girls: parseInt(count.girls) || 0,
        lastUpdated: new Date().toISOString()
    };
    
    saveDatabase(db);
    logActivity('students_count_updated', { total: db.studentsCount[schoolId].total });
    
    return true;
}

// ============================================
// SCHOOL LOCATION
// ============================================

/**
 * Get school location
 * @returns {Object} Location object
 */
export function getSchoolLocation() {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    if (!db.schoolLocation[schoolId]) {
        db.schoolLocation[schoolId] = {
            latitude: null,
            longitude: null,
            address: '',
            updatedAt: new Date().toISOString()
        };
        saveDatabase(db);
    }
    
    return db.schoolLocation[schoolId];
}

/**
 * Update school location
 * @param {Object} location - Location object
 * @returns {boolean} Success status
 */
export function updateSchoolLocation(location) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    db.schoolLocation[schoolId] = {
        latitude: parseFloat(location.latitude) || null,
        longitude: parseFloat(location.longitude) || null,
        address: location.address || '',
        updatedAt: new Date().toISOString()
    };
    
    saveDatabase(db);
    logActivity('school_location_updated', { schoolId });
    
    return true;
}

// ============================================
// CHAT SYSTEM
// ============================================

/**
 * Get chat messages
 * @param {string} chatType - 'school_admin' or 'school_authority'
 * @returns {Array} Array of messages
 */
export function getChatMessages(chatType) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    const chatKey = chatType === 'admin' ? 'school_admin' : 'school_authority';
    
    if (!db.chats[chatKey][schoolId]) {
        db.chats[chatKey][schoolId] = [];
        saveDatabase(db);
    }
    
    return db.chats[chatKey][schoolId] || [];
}

/**
 * Send chat message
 * @param {string} chatType - 'admin' or 'authority'
 * @param {string} message - Message text
 * @param {string} senderRole - Sender role
 * @param {string} receiverRole - Receiver role
 * @returns {Object} Created message
 */
export function sendChatMessage(chatType, message, senderRole = 'school', receiverRole) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    const chatKey = chatType === 'admin' ? 'school_admin' : 'school_authority';
    
    if (!db.chats[chatKey][schoolId]) {
        db.chats[chatKey][schoolId] = [];
    }
    
    const newMessage = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        senderRole: senderRole,
        receiverRole: receiverRole || (chatType === 'admin' ? 'admin' : 'authority'),
        message: message,
        timestamp: new Date().toISOString(),
        readStatus: false
    };
    
    db.chats[chatKey][schoolId].push(newMessage);
    saveDatabase(db);
    
    logActivity('chat_message_sent', { chatType, senderRole });
    
    return newMessage;
}

/**
 * Mark chat messages as read
 * @param {string} chatType - 'admin' or 'authority'
 * @returns {boolean} Success status
 */
export function markChatAsRead(chatType) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    const chatKey = chatType === 'admin' ? 'school_admin' : 'school_authority';
    
    if (db.chats[chatKey][schoolId]) {
        db.chats[chatKey][schoolId].forEach(msg => {
            if (msg.receiverRole === 'school') {
                msg.readStatus = true;
            }
        });
        saveDatabase(db);
        return true;
    }
    
    return false;
}

/**
 * Get unread messages count
 * @param {string} chatType - 'admin' or 'authority'
 * @returns {number} Unread count
 */
export function getUnreadChatCount(chatType) {
    const messages = getChatMessages(chatType);
    return messages.filter(msg => msg.receiverRole === 'school' && !msg.readStatus).length;
}

// ============================================
// ACTIVITY LOGS
// ============================================

/**
 * Log activity
 * @param {string} action - Action type
 * @param {Object} data - Activity data
 */
function logActivity(action, data = {}) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    const log = {
        id: Date.now().toString(),
        schoolId: schoolId,
        action: action,
        data: data,
        timestamp: new Date().toISOString()
    };
    
    db.activityLogs.unshift(log);
    
    // Keep only last 1000 logs
    if (db.activityLogs.length > 1000) {
        db.activityLogs = db.activityLogs.slice(0, 1000);
    }
    
    saveDatabase(db);
}

/**
 * Get activity logs for current school
 * @param {number} limit - Limit results
 * @returns {Array} Array of logs
 */
export function getActivityLogs(limit = 50) {
    const db = getDatabase();
    const schoolId = getCurrentSchoolId();
    
    return db.activityLogs
        .filter(log => log.schoolId === schoolId)
        .slice(0, limit);
}

// ============================================
// STATISTICS
// ============================================

/**
 * Get statistics for current school
 * @returns {Object} Statistics object
 */
export function getStatistics() {
    const employees = getEmployees();
    const vacancies = getVacancies();
    const students = getStudentsCount();
    const totalSalary = calculateTotalSalary();
    
    return {
        totalEmployees: employees.length,
        activeEmployees: employees.filter(e => e.status === 'active').length,
        totalVacancies: vacancies.length,
        publishedVacancies: vacancies.filter(v => v.status === 'published').length,
        pendingVacancies: vacancies.filter(v => 
            v.status === 'sent_to_authority' || v.status === 'approved_by_authority'
        ).length,
        totalStudents: students.total || 0,
        boys: students.boys || 0,
        girls: students.girls || 0,
        totalSalary: totalSalary
    };
}

// Initialize database on load
initDatabase();

