/**
 * ============================================
 * SCHOOL CANDIDATES PAGE
 * Shows only approved candidates with interview scheduling
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { ApplicationsStorage, InterviewsStorage, NotificationsStorage } from './storage.service.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeCandidates();
});

/**
 * Initialize candidates page
 */
async function initializeCandidates() {
    // Check authentication
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadCandidates();
    initLogout();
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
 * Load and render approved candidates
 */
function loadCandidates() {
    // Get only approved applications (these are our candidates)
    const approvedApplications = ApplicationsStorage.getByStatus('approved');
    const container = document.getElementById('candidatesList');
    
    if (!container) return;
    
    if (approvedApplications.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
                <h3>Hozircha tasdiqlangan nomzodlar yo'q</h3>
                <p>Arizalar tasdiqlangandan keyin bu yerda ko'rinadi</p>
            </div>
        `;
        return;
    }
    
    // Render candidates
    container.innerHTML = approvedApplications.map(app => createCandidateCard(app)).join('');
    
    // Attach event listeners
    attachEventListeners(approvedApplications);
}

/**
 * Create candidate card HTML
 * @param {Object} application - Application object (approved candidate)
 * @returns {string} HTML string
 */
function createCandidateCard(application) {
    // Check if interview already scheduled
    const existingInterview = InterviewsStorage.getByCandidateId(application.candidateId);
    
    return `
        <div class="candidate-card" data-candidate-id="${application.candidateId}" data-application-id="${application.id}">
            <div class="candidate-header">
                <div class="candidate-info">
                    <h3>${escapeHtml(application.fullName || 'Nomzod')}</h3>
                    <p class="candidate-meta">
                        <span>Telefon: ${escapeHtml(application.phone || 'N/A')}</span>
                        <span>•</span>
                        <span>Viloyat: ${escapeHtml(application.region || 'N/A')}</span>
                        <span>•</span>
                        <span>Tajriba: ${application.experience || 0} yil</span>
                    </p>
                </div>
                <div class="candidate-status approved">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 11l3 3L22 4"></path>
                        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                    </svg>
                    <span>Tasdiqlangan</span>
                </div>
            </div>
            <div class="candidate-actions">
                ${existingInterview ? `
                    <div class="interview-scheduled">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>Suhbat belgilangan: ${new Date(existingInterview.date).toLocaleDateString('uz-UZ')} ${existingInterview.time}</span>
                    </div>
                ` : ''}
                <button class="btn-primary schedule-interview-btn" data-candidate-id="${application.candidateId}" data-application-id="${application.id}">
                    ${existingInterview ? 'Suhbatni o\'zgartirish' : 'Suhbatga chaqirish'}
                </button>
            </div>
        </div>
    `;
}

/**
 * Attach event listeners to candidate cards
 * @param {Array} candidates - Array of candidate applications
 */
function attachEventListeners(candidates) {
    candidates.forEach(candidate => {
        const scheduleBtn = document.querySelector(
            `.schedule-interview-btn[data-candidate-id="${candidate.candidateId}"]`
        );
        
        if (scheduleBtn) {
            scheduleBtn.addEventListener('click', () => {
                showInterviewModal(candidate);
            });
        }
    });
}

/**
 * Show interview scheduling modal
 * @param {Object} candidate - Candidate application object
 */
function showInterviewModal(candidate) {
    // Check for existing interview
    const existingInterview = InterviewsStorage.getByCandidateId(candidate.candidateId);
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${existingInterview ? 'Suhbatni o\'zgartirish' : 'Suhbatga chaqirish'}</h2>
                <button class="modal-close" id="modalClose">×</button>
            </div>
            <form id="interviewForm">
                <div class="form-group">
                    <label for="interviewDate">Sana</label>
                    <input type="date" id="interviewDate" name="date" 
                           value="${existingInterview?.date || ''}" required>
                </div>
                <div class="form-group">
                    <label for="interviewTime">Vaqt</label>
                    <input type="time" id="interviewTime" name="time" 
                           value="${existingInterview?.time || ''}" required>
                </div>
                <div class="form-group">
                    <label for="interviewLocation">Joy</label>
                    <input type="text" id="interviewLocation" name="location" 
                           value="${existingInterview?.location || ''}"
                           placeholder="Maktab binosi, 2-qavat, Direktor kabineti" required>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="modalCancel">Bekor qilish</button>
                    <button type="submit" class="btn-primary">Saqlash</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Set minimum date to today
    const dateInput = modal.querySelector('#interviewDate');
    if (dateInput) {
        dateInput.min = new Date().toISOString().split('T')[0];
    }
    
    // Close handlers
    const closeModal = () => modal.remove();
    modal.querySelector('#modalClose')?.addEventListener('click', closeModal);
    modal.querySelector('#modalCancel')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    // Form submit handler
    modal.querySelector('#interviewForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const interviewData = {
            date: formData.get('date'),
            time: formData.get('time'),
            location: formData.get('location')
        };
        
        // Save interview
        saveInterview(candidate, interviewData, existingInterview);
        closeModal();
    });
}

/**
 * Save interview and notify candidate
 * @param {Object} candidate - Candidate application object
 * @param {Object} interviewData - Interview data
 * @param {Object|null} existingInterview - Existing interview if updating
 */
function saveInterview(candidate, interviewData, existingInterview = null) {
    // Remove existing interview if updating
    if (existingInterview) {
        const interviews = InterviewsStorage.getAll();
        const filtered = interviews.filter(i => i.id !== existingInterview.id);
        InterviewsStorage.saveAll(filtered);
    }
    
    // Add new interview
    InterviewsStorage.add({
        candidateId: candidate.candidateId,
        applicationId: candidate.id,
        date: interviewData.date,
        time: interviewData.time,
        location: interviewData.location,
        status: 'scheduled'
    });
    
    // Update application status to interview
    ApplicationsStorage.updateStatus(candidate.id, 'interview');
    
    // Create notification for candidate
    NotificationsStorage.add({
        candidateId: candidate.candidateId,
        type: 'info',
        title: existingInterview ? 'Suhbat o\'zgartirildi' : 'Suhbatga chaqirildingiz',
        message: `Suhbat sanasi: ${interviewData.date}, vaqti: ${interviewData.time}, joyi: ${interviewData.location}`,
        createdAt: new Date().toISOString()
    });
    
    // Re-render UI
    loadCandidates();
    showSuccessMessage(existingInterview ? 'Suhbat muvaffaqiyatli o\'zgartirildi!' : 'Suhbat muvaffaqiyatli belgilandi!');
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
 * Show success message toast
 * @param {string} message - Message text
 */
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
        <div class="toast-message">${escapeHtml(message)}</div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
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



