// ============================================
// INTERVIEWS PAGE SCRIPT
// ============================================

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { addNotification } from './notifications.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeInterviews();
});

async function initializeInterviews() {
    if (!requireAuth()) {
        return;
    }

    if (!requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadInterviews();
    initLogout();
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

function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
}

function initUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userAvatar) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('active');
        });
    }
    
    document.addEventListener('click', (e) => {
        if (!userMenu.contains(e.target)) {
            userMenu.classList.remove('active');
        }
    });
}

function getInterviews() {
    try {
        const data = localStorage.getItem('candidate_interviews');
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading interviews:', error);
        return [];
    }
}

function saveInterviews(interviews) {
    try {
        localStorage.setItem('candidate_interviews', JSON.stringify(interviews));
        return true;
    } catch (error) {
        console.error('Error saving interviews:', error);
        return false;
    }
}

function loadInterviews() {
    const interviews = getInterviews();
    const container = document.getElementById('interviewsList');
    
    if (!container) return;
    
    if (interviews.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <h3>Hozircha suhbatlar yo'q</h3>
                <p>Nomzodlar uchun suhbat belgilang</p>
            </div>
        `;
        return;
    }
    
    // Sort by date
    const sorted = [...interviews].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    container.innerHTML = sorted.map(interview => createInterviewCard(interview)).join('');
    
    // Add event listeners
    sorted.forEach(interview => {
        const card = document.querySelector(`[data-interview-id="${interview.id}"]`);
        if (card) {
            const statusSelect = card.querySelector('.interview-status-select');
            if (statusSelect) {
                statusSelect.addEventListener('change', (e) => {
                    updateInterviewStatus(interview.id, e.target.value);
                });
            }
        }
    });
}

function createInterviewCard(interview) {
    const statusConfig = {
        'belgilangan': { class: 'scheduled', text: 'Belgilangan', icon: 'calendar' },
        'o\'tkazildi': { class: 'completed', text: 'O\'tkazildi', icon: 'check' },
        'kutilmoqda': { class: 'pending', text: 'Kutilmoqda', icon: 'clock' }
    };
    
    const status = statusConfig[interview.status] || statusConfig['belgilangan'];
    const interviewDate = new Date(interview.date).toLocaleDateString('uz-UZ', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    return `
        <div class="interview-card ${status.class}" data-interview-id="${interview.id}">
            <div class="interview-header">
                <div class="interview-candidate">
                    <h3>${interview.position || 'Lavozim'}</h3>
                    <p class="interview-school">${interview.school || 'Maktab'}</p>
                </div>
                <div class="interview-status-badge ${status.class}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${getStatusIcon(status.icon)}
                    </svg>
                    <span>${status.text}</span>
                </div>
            </div>
            <div class="interview-details">
                <div class="interview-detail-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <div>
                        <span class="detail-label">Sana va vaqt:</span>
                        <span class="detail-value">${interviewDate}, ${interview.time}</span>
                    </div>
                </div>
                <div class="interview-detail-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <div>
                        <span class="detail-label">Joy:</span>
                        <span class="detail-value">${interview.location}</span>
                    </div>
                </div>
            </div>
            <div class="interview-actions">
                <select class="interview-status-select" value="${interview.status}">
                    <option value="belgilangan" ${interview.status === 'belgilangan' ? 'selected' : ''}>Belgilangan</option>
                    <option value="o\'tkazildi" ${interview.status === 'o\'tkazildi' ? 'selected' : ''}>O'tkazildi</option>
                    <option value="kutilmoqda" ${interview.status === 'kutilmoqda' ? 'selected' : ''}>Kutilmoqda</option>
                </select>
            </div>
        </div>
    `;
}

function getStatusIcon(type) {
    const icons = {
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
        check: '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>',
        clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>'
    };
    return icons[type] || icons.calendar;
}

function updateInterviewStatus(interviewId, newStatus) {
    const interviews = getInterviews();
    const interview = interviews.find(i => i.id === interviewId);
    
    if (interview) {
        interview.status = newStatus;
        interview.updatedAt = new Date().toISOString();
        saveInterviews(interviews);
        
        // Add notification
        addNotification({
            type: 'info',
            title: 'Suhbat holati yangilandi',
            message: `Suhbat holati "${newStatus}" ga o'zgartirildi`,
            createdAt: new Date().toISOString()
        });
        
        // Update candidate notification
        addCandidateNotificationForInterview(interviewId, newStatus);
        
        loadInterviews();
        showSuccessMessage('Suhbat holati yangilandi!');
    }
}

function addCandidateNotificationForInterview(interviewId, status) {
    const interviews = getInterviews();
    const interview = interviews.find(i => i.id === interviewId);
    
    if (!interview) return;
    
    const candidateNotifications = JSON.parse(localStorage.getItem('candidate_notifications') || '[]');
    const statusMessages = {
        'belgilangan': 'Suhbat belgilandi',
        'o\'tkazildi': 'Suhbat o\'tkazildi',
        'kutilmoqda': 'Suhbat kutilmoqda'
    };
    
    const notification = {
        id: Date.now().toString(),
        type: 'info',
        title: statusMessages[status] || 'Suhbat holati o\'zgardi',
        message: `Suhbat holati yangilandi: ${status}`,
        read: false,
        createdAt: new Date().toISOString()
    };
    
    candidateNotifications.unshift(notification);
    localStorage.setItem('candidate_notifications', JSON.stringify(candidateNotifications));
}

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

function showSuccessMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
        <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
        </div>
        <div class="toast-message">${message}</div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

