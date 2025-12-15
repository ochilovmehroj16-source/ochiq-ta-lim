// ============================================
// CANDIDATES MANAGEMENT PAGE SCRIPT
// ============================================

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { addNotification } from './notifications.js';

const STORAGE_KEY = 'school_candidates';

document.addEventListener('DOMContentLoaded', () => {
    initializeCandidates();
});

async function initializeCandidates() {
    if (!requireAuth()) {
        return;
    }

    if (!requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadCandidates();
    initFilters();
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

function getCandidates() {
    try {
        // Get candidates from candidate_applications
        const applications = JSON.parse(localStorage.getItem('candidate_applications') || '[]');
        const profile = JSON.parse(localStorage.getItem('candidate_profile') || '{}');
        
        // Convert applications to candidates with unique IDs
        const candidatesMap = new Map();
        
        applications.forEach(app => {
            const candidateId = app.candidateId || app.id;
            if (!candidatesMap.has(candidateId)) {
                candidatesMap.set(candidateId, {
                    id: candidateId,
                    fullName: profile?.firstName && profile?.lastName ? `${profile.firstName} ${profile.lastName}` : (app.fullName || app.position || 'Nomzod'),
                    specialization: app.specialization || app.position || 'Mutaxassislik',
                    experience: profile?.experience || app.experience || 0,
                    status: app.status || 'kutilmoqda',
                    applicationId: app.id,
                    createdAt: app.createdAt,
                    school: app.school || 'Maktab',
                    phone: profile?.phone || '',
                    address: profile?.address || ''
                });
            }
        });
        
        return Array.from(candidatesMap.values());
    } catch (error) {
        console.error('Error loading candidates:', error);
        return [];
    }
}

function saveCandidateStatus(candidateId, status, additionalData = {}) {
    try {
        const applications = JSON.parse(localStorage.getItem('candidate_applications') || '[]');
        const application = applications.find(app => (app.candidateId || app.id) === candidateId);
        
        if (application) {
            application.status = status;
            application.updatedAt = new Date().toISOString();
            Object.assign(application, additionalData);
            
            localStorage.setItem('candidate_applications', JSON.stringify(applications));
            
            // Add notification to candidate
            addCandidateNotification(candidateId, status, additionalData);
            
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error saving candidate status:', error);
        return false;
    }
}

function addCandidateNotification(candidateId, status, data = {}) {
    // Add notification to candidate's notification list
    const candidateNotifications = JSON.parse(localStorage.getItem('candidate_notifications') || '[]');
    
    const statusMessages = {
        'ko\'rib chiqildi': 'Arizangiz ko\'rib chiqildi',
        'suhbatga chaqirildi': `Suhbatga chaqirildingiz: ${data.interviewDate || ''} ${data.interviewTime || ''}`,
        'tasdiqlandi': 'Arizangiz tasdiqlandi!',
        'rad etildi': 'Arizangiz rad etildi'
    };
    
    const notification = {
        id: Date.now().toString(),
        type: status === 'tasdiqlandi' ? 'success' : status === 'rad etildi' ? 'error' : 'info',
        title: statusMessages[status] || 'Ariza holati o\'zgardi',
        message: data.message || '',
        read: false,
        createdAt: new Date().toISOString()
    };
    
    candidateNotifications.unshift(notification);
    localStorage.setItem('candidate_notifications', JSON.stringify(candidateNotifications));
}

function loadCandidates() {
    const candidates = getCandidates();
    const container = document.getElementById('candidatesList');
    
    if (!container) return;
    
    if (candidates.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
                <h3>Hozircha nomzodlar yo'q</h3>
                <p>Nomzodlar ariza berganidan keyin bu yerda ko'rinadi</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = candidates.map(candidate => createCandidateCard(candidate)).join('');
    
    // Add event listeners
    candidates.forEach(candidate => {
        const card = document.querySelector(`[data-candidate-id="${candidate.id}"]`);
        if (card) {
            const viewBtn = card.querySelector('.view-candidate-btn');
            const markReviewedBtn = card.querySelector('.mark-reviewed-btn');
            const scheduleInterviewBtn = card.querySelector('.schedule-interview-btn');
            const approveBtn = card.querySelector('.approve-btn');
            const rejectBtn = card.querySelector('.reject-btn');
            const deleteBtn = card.querySelector('.delete-candidate-btn');
            
            if (viewBtn) viewBtn.addEventListener('click', () => showCandidateModal(candidate));
            if (markReviewedBtn) markReviewedBtn.addEventListener('click', () => markAsReviewed(candidate.id));
            if (scheduleInterviewBtn) scheduleInterviewBtn.addEventListener('click', () => showInterviewModal(candidate));
            if (approveBtn) approveBtn.addEventListener('click', () => approveCandidate(candidate.id));
            if (rejectBtn) rejectBtn.addEventListener('click', () => rejectCandidate(candidate.id));
            if (deleteBtn) deleteBtn.addEventListener('click', () => deleteCandidate(candidate.id));
        }
    });
}

function createCandidateCard(candidate) {
    const statusConfig = {
        'kutilmoqda': { class: 'pending', text: 'Kutilmoqda', icon: 'clock' },
        'ko\'rib chiqildi': { class: 'reviewed', text: 'Ko\'rib chiqildi', icon: 'eye' },
        'suhbatga chaqirildi': { class: 'interview', text: 'Suhbatga chaqirildi', icon: 'calendar' },
        'tasdiqlandi': { class: 'approved', text: 'Tasdiqlandi', icon: 'check' },
        'rad etildi': { class: 'rejected', text: 'Rad etildi', icon: 'x' }
    };
    
    const status = statusConfig[candidate.status] || statusConfig['kutilmoqda'];
    
    return `
        <div class="candidate-card" data-candidate-id="${candidate.id}">
            <div class="candidate-header">
                <div class="candidate-info">
                    <h3>${candidate.fullName}</h3>
                    <p class="candidate-specialization">${candidate.specialization}</p>
                    <div class="candidate-meta">
                        <span>Tajriba: ${candidate.experience} yil</span>
                    </div>
                </div>
                <div class="candidate-status ${status.class}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${getStatusIcon(status.icon)}
                    </svg>
                    <span>${status.text}</span>
                </div>
            </div>
            <div class="candidate-actions">
                <button class="btn-secondary view-candidate-btn">Ma'lumotlar</button>
                ${candidate.status === 'kutilmoqda' ? '<button class="btn-info mark-reviewed-btn">Ko\'rib chiqildi</button>' : ''}
                ${candidate.status !== 'tasdiqlandi' && candidate.status !== 'rad etildi' ? '<button class="btn-primary schedule-interview-btn">Suhbatga chaqirish</button>' : ''}
                ${candidate.status !== 'tasdiqlandi' && candidate.status !== 'rad etildi' ? '<button class="btn-success approve-btn">Tasdiqlash</button>' : ''}
                ${candidate.status !== 'rad etildi' ? '<button class="btn-danger reject-btn">Rad etish</button>' : ''}
                <button class="btn-danger delete-candidate-btn">O'chirish</button>
            </div>
        </div>
    `;
}

function getStatusIcon(type) {
    const icons = {
        clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
        eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>',
        check: '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>',
        x: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
    };
    return icons[type] || icons.clock;
}

function showCandidateModal(candidate) {
    // Get candidate profile data
    const profile = getCandidateProfile(candidate.id);
    const application = getCandidateApplication(candidate.id);
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h2>Nomzod ma'lumotlari</h2>
                <button class="modal-close" id="modalClose">×</button>
            </div>
            <div class="modal-body">
                <div class="candidate-details">
                    <div class="detail-section">
                        <h3>Shaxsiy ma'lumotlar</h3>
                        <div class="detail-row">
                            <span class="detail-label">F.I.Sh:</span>
                            <span class="detail-value">${profile?.firstName && profile?.lastName ? `${profile.firstName} ${profile.lastName}` : candidate.fullName}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Telefon:</span>
                            <span class="detail-value">${profile?.phone || 'Ko\'rsatilmagan'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Manzil:</span>
                            <span class="detail-value">${profile?.address || 'Ko\'rsatilmagan'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Tajriba:</span>
                            <span class="detail-value">${profile?.experience || candidate.experience || 0} yil</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h3>Ariza ma'lumotlari</h3>
                        <div class="detail-row">
                            <span class="detail-label">Lavozim:</span>
                            <span class="detail-value">${application?.position || candidate.specialization}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Maktab:</span>
                            <span class="detail-value">${application?.school || 'Maktab'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Holat:</span>
                            <span class="detail-value">${candidate.status}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Yuborilgan sana:</span>
                            <span class="detail-value">${application?.createdAt ? new Date(application.createdAt).toLocaleString('uz-UZ') : 'N/A'}</span>
                        </div>
                        ${application?.notes ? `
                            <div class="detail-row">
                                <span class="detail-label">Izoh:</span>
                                <span class="detail-value">${application.notes}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" id="modalCancel">Yopish</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('modalClose')?.addEventListener('click', () => modal.remove());
    document.getElementById('modalCancel')?.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

function getCandidateProfile(candidateId) {
    try {
        const profile = JSON.parse(localStorage.getItem('candidate_profile') || '{}');
        return profile || null;
    } catch (error) {
        return null;
    }
}

function getCandidateApplication(candidateId) {
    try {
        const applications = JSON.parse(localStorage.getItem('candidate_applications') || '[]');
        return applications.find(app => (app.candidateId || app.id) === candidateId) || null;
    } catch (error) {
        return null;
    }
}

function markAsReviewed(candidateId) {
    if (saveCandidateStatus(candidateId, 'ko\'rib chiqildi')) {
        loadCandidates();
        addNotification({
            type: 'info',
            title: 'Nomzod ko\'rib chiqildi',
            message: 'Nomzod holati yangilandi',
            createdAt: new Date().toISOString()
        });
        showSuccessMessage('Nomzod ko\'rib chiqildi deb belgilandi!');
    }
}

function showInterviewModal(candidate) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Suhbatga chaqirish</h2>
                <button class="modal-close" id="modalClose">×</button>
            </div>
            <form id="interviewForm">
                <div class="form-group">
                    <label for="interviewDate">Sana</label>
                    <input type="date" id="interviewDate" name="interviewDate" required>
                </div>
                <div class="form-group">
                    <label for="interviewTime">Vaqt</label>
                    <input type="time" id="interviewTime" name="interviewTime" required>
                </div>
                <div class="form-group">
                    <label for="interviewLocation">Joy</label>
                    <input type="text" id="interviewLocation" name="interviewLocation" placeholder="Maktab binosi, 2-qavat" required>
                </div>
                <div class="form-group">
                    <label for="interviewNotes">Qo'shimcha ma'lumot (ixtiyoriy)</label>
                    <textarea id="interviewNotes" name="interviewNotes" rows="3"></textarea>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="modalCancel">Bekor qilish</button>
                    <button type="submit" class="btn-primary">Saqlash</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('modalClose')?.addEventListener('click', () => modal.remove());
    document.getElementById('modalCancel')?.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
    
    document.getElementById('interviewForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const interviewData = {
            interviewDate: formData.get('interviewDate'),
            interviewTime: formData.get('interviewTime'),
            interviewLocation: formData.get('interviewLocation'),
            interviewNotes: formData.get('interviewNotes')
        };
        
        if (saveCandidateStatus(candidate.id, 'suhbatga chaqirildi', interviewData)) {
            // Save interview to candidate_interviews
            saveInterviewToCandidate(candidate.id, interviewData);
            
            loadCandidates();
            modal.remove();
            addNotification({
                type: 'info',
                title: 'Suhbat belgilandi',
                message: `${candidate.fullName} uchun suhbat belgilandi`,
                createdAt: new Date().toISOString()
            });
            showSuccessMessage('Suhbat muvaffaqiyatli belgilandi!');
        }
    });
}

function saveInterviewToCandidate(candidateId, interviewData) {
    try {
        const interviews = JSON.parse(localStorage.getItem('candidate_interviews') || '[]');
        const newInterview = {
            id: Date.now().toString(),
            candidateId: candidateId,
            school: 'Maktab',
            position: 'Lavozim',
            date: interviewData.interviewDate,
            time: interviewData.interviewTime,
            location: interviewData.interviewLocation,
            status: 'belgilangan',
            createdAt: new Date().toISOString()
        };
        
        interviews.push(newInterview);
        localStorage.setItem('candidate_interviews', JSON.stringify(interviews));
    } catch (error) {
        console.error('Error saving interview:', error);
    }
}

function approveCandidate(candidateId) {
    if (confirm('Nomzodni tasdiqlashni xohlaysizmi?')) {
        if (saveCandidateStatus(candidateId, 'tasdiqlandi', { message: 'Arizangiz tasdiqlandi!' })) {
            loadCandidates();
            addNotification({
                type: 'success',
                title: 'Nomzod tasdiqlandi',
                message: 'Nomzod muvaffaqiyatli tasdiqlandi',
                createdAt: new Date().toISOString()
            });
            showSuccessMessage('Nomzod tasdiqlandi!');
        }
    }
}

function rejectCandidate(candidateId) {
    const reason = prompt('Rad etish sababini kiriting (ixtiyoriy):');
    if (saveCandidateStatus(candidateId, 'rad etildi', { message: reason || 'Arizangiz rad etildi' })) {
        loadCandidates();
        addNotification({
            type: 'warning',
            title: 'Nomzod rad etildi',
            message: 'Nomzod rad etildi',
            createdAt: new Date().toISOString()
        });
        showSuccessMessage('Nomzod rad etildi!');
    }
}

function deleteCandidate(candidateId) {
    if (!confirm('Nomzodni o\'chirishni xohlaysizmi?')) {
        return;
    }
    
    try {
        const applications = JSON.parse(localStorage.getItem('candidate_applications') || '[]');
        const filtered = applications.filter(app => (app.candidateId || app.id) !== candidateId);
        localStorage.setItem('candidate_applications', JSON.stringify(filtered));
        
        loadCandidates();
        showSuccessMessage('Nomzod o\'chirildi!');
    } catch (error) {
        console.error('Error deleting candidate:', error);
        showErrorMessage('Xatolik yuz berdi!');
    }
}

function initFilters() {
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            filterCandidates();
        });
    }
}

function filterCandidates() {
    const statusFilter = document.getElementById('statusFilter');
    const selectedStatus = statusFilter?.value || 'all';
    const cards = document.querySelectorAll('.candidate-card');
    
    cards.forEach(card => {
        if (selectedStatus === 'all') {
            card.style.display = 'block';
        } else {
            const status = card.querySelector('.candidate-status');
            if (status && status.classList.contains(selectedStatus)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        }
    });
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

function showErrorMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.innerHTML = `
        <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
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

