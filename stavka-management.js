/**
 * ============================================
 * ADMIN STAVKA MANAGEMENT
 * Create, manage, and publish stavkas
 * ============================================
 */

import { requireAuth, requireRole } from '../shared/auth.js';
import { initializeSeedData } from '../shared/seed.js';
import {
    getStavkasForAdmin,
    createStavka,
    sendStavkaToAuthority,
    publishStavka,
    getSchoolsList,
    getStatusColorClass,
    getStatusText
} from '../shared/stavka-storage.js';

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth() || !requireRole('admin')) {
        window.location.href = '../login.html';
        return;
    }

    initializeSeedData();
    initializeStavkaManagement();
});

/**
 * Initialize stavka management page
 */
function initializeStavkaManagement() {
    initSidebar();
    initUserMenu();
    initCreateModal();
    loadStavkasTable();
    initLogout();
    
    // Auto-refresh every 5 seconds
    setInterval(() => {
        loadStavkasTable();
    }, 5000);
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
 * Initialize create stavka modal
 */
function initCreateModal() {
    const createBtn = document.getElementById('createStavkaBtn');
    const modal = document.getElementById('createStavkaModal');
    const closeBtn = document.getElementById('closeCreateModal');
    const cancelBtn = document.getElementById('cancelCreateBtn');
    const form = document.getElementById('createStavkaForm');
    
    // Load schools list
    loadSchoolsList();
    
    // Open modal
    if (createBtn && modal) {
        createBtn.addEventListener('click', () => {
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
            
            const stavkaData = {
                schoolId: formData.get('schoolId'),
                schoolName: document.getElementById('stavkaSchool').selectedOptions[0]?.text || '',
                position: formData.get('position'),
                category: formData.get('category'),
                workload: parseFloat(formData.get('workload')),
                salary: parseFloat(formData.get('salary'))
            };
            
            if (createStavka(stavkaData)) {
                loadStavkasTable();
                closeModal();
                showSuccessMessage('Stavka muvaffaqiyatli yaratildi!');
            } else {
                showErrorMessage('Xatolik yuz berdi.');
            }
        });
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadStavkasTable();
            showSuccessMessage('Ma\'lumotlar yangilandi!');
        });
    }
}

/**
 * Load schools list for dropdown
 */
function loadSchoolsList() {
    const schools = getSchoolsList();
    const select = document.getElementById('stavkaSchool');
    
    if (!select) return;
    
    select.innerHTML = '<option value="">Tanlang</option>';
    schools.forEach(school => {
        const option = document.createElement('option');
        option.value = school.schoolId;
        option.textContent = school.schoolName;
        select.appendChild(option);
    });
}

/**
 * Load and render stavkas table
 */
function loadStavkasTable() {
    const stavkas = getStavkasForAdmin();
    const container = document.getElementById('stavkasTableContainer');
    
    if (!container) return;
    
    if (stavkas.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <h3>Hozircha stavkalar mavjud emas</h3>
                <p>Yangi stavka yaratish uchun "Yangi stavka yaratish" tugmasini bosing</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <div class="table-container">
            <table class="stavkas-table">
                <thead>
                    <tr>
                        <th>№</th>
                        <th>Maktab</th>
                        <th>Lavozim</th>
                        <th>Kategoriya</th>
                        <th>Stavka</th>
                        <th>Maosh</th>
                        <th>Holat</th>
                        <th>Yaratilgan</th>
                        <th>Amallar</th>
                    </tr>
                </thead>
                <tbody>
                    ${stavkas.map((stavka, index) => createStavkaRow(stavka, index + 1)).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHTML;
    
    // Attach event listeners
    container.addEventListener('click', (e) => {
        const sendBtn = e.target.closest('.send-to-authority-btn');
        const publishBtn = e.target.closest('.publish-btn');
        
        if (sendBtn) {
            const stavkaId = sendBtn.dataset.id;
            handleSendToAuthority(stavkaId);
        }
        
        if (publishBtn) {
            const stavkaId = publishBtn.dataset.id;
            handlePublish(stavkaId);
        }
    });
}

/**
 * Create stavka table row
 */
function createStavkaRow(stavka, index) {
    const statusClass = getStatusColorClass(stavka.status);
    const statusText = getStatusText(stavka.status);
    const createdAt = formatDate(stavka.createdAt);
    
    // Action buttons based on status
    let actionsHTML = '';
    if (stavka.status === 'draft') {
        actionsHTML = `
            <button class="btn-primary send-to-authority-btn" data-id="${stavka.id}">
                Hokimlikka yuborish
            </button>
        `;
    } else if (stavka.status === 'approved_by_school') {
        actionsHTML = `
            <button class="btn-success publish-btn" data-id="${stavka.id}">
                E'lon qilish
            </button>
        `;
    } else {
        actionsHTML = '<span class="text-muted">Kutilmoqda</span>';
    }
    
    return `
        <tr data-stavka-id="${stavka.id}">
            <td>${index}</td>
            <td>${escapeHtml(stavka.schoolName || 'N/A')}</td>
            <td>${escapeHtml(stavka.position || 'N/A')}</td>
            <td>${escapeHtml(stavka.category || 'N/A')}</td>
            <td>${stavka.workload || 0}</td>
            <td>${formatCurrency(stavka.salary || 0)}</td>
            <td>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </td>
            <td>${createdAt}</td>
            <td>${actionsHTML}</td>
        </tr>
    `;
}

/**
 * Handle send to authority
 */
function handleSendToAuthority(stavkaId) {
    if (!confirm('Bu stavkani hokimlikka yuborishni xohlaysizmi?')) {
        return;
    }
    
    if (sendStavkaToAuthority(stavkaId)) {
        loadStavkasTable();
        showSuccessMessage('Stavka hokimlikka yuborildi!');
    } else {
        showErrorMessage('Xatolik yuz berdi.');
    }
}

/**
 * Handle publish stavka
 */
function handlePublish(stavkaId) {
    if (!confirm('Bu stavkani e\'lon qilishni xohlaysizmi? E\'lon qilingandan keyin nomzodlar ko\'ra oladi.')) {
        return;
    }
    
    if (publishStavka(stavkaId)) {
        loadStavkasTable();
        showSuccessMessage('Stavka e\'lon qilindi!');
    } else {
        showErrorMessage('Xatolik yuz berdi.');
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
                localStorage.removeItem('OT_USER');
                window.location.href = '../login.html';
            }
        });
    }
}

/**
 * Format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('uz-UZ', {
        style: 'currency',
        currency: 'UZS',
        minimumFractionDigits: 0
    }).format(amount);
}

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('uz-UZ', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

/**
 * Show success message
 */
function showSuccessMessage(message) {
    showToast(message, 'success');
}

/**
 * Show error message
 */
function showErrorMessage(message) {
    showToast(message, 'error');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'rgba(34, 197, 94, 0.9)' : 'rgba(239, 68, 68, 0.9)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}



