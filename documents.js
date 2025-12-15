// ============================================
// DOCUMENTS PAGE SCRIPT
// ============================================

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import { addNotification } from './notifications.js';

const STORAGE_KEY = 'candidate_documents';

document.addEventListener('DOMContentLoaded', () => {
    initializeDocuments();
});

async function initializeDocuments() {
    if (!requireAuth()) {
        return;
    }

    if (!requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadDocuments();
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

function getDocuments() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading documents:', error);
        return [];
    }
}

function saveDocumentStatus(documentId, status) {
    try {
        const documents = getDocuments();
        const document = documents.find(d => d.id === documentId);
        
        if (document) {
            document.status = status;
            document.reviewedAt = new Date().toISOString();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
            
            // Add notification to candidate
            addCandidateNotificationForDocument(documentId, status);
            
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error saving document status:', error);
        return false;
    }
}

function addCandidateNotificationForDocument(documentId, status) {
    const candidateNotifications = JSON.parse(localStorage.getItem('candidate_notifications') || '[]');
    
    const statusMessages = {
        'tasdiqlandi': 'Hujjatingiz tasdiqlandi',
        'rad etildi': 'Hujjatingiz rad etildi'
    };
    
    const notification = {
        id: Date.now().toString(),
        type: status === 'tasdiqlandi' ? 'success' : 'error',
        title: statusMessages[status] || 'Hujjat holati o\'zgardi',
        message: `Hujjat holati: ${status}`,
        read: false,
        createdAt: new Date().toISOString()
    };
    
    candidateNotifications.unshift(notification);
    localStorage.setItem('candidate_notifications', JSON.stringify(candidateNotifications));
}

function loadDocuments() {
    const documents = getDocuments();
    const container = document.getElementById('documentsGrid');
    
    if (!container) return;
    
    if (documents.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                <h3>Hozircha hujjatlar yo'q</h3>
                <p>Nomzodlar hujjat yuklaganidan keyin bu yerda ko'rinadi</p>
            </div>
        `;
        return;
    }
    
    // Group by type
    const grouped = {
        pasport: documents.filter(d => d.type === 'pasport'),
        diplom: documents.filter(d => d.type === 'diplom'),
        sertifikat: documents.filter(d => d.type === 'sertifikat')
    };
    
    let html = '';
    
    // Pasport
    html += `
        <div class="document-section">
            <h3 class="document-section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                Pasport
            </h3>
            <div class="document-cards">
                ${grouped.pasport.length > 0 ? grouped.pasport.map(doc => createDocumentCard(doc)).join('') : '<p class="no-documents">Pasport yo\'q</p>'}
            </div>
        </div>
    `;
    
    // Diplom
    html += `
        <div class="document-section">
            <h3 class="document-section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                Diplom
            </h3>
            <div class="document-cards">
                ${grouped.diplom.length > 0 ? grouped.diplom.map(doc => createDocumentCard(doc)).join('') : '<p class="no-documents">Diplom yo\'q</p>'}
            </div>
        </div>
    `;
    
    // Sertifikatlar
    html += `
        <div class="document-section">
            <h3 class="document-section-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
                Sertifikatlar
            </h3>
            <div class="document-cards">
                ${grouped.sertifikat.length > 0 ? grouped.sertifikat.map(doc => createDocumentCard(doc)).join('') : '<p class="no-documents">Sertifikatlar yo\'q</p>'}
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Add event listeners
    documents.forEach(doc => {
        const approveBtn = document.querySelector(`[data-doc-id="${doc.id}"] .approve-document-btn`);
        const rejectBtn = document.querySelector(`[data-doc-id="${doc.id}"] .reject-document-btn`);
        const previewBtn = document.querySelector(`[data-doc-id="${doc.id}"] .preview-document-btn`);
        
        if (approveBtn) approveBtn.addEventListener('click', () => approveDocument(doc.id));
        if (rejectBtn) rejectBtn.addEventListener('click', () => rejectDocument(doc.id));
        if (previewBtn) previewBtn.addEventListener('click', () => previewDocument(doc));
    });
}

function createDocumentCard(document) {
    const uploadedDate = new Date(document.uploadedAt).toLocaleDateString('uz-UZ');
    const fileSize = formatFileSize(document.fileSize);
    const status = document.status || 'kutilmoqda';
    
    return `
        <div class="document-card" data-doc-id="${document.id}">
            <div class="document-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                </svg>
            </div>
            <div class="document-info">
                <h4 class="document-name">${document.fileName}</h4>
                <p class="document-meta">
                    <span>${uploadedDate}</span>
                    <span>•</span>
                    <span>${fileSize}</span>
                </p>
                <div class="document-status ${status}">
                    <span>${getStatusText(status)}</span>
                </div>
            </div>
            <div class="document-actions">
                <button class="btn-secondary preview-document-btn">Ko'rish</button>
                ${status === 'kutilmoqda' ? `
                    <button class="btn-success approve-document-btn">Tasdiqlash</button>
                    <button class="btn-danger reject-document-btn">Rad etish</button>
                ` : ''}
            </div>
        </div>
    `;
}

function getStatusText(status) {
    const statuses = {
        'kutilmoqda': 'Kutilmoqda',
        'tasdiqlandi': 'Tasdiqlangan',
        'rad etildi': 'Rad etilgan'
    };
    return statuses[status] || 'Kutilmoqda';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function previewDocument(document) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content modal-large">
            <div class="modal-header">
                <h2>${document.fileName}</h2>
                <button class="modal-close" id="modalClose">×</button>
            </div>
            <div class="modal-body">
                <div class="document-preview">
                    <p>Hujjat turi: ${document.type}</p>
                    <p>Yuklangan: ${new Date(document.uploadedAt).toLocaleString('uz-UZ')}</p>
                    <p>Hajmi: ${formatFileSize(document.fileSize)}</p>
                    <p class="document-note">Hujjat preview funksiyasi keyinroq qo'shiladi</p>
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

function approveDocument(documentId) {
    if (confirm('Hujjatni tasdiqlashni xohlaysizmi?')) {
        if (saveDocumentStatus(documentId, 'tasdiqlandi')) {
            loadDocuments();
            addNotification({
                type: 'success',
                title: 'Hujjat tasdiqlandi',
                message: 'Hujjat muvaffaqiyatli tasdiqlandi',
                createdAt: new Date().toISOString()
            });
            showSuccessMessage('Hujjat tasdiqlandi!');
        }
    }
}

function rejectDocument(documentId) {
    const reason = prompt('Rad etish sababini kiriting (ixtiyoriy):');
    if (saveDocumentStatus(documentId, 'rad etildi')) {
        loadDocuments();
        addNotification({
            type: 'warning',
            title: 'Hujjat rad etildi',
            message: 'Hujjat rad etildi',
            createdAt: new Date().toISOString()
        });
        showSuccessMessage('Hujjat rad etildi!');
    }
}

function initFilters() {
    const filter = document.getElementById('documentTypeFilter');
    if (filter) {
        filter.addEventListener('change', () => {
            filterDocuments();
        });
    }
}

function filterDocuments() {
    const filter = document.getElementById('documentTypeFilter');
    const selectedType = filter?.value || 'all';
    const sections = document.querySelectorAll('.document-section');
    
    sections.forEach(section => {
        if (selectedType === 'all') {
            section.style.display = 'block';
        } else {
            const title = section.querySelector('.document-section-title');
            const type = title?.textContent.trim().toLowerCase();
            if (type === selectedType) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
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

