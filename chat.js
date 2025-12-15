/**
 * ============================================
 * SCHOOL CHAT
 * Chat with Admin and Authority
 * ============================================
 */

import { getCurrentUser, logout, requireAuth, requireRole } from '../shared/auth.js';
import {
    getChatMessages,
    sendChatMessage,
    getUnreadChatCount,
    formatTime,
    escapeHtml
} from '../shared/school-storage.js';

let currentChatType = 'admin';

document.addEventListener('DOMContentLoaded', () => {
    initializeChat();
});

async function initializeChat() {
    if (!requireAuth() || !requireRole('school')) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    initChatTabs();
    loadChatMessages();
    initChatInput();
    updateUnreadCounts();
    initLogout();
    
    setInterval(() => {
        loadChatMessages();
        updateUnreadCounts();
    }, 5000);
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

function initChatTabs() {
    const adminTab = document.getElementById('adminTab');
    const authorityTab = document.getElementById('authorityTab');
    
    if (adminTab) {
        adminTab.addEventListener('click', () => switchChat('admin'));
    }
    
    if (authorityTab) {
        authorityTab.addEventListener('click', () => switchChat('authority'));
    }
}

function switchChat(chatType) {
    currentChatType = chatType;
    
    const adminTab = document.getElementById('adminTab');
    const authorityTab = document.getElementById('authorityTab');
    
    if (adminTab) adminTab.classList.toggle('active', chatType === 'admin');
    if (authorityTab) authorityTab.classList.toggle('active', chatType === 'authority');
    
    const chatTitle = document.getElementById('chatTitle');
    if (chatTitle) {
        chatTitle.textContent = chatType === 'admin' ? 'Admin bilan suhbat' : 'Hokimlik bilan suhbat';
    }
    
    loadChatMessages();
    updateUnreadCounts();
}

function loadChatMessages() {
    const messages = getChatMessages(currentChatType);
    const container = document.getElementById('chatMessages');
    
    if (!container) return;
    
    if (messages.length === 0) {
        container.innerHTML = `
            <div class="chat-empty">
                <p>Hozircha xabarlar yo'q</p>
            </div>
        `;
        return;
    }
    
    const sorted = [...messages].sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
    );
    
    container.innerHTML = sorted.map(msg => createMessageBubble(msg)).join('');
    container.scrollTop = container.scrollHeight;
}

function createMessageBubble(message) {
    const isSchool = message.senderRole === 'school';
    const timeStr = formatTime(message.timestamp);
    
    return `
        <div class="chat-message ${isSchool ? 'message-sent' : 'message-received'}">
            <div class="message-content">
                <p>${escapeHtml(message.message)}</p>
                <span class="message-time">${timeStr}</span>
            </div>
        </div>
    `;
}

function initChatInput() {
    const form = document.getElementById('chatInputForm');
    const input = document.getElementById('chatInput');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            sendMessage();
        });
    }
    
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    
    const messageText = input.value.trim();
    if (!messageText) return;
    
    if (sendChatMessage(currentChatType, messageText)) {
        input.value = '';
        loadChatMessages();
        updateUnreadCounts();
    }
}

function updateUnreadCounts() {
    const adminCount = getUnreadChatCount('admin');
    const authorityCount = getUnreadChatCount('authority');
    
    const adminBadge = document.querySelector('#adminTab .unread-badge');
    const authorityBadge = document.querySelector('#authorityTab .unread-badge');
    
    if (adminBadge) {
        adminBadge.textContent = adminCount > 0 ? (adminCount > 99 ? '99+' : adminCount) : '';
        adminBadge.style.display = adminCount > 0 ? 'inline-block' : 'none';
    }
    
    if (authorityBadge) {
        authorityBadge.textContent = authorityCount > 0 ? (authorityCount > 99 ? '99+' : authorityCount) : '';
        authorityBadge.style.display = authorityCount > 0 ? 'inline-block' : 'none';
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
