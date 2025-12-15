/**
 * ============================================
 * AUTHORITY STAVKA MANAGEMENT
 * Full CRUD with approve/reject functionality
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole, getCurrentRole } from '../shared/auth.js';
import {
    getVacancies,
    getVacanciesByStatus,
    updateVacancyStatus,
    getSchools,
    getSchoolById,
    getStatusText,
    getStatusClass
} from '../shared/stavka-service.js';
import { addNotification } from '../shared/notifications.js';
import { escapeHtml, formatCurrency, formatDate } from '../shared/ui-helpers.js';

let currentRejectVacancyId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeStavkalar();
});

/**
 * Initialize stavkalar page
 */
async function initializeStavkalar() {
    if (!requireAuth() || !requireRole('authority')) {
        window.location.href = '/login.html';
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    initTabs();
    loadStavkas();
    initRejectModal();
    initLogout();
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadStavkas();
        });
    }
    
    // Auto-refresh every 5 seconds
    setInterval(() => {
        loadStavkas();
    }, 5000);
}

/**
 * Load user data
 */
function loadUserData() {
    const user = getCurrentUser();
    const role = getCurrentRole();
    
    if (user) {
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userAvatarEl = document.getElementById('userAvatar');
        
        const displayName = user.user?.name || user.name || 'Hokimlik';
        const displayEmail = user.email || 'authority@example.com';
        
        if (userNameEl) {
            userNameEl.textContent = `${displayName} (Hokimlik)`;
        }
        if (userEmailEl) {
            userEmailEl.textContent = displayEmail;
        }
        if (userAvatarEl) {
            const name = displayName || 'H';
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
    
    if (!sidebar || !toggleBtn) return;
    
    // Load saved state
    const sidebarOpen = localStorage.getItem('sidebar_open');
    if (sidebarOpen === 'false') {
        sidebar.classList.add('collapsed');
    }
    
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        const isCollapsed = sidebar.classList.contains('collapsed');
        
        if (isCollapsed) {
            sidebar.classList.remove('collapsed');
            localStorage.setItem('sidebar_open', 'true');
        } else {
            sidebar.classList.add('collapsed');
            localStorage.setItem('sidebar_open', 'false');
        }
    });
}

/**
 * Initialize user menu
 */
function initUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userAvatar && userMenu) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('active');
        });
    }
    
    document.addEventListener('click', (e) => {
        if (userMenu && !userMenu.contains(e.target)) {
            userMenu.classList.remove('active');
        }
    });
}

/**
 * Initialize tabs
 */
function initTabs() {
    const pendingTab = document.getElementById('pendingTab');
    const approvedTab = document.getElementById('approvedTab');
    const rejectedTab = document.getElementById('rejectedTab');
    
    if (pendingTab) {
        pendingTab.addEventListener('click', () => {
            setActiveTab('pending');
            loadStavkas();
        });
    }
    
    if (approvedTab) {
        approvedTab.addEventListener('click', () => {
            setActiveTab('approved');
            loadStavkas();
        });
    }
    
    if (rejectedTab) {
        rejectedTab.addEventListener('click', () => {
            setActiveTab('rejected');
            loadStavkas();
        });
    }
}

/**
 * Set active tab
 */
function setActiveTab(tab) {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(t => t.classList.remove('active'));
    
    if (tab === 'pending') {
        document.getElementById('pendingTab')?.classList.add('active');
    } else if (tab === 'approved') {
        document.getElementById('approvedTab')?.classList.add('active');
    } else if (tab === 'rejected') {
        document.getElementById('rejectedTab')?.classList.add('active');
    }
}

/**
 * Get current active tab
 */
function getCurrentTab() {
    const pendingTab = document.getElementById('pendingTab');
    if (pendingTab?.classList.contains('active')) return 'pending';
    
    const approvedTab = document.getElementById('approvedTab');
    if (approvedTab?.classList.contains('active')) return 'approved';
    
    const rejectedTab = document.getElementById('rejectedTab');
    if (rejectedTab?.classList.contains('active')) return 'rejected';
    
    return 'pending';
}

/**
 * Load stavkas based on active tab
 */
function loadStavkas() {
    const tab = getCurrentTab();
    const container = document.getElementById('stavkasList');
    if (!container) return;
    
    let stavkas = [];
    
    if (tab === 'pending') {
        // Only stavkas with status "admin_yubordi"
        stavkas = getVacanciesByStatus('admin_yubordi');
    } else if (tab === 'approved') {
        stavkas = getVacanciesByStatus('hokimlik_tasdiqladi');
    } else if (tab === 'rejected') {
        stavkas = getVacanciesByStatus('rad_etildi');
    }
    
    if (stavkas.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 3rem; text-align: center;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 64px; height: 64px; margin: 0 auto 1rem; opacity: 0.3;">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                </svg>
                <p style="color: var(--text-secondary); font-size: 1.1rem;">Hozircha stavkalar mavjud emas</p>
            </div>
        `;
        return;
    }
    
    // Get schools for display
    const schools = getSchools();
    
    container.innerHTML = stavkas.map(stavka => {
        const school = getSchoolById(stavka.schoolId) || schools.find(s => s.id === stavka.schoolId);
        const schoolName = school?.name || stavka.schoolName || stavka.maktabNomi || 'Noma\'lum maktab';
        const fan = stavka.fan || stavka.position || 'Noma\'lum';
        const soat = stavka.soat || stavka.hours || 0;
        const oylik = stavka.oylik || stavka.salary || 0;
        const createdAt = formatDate(stavka.createdAt);
        const status = stavka.status;
        
        const statusText = getStatusText(status);
        const statusClass = getStatusClass(status);
        
        let actionsHTML = '';
        if (tab === 'pending') {
            actionsHTML = `
                <div class="stavka-actions">
                    <button class="btn-success approve-btn" data-id="${stavka.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20 6L9 17l-5-5"></path>
                        </svg>
                        Tasdiqlash
                    </button>
                    <button class="btn-danger reject-btn" data-id="${stavka.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                        Rad etish
                    </button>
                </div>
            `;
        }
        
        return `
            <div class="stavka-card" data-id="${stavka.id}">
                <div class="stavka-header">
                    <div class="stavka-title">
                        <h3>${escapeHtml(fan)}</h3>
                        <span class="status-badge ${statusClass}">${escapeHtml(statusText)}</span>
                    </div>
                </div>
                <div class="stavka-info-grid">
                    <div class="info-item">
                        <span class="info-label">Maktab:</span>
                        <span class="info-value">${escapeHtml(schoolName)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Soat:</span>
                        <span class="info-value">${soat} soat</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Oylik:</span>
                        <span class="info-value">${formatCurrency(oylik)}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Sana:</span>
                        <span class="info-value">${createdAt}</span>
                    </div>
                </div>
                ${actionsHTML}
            </div>
        `;
    }).join('');
    
    // Attach event listeners
    if (tab === 'pending') {
        container.querySelectorAll('.approve-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const stavkaId = btn.dataset.id;
                handleApproveStavka(stavkaId);
            });
        });
        
        container.querySelectorAll('.reject-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const stavkaId = btn.dataset.id;
                handleRejectStavka(stavkaId);
            });
        });
    }
}

/**
 * Handle approve stavka
 */
function handleApproveStavka(stavkaId) {
    if (!confirm('Bu stavkani tasdiqlashni xohlaysizmi?')) {
        return;
    }
    
    const success = updateVacancyStatus(stavkaId, 'hokimlik_tasdiqladi');
    
    if (success) {
        const stavka = getVacancies().find(v => v.id === stavkaId);
        if (stavka) {
            const school = getSchoolById(stavka.schoolId);
            const schoolName = school?.name || stavka.schoolName || 'Maktab';
            
            // Notify admin
            addNotification('admin', `Stavka "${stavka.fan || stavka.position}" hokimlik tomonidan tasdiqlandi`, 'stavka');
            
            // Notify school
            if (stavka.schoolId) {
                addNotification('school', `Stavka "${stavka.fan || stavka.position}" hokimlik tomonidan tasdiqlandi`, 'stavka');
            }
        }
        
        showSuccessMessage('Stavka muvaffaqiyatli tasdiqlandi');
        loadStavkas();
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
}

/**
 * Handle reject stavka
 */
function handleRejectStavka(stavkaId) {
    currentRejectVacancyId = stavkaId;
    const modal = document.getElementById('rejectModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

/**
 * Initialize reject modal
 */
function initRejectModal() {
    const modal = document.getElementById('rejectModal');
    const closeBtn = document.getElementById('closeRejectModal');
    const cancelBtn = document.getElementById('cancelRejectBtn');
    const form = document.getElementById('rejectForm');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
            currentRejectVacancyId = null;
            if (form) form.reset();
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
            currentRejectVacancyId = null;
            if (form) form.reset();
        });
    }
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!currentRejectVacancyId) return;
            
            const reasonInput = document.getElementById('rejectionReason');
            const reason = reasonInput?.value.trim() || 'Sabab ko\'rsatilmadi';
            
            const success = updateVacancyStatus(currentRejectVacancyId, 'rad_etildi', {
                rejectionReason: reason,
                rejectedBy: 'authority'
            });
            
            if (success) {
                const stavka = getVacancies().find(v => v.id === currentRejectVacancyId);
                if (stavka) {
                    // Notify admin
                    addNotification('admin', `Stavka "${stavka.fan || stavka.position}" rad etildi. Sabab: ${reason}`, 'stavka');
                }
                
                showSuccessMessage('Stavka rad etildi');
                if (modal) modal.style.display = 'none';
                if (form) form.reset();
                currentRejectVacancyId = null;
                loadStavkas();
            } else {
                showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
            }
        });
    }
    
    // Close on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
                currentRejectVacancyId = null;
                if (form) form.reset();
            }
        });
    }
}

/**
 * Initialize logout
 */
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            if (confirm('Tizimdan chiqmoqchimisiz?')) {
                logout();
            }
        });
    }
}

/**
 * Show success message
 */
function showSuccessMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Show error message
 */
function showErrorMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

