// ============================================
// ADMIN AI STAVKA BALANCING SCRIPT
// ============================================

import { requireAuth } from '../shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth()) return;
    
    initAIPage();
});

function initAIPage() {
    initRangeInput();
    initRecommendations();
    initAISettings();
    initRefreshAI();
}

function initRangeInput() {
    const rangeInput = document.getElementById('aiSensitivity');
    const rangeValue = rangeInput?.nextElementSibling;
    
    if (rangeInput && rangeValue) {
        rangeInput.addEventListener('input', (e) => {
            rangeValue.textContent = `${e.target.value}%`;
        });
    }
}

function initRecommendations() {
    const applyButtons = document.querySelectorAll('.apply-recommendation-btn');
    const applyAllBtn = document.getElementById('applyAllBtn');
    
    applyButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const recommendationId = e.target.dataset.id;
            applyRecommendation(recommendationId, e.target);
        });
    });
    
    if (applyAllBtn) {
        applyAllBtn.addEventListener('click', () => {
            if (confirm('Barcha tavsiyalarni qo\'llashni xohlaysizmi?')) {
                applyButtons.forEach(btn => {
                    applyRecommendation(btn.dataset.id, btn);
                });
            }
        });
    }
}

function applyRecommendation(id, button) {
    button.disabled = true;
    button.textContent = 'Qo\'llanmoqda...';
    
    // Simulate API call
    setTimeout(() => {
        button.textContent = 'Qo\'llandi ✓';
        button.style.background = 'rgba(16, 185, 129, 0.2)';
        button.style.borderColor = '#10B981';
        button.style.color = '#10B981';
        
        showNotification('Tavsiya muvaffaqiyatli qo\'llandi!', 'success');
        
        // Update stats
        updateAIStats();
    }, 1500);
}

function updateAIStats() {
    // Update the balanced count
    const balancedValue = document.querySelector('.super-stat-card.applications .stat-value-large');
    if (balancedValue) {
        const current = parseInt(balancedValue.textContent.replace(/,/g, '')) || 0;
        const newValue = current + 1;
        balancedValue.textContent = newValue.toLocaleString('uz-UZ');
    }
}

function initAISettings() {
    const form = document.getElementById('aiSettingsForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const settings = Object.fromEntries(formData.entries());
            
            console.log('AI Settings:', settings);
            showNotification('AI sozlamalari saqlandi!', 'success');
        });
    }
}

function initRefreshAI() {
    const refreshBtn = document.getElementById('refreshAI');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            refreshBtn.style.animation = 'rotate 1s linear';
            setTimeout(() => {
                refreshBtn.style.animation = '';
                showNotification('AI ma\'lumotlari yangilandi!', 'info');
            }, 1000);
        });
    }
}

function showNotification(message, type = 'info') {
    const colors = {
        success: { bg: 'rgba(16, 185, 129, 0.2)', border: 'rgba(16, 185, 129, 0.3)', text: '#10B981' },
        info: { bg: 'rgba(0, 212, 255, 0.2)', border: 'rgba(0, 212, 255, 0.3)', text: 'var(--neon-blue)' },
        error: { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 0.3)', text: '#EF4444' }
    };
    
    const color = colors[type] || colors.info;
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${color.bg};
        border: 1px solid ${color.border};
        border-radius: 0.5rem;
        color: ${color.text};
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

