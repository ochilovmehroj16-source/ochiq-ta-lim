/**
 * ============================================
 * SCHOOL STAFF (XODIMLAR) PAGE
 * Employee management: Add, List, Delete
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { EmployeesService } from '../shared/data.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeStaff();
});

/**
 * Initialize staff page
 */
async function initializeStaff() {
    // Check authentication
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadEmployees();
    initAddEmployeeModal();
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
 * Load and render employees
 */
function loadEmployees() {
    const employees = EmployeesService.getAll();
    const container = document.getElementById('employeesList');
    
    if (!container) return;
    
    if (employees.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
                <h3>Hozircha xodimlar yo'q</h3>
                <p>Xodim qo'shish uchun "Xodim qo'shish" tugmasini bosing</p>
            </div>
        `;
        return;
    }
    
    // Render employees
    container.innerHTML = employees.map(emp => createEmployeeCard(emp)).join('');
    
    // Attach delete event listeners using event delegation
    container.addEventListener('click', (e) => {
        if (e.target.closest('.delete-employee-btn')) {
            const employeeId = e.target.closest('.delete-employee-btn').dataset.id;
            handleDeleteEmployee(employeeId);
        }
    });
}

/**
 * Create employee card HTML
 * @param {Object} employee - Employee object
 * @returns {string} HTML string
 */
function createEmployeeCard(employee) {
    return `
        <div class="employee-card" data-employee-id="${employee.id}">
            <div class="employee-header">
                <div class="employee-info">
                    <h3>${escapeHtml(employee.name || 'N/A')}</h3>
                    <p class="employee-meta">
                        <span>Telefon: ${escapeHtml(employee.phone || 'N/A')}</span>
                        <span>•</span>
                        <span>Lavozim: ${escapeHtml(employee.position || 'N/A')}</span>
                        <span>•</span>
                        <span>Stavka: ${escapeHtml(employee.stavka || 'N/A')}</span>
                    </p>
                </div>
                <button class="btn-danger delete-employee-btn" data-id="${employee.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    O'chirish
                </button>
            </div>
        </div>
    `;
}

/**
 * Initialize add employee modal
 */
function initAddEmployeeModal() {
    const addBtn = document.getElementById('addEmployeeBtn');
    const modal = document.getElementById('addEmployeeModal');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const form = document.getElementById('employeeForm');
    
    // Open modal
    if (addBtn && modal) {
        addBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
            form.reset();
        });
    }
    
    // Close modal
    const closeModal = () => {
        if (modal) modal.style.display = 'none';
    };
    
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    
    // Form submit
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            const employee = {
                name: formData.get('name'),
                phone: formData.get('phone'),
                position: formData.get('position'),
                stavka: formData.get('stavka')
            };
            
            // Add employee
            EmployeesService.add(employee);
            
            // Re-render
            loadEmployees();
            closeModal();
            showSuccessMessage('Xodim muvaffaqiyatli qo\'shildi!');
        });
    }
}

/**
 * Handle delete employee
 * @param {string} employeeId - Employee ID
 */
function handleDeleteEmployee(employeeId) {
    if (!confirm('Bu xodimni o\'chirishni xohlaysizmi?')) {
        return;
    }
    
    if (EmployeesService.delete(employeeId)) {
        loadEmployees();
        showSuccessMessage('Xodim muvaffaqiyatli o\'chirildi!');
    } else {
        showErrorMessage('Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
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
    showToast(message, 'success');
}

/**
 * Show error message toast
 * @param {string} message - Message text
 */
function showErrorMessage(message) {
    showToast(message, 'error');
}

/**
 * Show toast notification
 * @param {string} message - Message text
 * @param {string} type - Toast type (success, error)
 */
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



