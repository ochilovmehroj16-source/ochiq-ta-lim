// ============================================
// ADMIN SYSTEM SETTINGS SCRIPT
// ============================================

import { requireAuth } from '../shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth()) return;
    
    initSettingsForms();
});

function initSettingsForms() {
    const forms = ['generalSettings', 'securitySettings', 'notificationSettings'];
    
    forms.forEach(formId => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                saveSettings(formId);
            });
        }
    });
}

function saveSettings(formId) {
    const form = document.getElementById(formId);
    const formData = new FormData(form);
    const settings = Object.fromEntries(formData.entries());
    
    // Simulate API call
    console.log(`Saving ${formId}:`, settings);
    
    // Show success notification
    showNotification('Sozlamalar muvaffaqiyatli saqlandi!', 'success');
}

function showNotification(message, type = 'info') {
    // Simple notification - can be enhanced
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: rgba(16, 185, 129, 0.2);
        border: 1px solid rgba(16, 185, 129, 0.3);
        border-radius: 0.5rem;
        color: #10B981;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

