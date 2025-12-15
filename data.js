/**
 * ============================================
 * DATA SERVICE
 * Centralized localStorage management for OT_DATA
 * ============================================
 */

const STORAGE_KEY = 'OT_DATA';

/**
 * Initialize OT_DATA structure if not exists
 */
export function initializeData() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        const initialData = {
            employees: [],
            applications: [],
            vacancies: [],
            notifications: []
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    }
}

/**
 * Get all data from OT_DATA
 * @returns {Object} Data object
 */
export function getData() {
    initializeData();
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {
            employees: [],
            applications: [],
            vacancies: [],
            notifications: []
        };
    } catch (error) {
        console.error('Error loading data:', error);
        return {
            employees: [],
            applications: [],
            vacancies: [],
            notifications: []
        };
    }
}

/**
 * Save all data to OT_DATA
 * @param {Object} data - Data object
 * @returns {boolean} Success status
 */
export function saveData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving data:', error);
        return false;
    }
}

/**
 * ============================================
 * EMPLOYEES MANAGEMENT
 * ============================================
 */

export const EmployeesService = {
    /**
     * Get all employees
     * @returns {Array} Array of employees
     */
    getAll() {
        const data = getData();
        return data.employees || [];
    },

    /**
     * Add new employee
     * @param {Object} employee - Employee object
     * @returns {Object} Created employee
     */
    add(employee) {
        const data = getData();
        const newEmployee = {
            id: Date.now().toString(),
            name: employee.name || '',
            phone: employee.phone || '',
            position: employee.position || '',
            stavka: employee.stavka || '',
            createdAt: new Date().toISOString()
        };

        data.employees.push(newEmployee);
        saveData(data);
        
        return newEmployee;
    },

    /**
     * Delete employee by ID
     * @param {string} id - Employee ID
     * @returns {boolean} Success status
     */
    delete(id) {
        const data = getData();
        data.employees = data.employees.filter(emp => emp.id !== id);
        return saveData(data);
    },

    /**
     * Get employee by ID
     * @param {string} id - Employee ID
     * @returns {Object|null} Employee object or null
     */
    getById(id) {
        const employees = this.getAll();
        return employees.find(emp => emp.id === id) || null;
    }
};

/**
 * ============================================
 * VACANCIES MANAGEMENT (STAVKA)
 * ============================================
 */

export const VacanciesService = {
    /**
     * Get all vacancies
     * @returns {Array} Array of vacancies
     */
    getAll() {
        const data = getData();
        return data.vacancies || [];
    },

    /**
     * Get open vacancies
     * @returns {Array} Array of open vacancies
     */
    getOpen() {
        return this.getAll().filter(v => v.status === 'open');
    },

    /**
     * Add new vacancy
     * @param {Object} vacancy - Vacancy object
     * @returns {Object} Created vacancy
     */
    add(vacancy) {
        const data = getData();
        const newVacancy = {
            id: Date.now().toString(),
            subject: vacancy.subject || '',
            stavka: vacancy.stavka || '',
            status: vacancy.status || 'open',
            createdAt: new Date().toISOString()
        };

        data.vacancies.push(newVacancy);
        saveData(data);
        
        return newVacancy;
    },

    /**
     * Update vacancy status
     * @param {string} id - Vacancy ID
     * @param {string} status - New status (open/closed)
     * @returns {boolean} Success status
     */
    updateStatus(id, status) {
        const data = getData();
        const vacancy = data.vacancies.find(v => v.id === id);
        
        if (vacancy) {
            vacancy.status = status;
            vacancy.updatedAt = new Date().toISOString();
            return saveData(data);
        }
        
        return false;
    },

    /**
     * Get vacancy by ID
     * @param {string} id - Vacancy ID
     * @returns {Object|null} Vacancy object or null
     */
    getById(id) {
        const vacancies = this.getAll();
        return vacancies.find(v => v.id === id) || null;
    }
};

/**
 * ============================================
 * APPLICATIONS MANAGEMENT
 * ============================================
 */

export const ApplicationsService = {
    /**
     * Get all applications
     * @returns {Array} Array of applications
     */
    getAll() {
        const data = getData();
        return data.applications || [];
    },

    /**
     * Get applications by status
     * @param {string} status - Status filter
     * @returns {Array} Filtered applications
     */
    getByStatus(status) {
        return this.getAll().filter(app => app.status === status);
    },

    /**
     * Get application by ID
     * @param {string} id - Application ID
     * @returns {Object|null} Application object or null
     */
    getById(id) {
        const applications = this.getAll();
        return applications.find(app => app.id === id) || null;
    },

    /**
     * Update application status
     * @param {string} id - Application ID
     * @param {string} status - New status
     * @returns {boolean} Success status
     */
    updateStatus(id, status) {
        const data = getData();
        const application = data.applications.find(app => app.id === id);
        
        if (application) {
            application.status = status;
            application.updatedAt = new Date().toISOString();
            
            // If approved, automatically add as employee
            if (status === 'approved') {
                // Check if employee already exists
                const existingEmployee = data.employees.find(emp => 
                    emp.name === application.fullName && 
                    emp.phone === application.phone
                );
                
                if (!existingEmployee) {
                    EmployeesService.add({
                        name: application.fullName || '',
                        phone: application.phone || '',
                        position: application.position || application.subject || '',
                        stavka: application.stavka || ''
                    });
                }
            }
            
            return saveData(data);
        }
        
        return false;
    },

    /**
     * Get statistics
     * @returns {Object} Statistics object
     */
    getStats() {
        const applications = this.getAll();
        return {
            total: applications.length,
            new: applications.filter(a => a.status === 'pending' || !a.status).length,
            approved: applications.filter(a => a.status === 'approved').length,
            rejected: applications.filter(a => a.status === 'rejected').length
        };
    }
};

/**
 * ============================================
 * NOTIFICATIONS MANAGEMENT
 * ============================================
 */

export const NotificationsService = {
    /**
     * Get all notifications
     * @returns {Array} Array of notifications
     */
    getAll() {
        const data = getData();
        return data.notifications || [];
    },

    /**
     * Add new notification
     * @param {Object} notification - Notification object
     * @returns {Object} Created notification
     */
    add(notification) {
        const data = getData();
        const newNotification = {
            id: Date.now().toString(),
            type: notification.type || 'info',
            title: notification.title || 'Xabarnoma',
            message: notification.message || '',
            read: false,
            createdAt: notification.createdAt || new Date().toISOString()
        };

        data.notifications.unshift(newNotification);
        saveData(data);
        
        return newNotification;
    },

    /**
     * Mark notification as read
     * @param {string} id - Notification ID
     * @returns {boolean} Success status
     */
    markAsRead(id) {
        const data = getData();
        const notification = data.notifications.find(n => n.id === id);
        
        if (notification) {
            notification.read = true;
            return saveData(data);
        }
        
        return false;
    }
};

// Initialize on import
initializeData();

