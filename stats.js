// ============================================
// STATS PAGE SCRIPT
// ============================================

import { getCurrentUser, logout, requireAuth } from '../shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeStats();
});

async function initializeStats() {
    if (!requireAuth()) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    loadStatistics();
    loadActivity();
    initCharts();
    initLogout();
}

function loadUserData() {
    const user = getCurrentUser();
    if (user) {
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userAvatarEl = document.getElementById('userAvatar');
        
        if (userNameEl) userNameEl.textContent = user.user?.name || 'Nomzod';
        if (userEmailEl) userEmailEl.textContent = user.email || 'candidate@example.com';
        if (userAvatarEl) {
            const name = user.user?.name || 'N';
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

function getApplications() {
    try {
        const data = localStorage.getItem('candidate_applications');
        return data ? JSON.parse(data) : [];
    } catch (error) {
        return [];
    }
}

function loadStatistics() {
    const applications = getApplications();
    
    const stats = {
        total: applications.length,
        approved: applications.filter(a => a.status === 'tasdiqlandi').length,
        pending: applications.filter(a => a.status === 'kutilmoqda').length,
        rejected: applications.filter(a => a.status === 'rad etildi').length,
        reviewed: applications.filter(a => a.status === 'ko\'rib chiqildi').length
    };
    
    // Update values
    updateElement('totalApplications', stats.total);
    updateElement('approvedCount', stats.approved);
    updateElement('pendingCount', stats.pending);
    updateElement('rejectedCount', stats.rejected);
    updateElement('reviewedCount', stats.reviewed);
    
    // Calculate percentages
    const total = stats.total || 1;
    const approvedPercent = (stats.approved / total) * 100;
    const pendingPercent = (stats.pending / total) * 100;
    const rejectedPercent = (stats.rejected / total) * 100;
    const reviewedPercent = (stats.reviewed / total) * 100;
    
    // Update progress bars
    updateProgressBar('approvedProgress', approvedPercent);
    updateProgressBar('pendingProgress', pendingPercent);
    updateProgressBar('rejectedProgress', rejectedPercent);
    updateProgressBar('reviewedProgress', reviewedPercent);
    
    // Animate numbers
    animateNumber('totalApplications', stats.total);
    animateNumber('approvedCount', stats.approved);
    animateNumber('pendingCount', stats.pending);
    animateNumber('rejectedCount', stats.rejected);
    animateNumber('reviewedCount', stats.reviewed);
}

function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function updateProgressBar(id, percent) {
    const element = document.getElementById(id);
    if (element) {
        element.style.width = `${percent}%`;
    }
}

function animateNumber(id, target) {
    const element = document.getElementById(id);
    if (!element) return;
    
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    const stepDuration = duration / steps;
    
    let current = 0;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, stepDuration);
}

function loadActivity() {
    const applications = getApplications();
    const container = document.getElementById('activityList');
    
    if (!container) return;
    
    if (applications.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Hozircha faollik yo'q</p>
            </div>
        `;
        return;
    }
    
    // Sort by creation date (newest first)
    const sorted = [...applications].sort((a, b) => 
        new Date(b.createdAt || b.updatedAt) - new Date(a.createdAt || a.updatedAt)
    ).slice(0, 10); // Last 10 activities
    
    container.innerHTML = sorted.map(app => createActivityItem(app)).join('');
}

function createActivityItem(application) {
    const date = new Date(application.createdAt || application.updatedAt);
    const timeAgo = getTimeAgo(date);
    
    const statusConfig = {
        'kutilmoqda': { icon: 'clock', text: 'Ariza yuborildi' },
        'ko\'rib chiqildi': { icon: 'eye', text: 'Ko\'rib chiqildi' },
        'tasdiqlandi': { icon: 'check', text: 'Tasdiqlandi' },
        'rad etildi': { icon: 'x', text: 'Rad etildi' }
    };
    
    const status = statusConfig[application.status] || statusConfig['kutilmoqda'];
    
    return `
        <div class="activity-item">
            <div class="activity-icon ${application.status}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${getActivityIcon(status.icon)}
                </svg>
            </div>
            <div class="activity-content">
                <h4>${status.text}</h4>
                <p>${application.position} - ${application.school}</p>
                <span class="activity-time">${timeAgo}</span>
            </div>
        </div>
    `;
}

function getActivityIcon(type) {
    const icons = {
        clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
        eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>',
        check: '<path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>',
        x: '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
    };
    return icons[type] || icons.clock;
}

function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} kun oldin`;
    if (hours > 0) return `${hours} soat oldin`;
    if (minutes > 0) return `${minutes} daqiqa oldin`;
    return 'Hozir';
}

function initCharts() {
    const applications = getApplications();
    
    const stats = {
        approved: applications.filter(a => a.status === 'tasdiqlandi').length,
        pending: applications.filter(a => a.status === 'kutilmoqda').length,
        rejected: applications.filter(a => a.status === 'rad etildi').length,
        reviewed: applications.filter(a => a.status === 'ko\'rib chiqildi').length
    };
    
    // Create pie chart
    createPieChart(stats);
    
    // Create bar chart
    createBarChart(stats);
}

function createPieChart(stats) {
    const canvas = document.createElement('canvas');
    canvas.id = 'pieChart';
    canvas.width = 300;
    canvas.height = 300;
    
    const container = document.querySelector('.stats-overview');
    if (!container) return;
    
    // Check if chart already exists
    const existingChart = document.getElementById('pieChart');
    if (existingChart) existingChart.remove();
    
    container.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 100;
    
    const total = stats.approved + stats.pending + stats.rejected + stats.reviewed;
    if (total === 0) {
        ctx.fillStyle = '#666';
        ctx.font = '16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Ma\'lumotlar yo\'q', centerX, centerY);
        return;
    }
    
    const colors = {
        approved: '#10b981',
        pending: '#f59e0b',
        rejected: '#ef4444',
        reviewed: '#3b82f6'
    };
    
    let currentAngle = -Math.PI / 2;
    
    // Draw pie slices
    const slices = [
        { value: stats.approved, color: colors.approved, label: 'Tasdiqlangan' },
        { value: stats.pending, color: colors.pending, label: 'Kutilmoqda' },
        { value: stats.rejected, color: colors.rejected, label: 'Rad etilgan' },
        { value: stats.reviewed, color: colors.reviewed, label: 'Ko\'rib chiqilgan' }
    ];
    
    slices.forEach(slice => {
        if (slice.value === 0) return;
        
        const sliceAngle = (slice.value / total) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = slice.color;
        ctx.fill();
        
        // Add stroke
        ctx.strokeStyle = '#1a1a2e';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        currentAngle += sliceAngle;
    });
    
    // Add legend
    const legendY = 20;
    let legendX = 20;
    slices.forEach((slice, index) => {
        if (slice.value === 0) return;
        
        ctx.fillStyle = slice.color;
        ctx.fillRect(legendX, legendY + index * 25, 15, 15);
        
        ctx.fillStyle = '#fff';
        ctx.font = '12px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(`${slice.label}: ${slice.value}`, legendX + 20, legendY + index * 25 + 12);
    });
}

function createBarChart(stats) {
    const canvas = document.createElement('canvas');
    canvas.id = 'barChart';
    canvas.width = 400;
    canvas.height = 250;
    
    const container = document.querySelector('.stats-grid-detailed');
    if (!container) return;
    
    // Check if chart already exists
    const existingChart = document.getElementById('barChart');
    if (existingChart) existingChart.remove();
    
    const chartContainer = document.createElement('div');
    chartContainer.className = 'chart-container';
    chartContainer.style.marginTop = '2rem';
    chartContainer.appendChild(canvas);
    container.appendChild(chartContainer);
    
    const ctx = canvas.getContext('2d');
    const maxValue = Math.max(stats.approved, stats.pending, stats.rejected, stats.reviewed, 1);
    const barWidth = 60;
    const barSpacing = 20;
    const startX = 50;
    const startY = canvas.height - 40;
    const chartHeight = 180;
    
    const bars = [
        { value: stats.approved, color: '#10b981', label: 'Tasdiq' },
        { value: stats.pending, color: '#f59e0b', label: 'Kutilmoqda' },
        { value: stats.rejected, color: '#ef4444', label: 'Rad' },
        { value: stats.reviewed, color: '#3b82f6', label: 'Ko\'rib chiqildi' }
    ];
    
    // Draw bars
    bars.forEach((bar, index) => {
        const x = startX + index * (barWidth + barSpacing);
        const barHeight = (bar.value / maxValue) * chartHeight;
        const y = startY - barHeight;
        
        // Draw bar
        ctx.fillStyle = bar.color;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw value on top
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(bar.value.toString(), x + barWidth / 2, y - 5);
        
        // Draw label
        ctx.fillStyle = '#ccc';
        ctx.font = '12px Inter';
        ctx.fillText(bar.label, x + barWidth / 2, startY + 20);
    });
    
    // Draw axes
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX - 10, startY);
    ctx.lineTo(canvas.width - 20, startY);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(startX - 10, startY);
    ctx.lineTo(startX - 10, 20);
    ctx.stroke();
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

