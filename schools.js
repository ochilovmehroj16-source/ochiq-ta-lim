/**
 * ============================================
 * AUTHORITY SCHOOLS MONITORING
 * View all schools with details
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole, getCurrentRole } from '../shared/auth.js';
import { getAllSchools } from '../shared/authority-storage.js';
import { getVacancies, getSchools } from '../shared/stavka-service.js';
import { escapeHtml, formatCurrency } from '../shared/ui-helpers.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeSchools();
});

/**
 * Initialize schools page
 */
async function initializeSchools() {
    if (!requireAuth() || !requireRole('authority')) {
        window.location.href = '/login.html';
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadSchools();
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
        
        if (userNameEl) userNameEl.textContent = user.user?.name || 'Hokimlik';
        if (userEmailEl) userEmailEl.textContent = user.email || 'authority@example.com';
        if (userAvatarEl) {
            const name = user.user?.name || 'H';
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
 * Load and render schools
 */
function loadSchools() {
    const schools = getAllSchools();
    const allStavkas = getVacancies();
    
    // Get employees from localStorage
    let allEmployees = [];
    try {
        const employeesData = localStorage.getItem('employees') || localStorage.getItem('school_employees');
        if (employeesData) {
            allEmployees = JSON.parse(employeesData);
        }
    } catch (e) {
        // Ignore
    }
    
    const container = document.getElementById('schoolsList');
    if (!container) return;
    
    if (schools.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 3rem; text-align: center;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 64px; height: 64px; margin: 0 auto 1rem; opacity: 0.3;">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                    <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                </svg>
                <p style="color: var(--text-secondary); font-size: 1.1rem;">Hozircha maktablar mavjud emas</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = schools.map(school => {
        const schoolId = school.id || school.schoolId;
        const schoolEmployees = allEmployees.filter(emp => 
            (emp.schoolId === schoolId) || (emp.school && emp.school.id === schoolId)
        );
        const schoolStavkas = allStavkas.filter(vac => vac.schoolId === schoolId);
        const activeStavkas = schoolStavkas.filter(vac => 
            vac.status === 'hokimlik_tasdiqladi' || vac.status === 'maktab_tasdiqladi'
        ).length;
        
        return createSchoolCard(school, schoolEmployees, activeStavkas);
    }).join('');
    
    // Attach click handlers for detail view
    container.addEventListener('click', (e) => {
        const card = e.target.closest('.school-card');
        if (card) {
            const schoolId = card.dataset.schoolId;
            showSchoolDetails(schoolId);
        }
    });
}

/**
 * Create school card HTML
 */
function createSchoolCard(school, employees, activeStavkas) {
    const statusClass = school.status === 'normal' ? 'normal' : 'warning';
    const statusText = school.status === 'normal' ? 'Normal' : 'Muammo bor';
    const schoolId = school.id || school.schoolId;
    const location = school.location || school.hudud || 'N/A';
    
    return `
        <div class="school-card" data-school-id="${schoolId}">
            <div class="school-header">
                <h3>${escapeHtml(school.name)}</h3>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="school-stats-grid">
                <div class="stat-box">
                    <div class="stat-icon">👥</div>
                    <div class="stat-info">
                        <div class="stat-value">${school.employeesCount || employees.length || 0}</div>
                        <div class="stat-label">Xodimlar</div>
                    </div>
                </div>
                <div class="stat-box">
                    <div class="stat-icon">🎓</div>
                    <div class="stat-info">
                        <div class="stat-value">${school.studentsCount || 0}</div>
                        <div class="stat-label">O'quvchilar</div>
                    </div>
                </div>
                <div class="stat-box">
                    <div class="stat-icon">👨‍🏫</div>
                    <div class="stat-info">
                        <div class="stat-value">${school.teachersCount || school.employeesCount || 0}</div>
                        <div class="stat-label">O'qituvchilar</div>
                    </div>
                </div>
                <div class="stat-box">
                    <div class="stat-icon">📋</div>
                    <div class="stat-info">
                        <div class="stat-value">${activeStavkas}</div>
                        <div class="stat-label">Faol stavkalar</div>
                    </div>
                </div>
            </div>
            <div class="school-location" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                <span style="color: var(--text-secondary);">📍 ${escapeHtml(location)}</span>
            </div>
            <button class="btn-secondary view-details-btn" style="margin-top: 1rem;">Batafsil ko'rish</button>
        </div>
    `;
}

/**
 * Show school details modal
 */
function showSchoolDetails(schoolId) {
    const schools = getAllSchools();
    const school = schools.find(s => (s.id || s.schoolId) === schoolId);
    
    if (!school) return;
    
    // Get employees
    let allEmployees = [];
    try {
        const employeesData = localStorage.getItem('employees') || localStorage.getItem('school_employees');
        if (employeesData) {
            allEmployees = JSON.parse(employeesData);
        }
    } catch (e) {
        // Ignore
    }
    
    const schoolEmployees = allEmployees.filter(emp => 
        (emp.schoolId === schoolId) || (emp.school && emp.school.id === schoolId)
    );
    
    // Get stavkas
    const allStavkas = getVacancies();
    const schoolStavkas = allStavkas.filter(vac => vac.schoolId === schoolId);
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="modal-container" style="max-width: 800px;">
            <div class="modal-content">
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                <div class="modal-header">
                    <h2 class="modal-title">${escapeHtml(school.name)} - Batafsil ma'lumot</h2>
                </div>
                <div class="modal-body">
                    <div class="school-details-grid">
                        <div class="detail-section">
                            <h3>Umumiy ma'lumotlar</h3>
                            <div class="detail-item">
                                <span class="detail-label">Xodimlar soni:</span>
                                <span class="detail-value">${school.employeesCount || schoolEmployees.length || 0}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">O'quvchilar soni:</span>
                                <span class="detail-value">${school.studentsCount || 0}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">O'qituvchilar soni:</span>
                                <span class="detail-value">${school.teachersCount || school.employeesCount || 0}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">Lokatsiya:</span>
                                <span class="detail-value">${escapeHtml(school.location || school.hudud || 'N/A')}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">Faol stavkalar:</span>
                                <span class="detail-value">${schoolStavkas.filter(v => v.status === 'hokimlik_tasdiqladi' || v.status === 'maktab_tasdiqladi').length}</span>
                            </div>
                        </div>
                        <div class="detail-section">
                            <h3>Xodimlar ro'yxati</h3>
                            <div class="employees-list" style="max-height: 300px; overflow-y: auto;">
                                ${schoolEmployees.length > 0 ? schoolEmployees.map(emp => `
                                    <div class="employee-item-small" style="padding: 0.5rem; border-bottom: 1px solid var(--border-color);">
                                        <div class="employee-name">${escapeHtml(emp.fullname || emp.name || 'N/A')}</div>
                                        <div class="employee-role" style="color: var(--text-secondary); font-size: 0.9rem;">${getRoleDisplayName(emp.role || emp.position)}</div>
                                    </div>
                                `).join('') : '<p style="color: var(--text-secondary);">Xodimlar yo\'q</p>'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

/**
 * Get role display name
 */
function getRoleDisplayName(role) {
    const roleNames = {
        'teacher': 'O\'qituvchi',
        'guard': 'Qorovul',
        'cleaner': 'Tozalovchi',
        'admin': 'Ma\'mur',
        'accountant': 'Buxgalter'
    };
    return roleNames[role] || role;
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

// escapeHtml is imported from ui-helpers.js


