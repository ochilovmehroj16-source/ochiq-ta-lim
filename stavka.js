/**
 * ============================================
 * SCHOOL STAVKA MANAGEMENT
 * Real status flow: admin_yubordi → hokimlik_tasdiqladi → maktab_tasdiqladi
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import {
    getSchoolStavkas,
    updateStavkaStatus,
    getStavkaStatusDisplay,
    formatCurrency,
    escapeHtml
} from '../shared/school-storage.js';
import { addNotification } from '../shared/notifications.js';
import { getCurrentRole } from '../shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeStavka();
});

async function initializeStavka() {
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadStavkas();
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

function loadStavkas() {
    const stavkas = getSchoolStavkas();
    const container = document.getElementById('vacanciesList');
    
    if (!container) return;
    
    if (stavkas.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <h3>Hozircha stavkalar yo'q</h3>
                <p>Admin tomonidan yuborilgan stavkalar bu yerda ko'rinadi</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = stavkas.map(stavka => createStavkaCard(stavka)).join('');
    
    container.addEventListener('click', (e) => {
        const approveBtn = e.target.closest('.approve-stavka-btn');
        const rejectBtn = e.target.closest('.reject-stavka-btn');
        
        if (approveBtn) {
            const stavkaId = approveBtn.dataset.id;
            handleApproveStavka(stavkaId);
        }
        
        if (rejectBtn) {
            const stavkaId = rejectBtn.dataset.id;
            handleRejectStavka(stavkaId);
        }
    });
}

function createStavkaCard(stavka) {
    const statusConfig = {
        'admin_yubordi': { 
            class: 'pending', 
            text: 'Admin yubordi',
            canApprove: false
        },
        'hokimlik_tasdiqladi': { 
            class: 'approved', 
            text: 'Hokimlik tasdiqladi',
            canApprove: true
        },
        'maktab_tasdiqladi': { 
            class: 'confirmed', 
            text: 'Maktab tasdiqladi',
            canApprove: false
        },
        'rad_etildi': { 
            class: 'rejected', 
            text: 'Rad etilgan',
            canApprove: false
        }
    };
    
    const config = statusConfig[stavka.status] || statusConfig['admin_yubordi'];
    
    return `
        <div class="stavka-card" data-stavka-id="${stavka.id}">
            <div class="stavka-header">
                <div class="stavka-info">
                    <h3>${escapeHtml(stavka.fan || 'Fan')}</h3>
                    <p class="stavka-meta">
                        <span>Soatlar: ${stavka.soat || 0}</span>
                        <span>•</span>
                        <span>Oylik: ${formatCurrency(stavka.oylik || 0)}</span>
                    </p>
                </div>
                <div class="stavka-status ${config.class}">
                    <span>${config.text}</span>
                </div>
            </div>
            <div class="stavka-actions">
                ${config.canApprove ? `
                    <button class="btn-success approve-stavka-btn" data-id="${stavka.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M9 11l3 3L22 4"></path>
                            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                        </svg>
                        Tasdiqlash
                    </button>
                    <button class="btn-danger reject-stavka-btn" data-id="${stavka.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="15" y1="9" x2="9" y2="15"></line>
                            <line x1="9" y1="9" x2="15" y2="15"></line>
                        </svg>
                        Rad etish
                    </button>
                ` : ''}
                ${stavka.status === 'maktab_tasdiqladi' ? `
                    <span class="status-badge confirmed">Tasdiqlangan va ochiq</span>
                ` : ''}
                ${stavka.status === 'rad_etildi' ? `
                    <span class="status-badge rejected">Rad etilgan</span>
                ` : ''}
            </div>
        </div>
    `;
}

function handleApproveStavka(stavkaId) {
    if (!confirm('Bu stavkani tasdiqlashni xohlaysizmi? Tasdiqlangandan keyin u nomzodlar uchun ochiq bo\'ladi.')) {
        return;
    }
    
    const stavkas = getSchoolStavkas();
    const stavka = stavkas.find(s => s.id === stavkaId);
    
    if (!stavka) {
        showErrorMessage('Stavka topilmadi.');
        return;
    }
    
    if (updateStavkaStatus(stavkaId, 'maktab_tasdiqladi')) {
        const allStavkas = JSON.parse(localStorage.getItem('stavkas') || '[]');
        const stavkaIndex = allStavkas.findIndex(s => s.id === stavkaId);
        if (stavkaIndex > -1) {
            allStavkas[stavkaIndex].status = 'maktab_tasdiqladi';
            allStavkas[stavkaIndex].updatedAt = new Date().toISOString();
            localStorage.setItem('stavkas', JSON.stringify(allStavkas));
        }
        
        addNotification('candidate', `Yangi stavka ochildi: ${stavka.fan || stavka.position}`, 'stavka');
        
        loadStavkas();
        showSuccessMessage('Stavka tasdiqlandi va nomzodlar uchun ochiq qilindi!');
    } else {
        showErrorMessage('Xatolik yuz berdi.');
    }
}

function handleRejectStavka(stavkaId) {
    const reason = prompt('Rad etish sababini kiriting (ixtiyoriy):');
    
    const stavkas = getSchoolStavkas();
    const stavka = stavkas.find(s => s.id === stavkaId);
    
    if (!stavka) {
        showErrorMessage('Stavka topilmadi.');
        return;
    }
    
    if (updateStavkaStatus(stavkaId, 'rad_etildi')) {
        const allStavkas = JSON.parse(localStorage.getItem('stavkas') || '[]');
        const stavkaIndex = allStavkas.findIndex(s => s.id === stavkaId);
        if (stavkaIndex > -1) {
            allStavkas[stavkaIndex].status = 'rad_etildi';
            allStavkas[stavkaIndex].rejectedReason = reason || '';
            allStavkas[stavkaIndex].updatedAt = new Date().toISOString();
            localStorage.setItem('stavkas', JSON.stringify(allStavkas));
        }
        
        addNotification('admin', `Stavka "${stavka.fan || stavka.position}" maktab tomonidan rad etildi. ${reason ? 'Sabab: ' + reason : ''}`, 'stavka');
        
        loadStavkas();
        showSuccessMessage('Stavka rad etildi.');
    } else {
        showErrorMessage('Xatolik yuz berdi.');
    }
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

function showErrorMessage(message) {
    showToast(message, 'error');
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${type === 'success' 
                    ? '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>'
                    : '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
                }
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
