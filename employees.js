/**
 * ============================================
 * SCHOOL EMPLOYEES (XODIMLAR) - FULL CRUD
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import {
    getSchoolEmployees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    calculateWorkingDays,
    formatCurrency,
    formatDate,
    escapeHtml
} from '../shared/school-storage.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeEmployees();
});

async function initializeEmployees() {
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

function loadEmployees() {
    const employees = getSchoolEmployees();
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
    
    const tableHTML = `
        <div class="table-container">
            <table class="employees-table">
                <thead>
                    <tr>
                        <th>№</th>
                        <th>Ism</th>
                        <th>Lavozim</th>
                        <th>Stavka</th>
                        <th>Oylik</th>
                        <th>Ish boshlagan</th>
                        <th>Ish kunlari</th>
                        <th>Amallar</th>
                    </tr>
                </thead>
                <tbody>
                    ${employees.map((emp, index) => createEmployeeRow(emp, index + 1)).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHTML;
    
    container.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.edit-employee-btn');
        const deleteBtn = e.target.closest('.delete-employee-btn');
        
        if (editBtn) {
            const employeeId = editBtn.dataset.id;
            handleEditEmployee(employeeId);
        }
        
        if (deleteBtn) {
            const employeeId = deleteBtn.dataset.id;
            handleDeleteEmployee(employeeId);
        }
    });
}

function createEmployeeRow(employee, index) {
    const workingDays = calculateWorkingDays(employee.ishBoshlagan);
    
    return `
        <tr data-employee-id="${employee.id}">
            <td>${index}</td>
            <td>${escapeHtml(employee.ism || 'N/A')}</td>
            <td>${escapeHtml(employee.lavozim || 'N/A')}</td>
            <td>${employee.stavka || 1.0}</td>
            <td>${formatCurrency(employee.oylik || 0)}</td>
            <td>${formatDate(employee.ishBoshlagan)}</td>
            <td>${workingDays} kun</td>
            <td>
                <button class="btn-secondary edit-employee-btn" data-id="${employee.id}">
                    Tahrirlash
                </button>
                <button class="btn-danger delete-employee-btn" data-id="${employee.id}">
                    O'chirish
                </button>
            </td>
        </tr>
    `;
}

function initAddEmployeeModal() {
    const addBtn = document.getElementById('addEmployeeBtn');
    const modal = document.getElementById('addEmployeeModal');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const form = document.getElementById('employeeForm');
    
    if (addBtn && modal) {
        addBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
            form.reset();
            form.dataset.mode = 'add';
            form.dataset.employeeId = '';
            const modalTitle = modal.querySelector('#modalTitle');
            if (modalTitle) modalTitle.textContent = 'Xodim qo\'shish';
        });
    }
    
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
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const mode = form.dataset.mode || 'add';
            const employeeId = form.dataset.employeeId;
            
            const employee = {
                ism: formData.get('name') || formData.get('ism'),
                lavozim: formData.get('position') || formData.get('lavozim'),
                stavka: parseFloat(formData.get('stavka')) || 1.0,
                oylik: parseFloat(formData.get('salary') || formData.get('oylik')) || 0,
                ishBoshlagan: formData.get('startDate') || formData.get('ishBoshlagan')
            };
            
            if (mode === 'edit' && employeeId) {
                if (updateEmployee(employeeId, employee)) {
                    loadEmployees();
                    closeModal();
                    showSuccessMessage('Xodim muvaffaqiyatli yangilandi!');
                }
            } else {
                if (addEmployee(employee)) {
                    loadEmployees();
                    closeModal();
                    showSuccessMessage('Xodim muvaffaqiyatli qo\'shildi!');
                }
            }
        });
    }
}

function handleEditEmployee(employeeId) {
    const employees = getSchoolEmployees();
    const employee = employees.find(emp => emp.id === employeeId);
    
    if (!employee) return;
    
    const modal = document.getElementById('addEmployeeModal');
    const form = document.getElementById('employeeForm');
    
    if (modal && form) {
        form.dataset.mode = 'edit';
        form.dataset.employeeId = employeeId;
        
        const nameInput = document.getElementById('employeeName');
        const positionInput = document.getElementById('employeePosition');
        const stavkaInput = document.getElementById('employeeStavka');
        const salaryInput = document.getElementById('employeeSalary');
        const startDateInput = document.getElementById('employeeStartDate');
        
        if (nameInput) nameInput.value = employee.ism || '';
        if (positionInput) positionInput.value = employee.lavozim || '';
        if (stavkaInput) stavkaInput.value = employee.stavka || 1.0;
        if (salaryInput) salaryInput.value = employee.oylik || 0;
        if (startDateInput) startDateInput.value = employee.ishBoshlagan || '';
        
        const modalTitle = modal.querySelector('#modalTitle');
        if (modalTitle) modalTitle.textContent = 'Xodimni tahrirlash';
        
        modal.style.display = 'flex';
    }
}

function handleDeleteEmployee(employeeId) {
    if (!confirm('Bu xodimni o\'chirishni xohlaysizmi?')) {
        return;
    }
    
    if (deleteEmployee(employeeId)) {
        loadEmployees();
        showSuccessMessage('Xodim muvaffaqiyatli o\'chirildi!');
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
