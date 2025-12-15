// ============================================
// ADMIN USERS MANAGEMENT SCRIPT
// ============================================

import { getCurrentUser, requireAuth } from '../shared/auth.js';

document.addEventListener('DOMContentLoaded', () => {
    if (!requireAuth()) return;
    
    loadUsers();
    initFilters();
    initExport();
    initRefresh();
});

let allUsers = [];
let filteredUsers = [];

// Mock user data - replace with API call
const mockUsers = [
    { id: 1, name: 'Aliyev Valijon', email: 'valijon@example.com', phone: '+998901234567', role: 'candidate', status: 'active', registered: '2023-01-15' },
    { id: 2, name: '15-sonli maktab', email: 'school15@example.com', phone: '+998901234568', role: 'school', status: 'active', registered: '2023-02-20' },
    { id: 3, name: 'Karimov Dilshod', email: 'dilshod@example.com', phone: '+998901234569', role: 'candidate', status: 'active', registered: '2023-03-10' },
    { id: 4, name: 'Bogcha №5', email: 'preschool5@example.com', phone: '+998901234570', role: 'preschool', status: 'active', registered: '2023-04-05' },
    { id: 5, name: 'Toshkent kolleji', email: 'college@example.com', phone: '+998901234571', role: 'college', status: 'active', registered: '2023-05-12' },
    { id: 6, name: 'Hokimlik', email: 'hokimlik@example.com', phone: '+998901234572', role: 'authority', status: 'active', registered: '2023-06-01' },
    { id: 7, name: 'Toshmatov Bobur', email: 'bobur@example.com', phone: '+998901234573', role: 'candidate', status: 'suspended', registered: '2023-07-18' },
    { id: 8, name: '42-sonli maktab', email: 'school42@example.com', phone: '+998901234574', role: 'school', status: 'active', registered: '2023-08-22' },
];

function loadUsers() {
    allUsers = mockUsers;
    filteredUsers = [...allUsers];
    renderUsers();
    updateUsersCount();
}

function renderUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (filteredUsers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: var(--spacing-xl); color: var(--text-muted);">
                    Foydalanuvchilar topilmadi
                </td>
            </tr>
        `;
        return;
    }
    
    filteredUsers.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="table-role">
                    <div class="table-role-icon ${user.role}">
                        ${getRoleIcon(user.role)}
                    </div>
                    <div>
                        <div style="font-weight: 600;">${user.name}</div>
                    </div>
                </div>
            </td>
            <td><span class="badge ${user.role}">${getRoleName(user.role)}</span></td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td><span class="badge ${user.status}">${getStatusName(user.status)}</span></td>
            <td>${formatDate(user.registered)}</td>
            <td>
                <button class="table-action-btn" onclick="editUser(${user.id})">Tahrirlash</button>
                <button class="table-action-btn" onclick="viewUser(${user.id})">Ko'rish</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function getRoleIcon(role) {
    const icons = {
        candidate: '👤',
        school: '🏫',
        preschool: '🎨',
        college: '🎓',
        authority: '🏛️',
        admin: '⚙️'
    };
    return icons[role] || '👤';
}

function getRoleName(role) {
    const names = {
        candidate: 'Nomzod',
        school: 'Maktab',
        preschool: 'Maktabgacha',
        college: 'Kollej',
        authority: 'Hokimlik',
        admin: 'Admin'
    };
    return names[role] || role;
}

function getStatusName(status) {
    const names = {
        active: 'Faol',
        inactive: 'Nofaol',
        suspended: 'Bloklangan'
    };
    return names[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ', { year: 'numeric', month: 'short', day: 'numeric' });
}

function initFilters() {
    const searchInput = document.getElementById('searchInput');
    const roleFilter = document.getElementById('roleFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    const applyFilters = () => {
        const searchTerm = searchInput?.value.toLowerCase() || '';
        const role = roleFilter?.value || '';
        const status = statusFilter?.value || '';
        
        filteredUsers = allUsers.filter(user => {
            const matchesSearch = !searchTerm || 
                user.name.toLowerCase().includes(searchTerm) ||
                user.email.toLowerCase().includes(searchTerm) ||
                user.phone.includes(searchTerm);
            
            const matchesRole = !role || user.role === role;
            const matchesStatus = !status || user.status === status;
            
            return matchesSearch && matchesRole && matchesStatus;
        });
        
        renderUsers();
        updateUsersCount();
    };
    
    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }
    if (roleFilter) {
        roleFilter.addEventListener('change', applyFilters);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', applyFilters);
    }
}

function updateUsersCount() {
    const countEl = document.getElementById('usersCount');
    if (countEl) {
        countEl.textContent = `Jami: ${filteredUsers.length}`;
    }
}

function initExport() {
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            // Convert to CSV
            const headers = ['Ism', 'Rol', 'Email', 'Telefon', 'Holat', 'Ro\'yxatdan o\'tgan'];
            const rows = filteredUsers.map(user => [
                user.name,
                getRoleName(user.role),
                user.email,
                user.phone,
                getStatusName(user.status),
                user.registered
            ]);
            
            const csv = [
                headers.join(','),
                ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
            ].join('\n');
            
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `foydalanuvchilar_${new Date().toISOString().split('T')[0]}.csv`;
            link.click();
        });
    }
}

function initRefresh() {
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            refreshBtn.style.animation = 'spin 1s linear';
            setTimeout(() => {
                loadUsers();
                refreshBtn.style.animation = '';
            }, 1000);
        });
    }
}

// Global functions for table actions
window.editUser = function(userId) {
    console.log('Edit user:', userId);
    // Implement edit functionality
};

window.viewUser = function(userId) {
    console.log('View user:', userId);
    // Implement view functionality
};

