/**
 * ============================================
 * SCHOOL APPLICATIONS MANAGEMENT
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import {
    getSchoolApplications,
    updateApplicationStatus,
    getApplicationStatusDisplay,
    formatDate,
    escapeHtml
} from '../shared/school-storage.js';
import { addNotification } from '../shared/notifications.js';
import { getCurrentRole } from '../shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeApplications();
});

async function initializeApplications() {
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadApplications();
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
            sidebar?.classList.toggle('collapsed');
        });
    }
}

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

function loadApplications() {
    const applications = getSchoolApplications();
    const container = document.getElementById('applicationsList') || document.getElementById('recentApplicationsList');
    
    if (!container) return;
    
    if (applications.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Hozircha arizalar yo'q</p>
            </div>
        `;
        return;
    }
    
    const sorted = [...applications].sort((a, b) => 
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
    
    container.innerHTML = sorted.slice(0, 10).map(app => createApplicationCard(app)).join('');
    
    container.addEventListener('click', (e) => {
        const statusBtn = e.target.closest('.change-status-btn');
        if (statusBtn) {
            const applicationId = statusBtn.dataset.id;
            const newStatus = statusBtn.dataset.status;
            handleStatusChange(applicationId, newStatus);
        }
    });
}

function createApplicationCard(application) {
    const statusConfig = {
        'kutilmoqda': { class: 'pending', text: 'Kutilmoqda' },
        'ko\'rib chiqildi': { class: 'reviewed', text: 'Ko\'rib chiqildi' },
        'tasdiqlandi': { class: 'approved', text: 'Tasdiqlandi' },
        'rad etildi': { class: 'rejected', text: 'Rad etilgan' }
    };
    
    const status = statusConfig[application.status] || statusConfig['kutilmoqda'];
    
    return `
        <div class="application-card" data-application-id="${application.id}">
            <div class="application-header">
                <div class="application-info">
                    <h3>${escapeHtml(application.fullName || application.name || 'Nomzod')}</h3>
                    <p class="application-meta">
                        <span>Telefon: ${escapeHtml(application.phone || 'N/A')}</span>
                        <span>•</span>
                        <span>${formatDate(application.createdAt)}</span>
                    </p>
                </div>
                <div class="application-status ${status.class}">
                    <span>${status.text}</span>
                </div>
            </div>
            <div class="application-actions">
                <select class="change-status-btn" data-id="${application.id}" data-status="">
                    <option value="">Holatni o'zgartirish</option>
                    <option value="kutilmoqda" ${application.status === 'kutilmoqda' ? 'selected' : ''}>Kutilmoqda</option>
                    <option value="ko'rib chiqildi" ${application.status === 'ko\'rib chiqildi' ? 'selected' : ''}>Ko'rib chiqildi</option>
                    <option value="tasdiqlandi" ${application.status === 'tasdiqlandi' ? 'selected' : ''}>Tasdiqlandi</option>
                    <option value="rad etildi" ${application.status === 'rad etildi' ? 'selected' : ''}>Rad etildi</option>
                </select>
            </div>
        </div>
    `;
}

function handleStatusChange(applicationId, newStatus) {
    if (!newStatus) return;
    
    if (updateApplicationStatus(applicationId, newStatus)) {
        addNotification('candidate', `Arizangiz holati "${getApplicationStatusDisplay(newStatus)}" ga o'zgartirildi`, 'ariza');
        loadApplications();
        showSuccessMessage(`Ariza holati "${getApplicationStatusDisplay(newStatus)}" ga o'zgartirildi`);
    }
}

function initFilters() {
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => {
            filterApplications();
        });
    }
}

function filterApplications() {
    const statusFilter = document.getElementById('statusFilter');
    const selectedStatus = statusFilter?.value || 'all';
    const cards = document.querySelectorAll('.application-card');
    
    cards.forEach(card => {
        if (selectedStatus === 'all') {
            card.style.display = 'block';
        } else {
            const applicationId = card.dataset.applicationId;
            const applications = getSchoolApplications();
            const application = applications.find(app => app.id === applicationId);
            
            if (application && application.status === selectedStatus) {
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
    showToast(message, 'success');
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}
