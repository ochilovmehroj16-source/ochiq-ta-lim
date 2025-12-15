/**
 * ============================================
 * STORAGE SERVICE
 * Centralized localStorage management for School Panel
 * ============================================
 */

/**
 * Applications Storage
 */
export const ApplicationsStorage = {
    /**
     * Get all applications from localStorage
     * @returns {Array} Array of application objects
     */
    getAll() {
        try {
            const data = localStorage.getItem('applications');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading applications:', error);
            return [];
        }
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
     * Get applications by status
     * @param {string} status - Status filter (pending, approved, rejected, interview)
     * @returns {Array} Filtered applications
     */
    getByStatus(status) {
        const applications = this.getAll();
        return applications.filter(app => app.status === status);
    },

    /**
     * Save all applications to localStorage
     * @param {Array} applications - Array of applications
     * @returns {boolean} Success status
     */
    saveAll(applications) {
        try {
            localStorage.setItem('applications', JSON.stringify(applications));
            return true;
        } catch (error) {
            console.error('Error saving applications:', error);
            return false;
        }
    },

    /**
     * Update application status
     * @param {string} id - Application ID
     * @param {string} status - New status (pending, approved, rejected, interview)
     * @returns {boolean} Success status
     */
    updateStatus(id, status) {
        const applications = this.getAll();
        const application = applications.find(app => app.id === id);
        
        if (!application) {
            console.error('Application not found:', id);
            return false;
        }

        application.status = status;
        application.updatedAt = new Date().toISOString();
        
        return this.saveAll(applications);
    },

    /**
     * Get statistics
     * @returns {Object} Statistics object
     */
    getStats() {
        const applications = this.getAll();
        return {
            total: applications.length,
            pending: applications.filter(a => a.status === 'pending').length,
            approved: applications.filter(a => a.status === 'approved').length,
            rejected: applications.filter(a => a.status === 'rejected').length,
            interview: applications.filter(a => a.status === 'interview').length
        };
    }
};

/**
 * Notifications Storage
 */
export const NotificationsStorage = {
    /**
     * Get all notifications
     * @returns {Array} Array of notification objects
     */
    getAll() {
        try {
            const data = localStorage.getItem('notifications');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading notifications:', error);
            return [];
        }
    },

    /**
     * Add new notification
     * @param {Object} notification - Notification object
     * @returns {Object} Created notification
     */
    add(notification) {
        const notifications = this.getAll();
        const newNotification = {
            id: Date.now().toString(),
            candidateId: notification.candidateId || null,
            type: notification.type || 'info',
            title: notification.title || 'Xabarnoma',
            message: notification.message || '',
            read: false,
            createdAt: notification.createdAt || new Date().toISOString()
        };

        notifications.unshift(newNotification);
        this.saveAll(notifications);
        
        return newNotification;
    },

    /**
     * Save all notifications
     * @param {Array} notifications - Array of notifications
     * @returns {boolean} Success status
     */
    saveAll(notifications) {
        try {
            localStorage.setItem('notifications', JSON.stringify(notifications));
            return true;
        } catch (error) {
            console.error('Error saving notifications:', error);
            return false;
        }
    },

    /**
     * Mark notification as read
     * @param {string} id - Notification ID
     * @returns {boolean} Success status
     */
    markAsRead(id) {
        const notifications = this.getAll();
        const notification = notifications.find(n => n.id === id);
        
        if (notification) {
            notification.read = true;
            return this.saveAll(notifications);
        }
        
        return false;
    }
};

/**
 * Interviews Storage
 */
export const InterviewsStorage = {
    /**
     * Get all interviews
     * @returns {Array} Array of interview objects
     */
    getAll() {
        try {
            const data = localStorage.getItem('interviews');
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading interviews:', error);
            return [];
        }
    },

    /**
     * Add new interview
     * @param {Object} interview - Interview object
     * @returns {Object} Created interview
     */
    add(interview) {
        const interviews = this.getAll();
        const newInterview = {
            id: Date.now().toString(),
            candidateId: interview.candidateId,
            applicationId: interview.applicationId || null,
            date: interview.date,
            time: interview.time,
            location: interview.location,
            status: interview.status || 'scheduled',
            createdAt: new Date().toISOString()
        };

        interviews.push(newInterview);
        this.saveAll(interviews);
        
        return newInterview;
    },

    /**
     * Save all interviews
     * @param {Array} interviews - Array of interviews
     * @returns {boolean} Success status
     */
    saveAll(interviews) {
        try {
            localStorage.setItem('interviews', JSON.stringify(interviews));
            return true;
        } catch (error) {
            console.error('Error saving interviews:', error);
            return false;
        }
    },

    /**
     * Get interview by candidate ID
     * @param {string} candidateId - Candidate ID
     * @returns {Object|null} Interview object or null
     */
    getByCandidateId(candidateId) {
        const interviews = this.getAll();
        return interviews.find(i => i.candidateId === candidateId) || null;
    }
};



