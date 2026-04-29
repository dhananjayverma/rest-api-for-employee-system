const API_URL = 'http://localhost:3000/api/users';
let currentPage = 1;
let pageSize = 10;
let currentSearch = '';
let currentRole = '';
let currentSortBy = 'createdAt';

// Load Dashboard Stats
async function loadDashboard() {
    try {
        const response = await fetch(`${API_URL}/stats/dashboard`);
        const stats = await response.json();
        
        document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
        document.getElementById('adminCount').textContent = stats.admins || 0;
        document.getElementById('userCount').textContent = stats.users || 0;
        document.getElementById('filesCount').textContent = stats.usersWithFiles || 0;
        document.getElementById('avgAge').textContent = stats.ageStatistics?.avgAge ? 
            stats.ageStatistics.avgAge.toFixed(1) : '--';
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Apply Filters
function applyFilters() {
    currentSearch = document.getElementById('searchInput').value;
    currentRole = document.getElementById('roleFilter').value;
    currentSortBy = document.getElementById('sortBy').value;
    currentPage = 1;
    getAllUsers();
}

// Create User
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = new FormData();
    userData.append('name', document.getElementById('name').value);
    userData.append('email', document.getElementById('email').value);
    userData.append('phone', document.getElementById('phone').value);
    userData.append('age', document.getElementById('age').value);
    userData.append('role', document.getElementById('role').value);

    const fileInput = document.getElementById('file');
    if (fileInput.files.length > 0) {
        userData.append('file', fileInput.files[0]);
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: userData
        });

        const data = await response.json();
        if (response.ok) {
            showMessage('User created successfully! 🎉', 'success', 'createMessage');
            document.getElementById('userForm').reset();
            loadDashboard();
            getAllUsers();
        } else {
            showMessage(data.error || 'Error creating user', 'error', 'createMessage');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error', 'createMessage');
    }
});

// Get All Users with Search & Pagination
async function getAllUsers() {
    try {
        let url = `${API_URL}?page=${currentPage}&limit=${pageSize}`;
        
        if (currentSearch) {
            url += `&search=${encodeURIComponent(currentSearch)}`;
        }
        
        if (currentRole) {
            url += `&role=${currentRole}`;
        }
        
        if (currentSortBy) {
            url += `&sortBy=${currentSortBy}`;
        }

        const response = await fetch(url);
        const result = await response.json();
        
        const usersList = document.getElementById('usersList');
        const users = result.data || [];
        const pagination = result.pagination || {};

        if (users.length === 0) {
            usersList.innerHTML = '<div class="empty-state">No users found. Create one to get started!</div>';
        } else {
            usersList.innerHTML = users.map(user => `
                <div class="user-card">
                    <h3>
                        ${user.name}
                        <span class="role-badge ${user.role === 'admin' ? 'admin' : ''}">
                            ${user.role || 'user'}
                        </span>
                    </h3>
                    <div class="user-info"><strong>📧 Email:</strong> ${user.email}</div>
                    <div class="user-info"><strong>📱 Phone:</strong> ${user.phone || 'N/A'}</div>
                    <div class="user-info"><strong>🎂 Age:</strong> ${user.age || 'N/A'}</div>
                    ${user.fileName ? `<div class="user-info"><strong>📎 File:</strong> <a href="${user.file}" download="${user.fileName}" class="file-link">${user.fileName}</a></div>` : ''}
                    <div class="user-info"><strong>🆔 ID:</strong> <small>${user._id}</small></div>
                    <div class="user-actions">
                        <button class="btn btn-warning" onclick="editUser('${user._id}', '${user.name}', '${user.email}', '${user.phone}', ${user.age}, '${user.role}')">Edit</button>
                        <button class="btn btn-danger" onclick="deleteUser('${user._id}', '${user.name}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }

        // Update pagination info
        const pageInfo = document.getElementById('pageInfo');
        pageInfo.textContent = `Page ${pagination.page || 1} of ${pagination.pages || 1}`;
    } catch (error) {
        console.error('Error fetching users:', error);
        document.getElementById('usersList').innerHTML = '<div class="empty-state">Error loading users</div>';
    }
}

// Pagination Functions
function nextPage() {
    currentPage++;
    getAllUsers();
}

function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        getAllUsers();
    }
}

function changePageSize() {
    pageSize = parseInt(document.getElementById('pageSize').value);
    currentPage = 1;
    getAllUsers();
}

// Edit User
function editUser(id, name, email, phone, age, role) {
    document.getElementById('updateId').value = id;
    document.getElementById('updateName').value = name;
    document.getElementById('updateEmail').value = email;
    document.getElementById('updatePhone').value = phone;
    document.getElementById('updateAge').value = age;
    document.getElementById('updateRole').value = role;
    
    document.getElementById('updateForm').scrollIntoView({ behavior: 'smooth' });
}

// Update User
document.getElementById('updateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userId = document.getElementById('updateId').value;
    const updateData = new FormData();
    
    const name = document.getElementById('updateName').value;
    const email = document.getElementById('updateEmail').value;
    const phone = document.getElementById('updatePhone').value;
    const age = document.getElementById('updateAge').value;
    const role = document.getElementById('updateRole').value;

    if (name) updateData.append('name', name);
    if (email) updateData.append('email', email);
    if (phone) updateData.append('phone', phone);
    if (age) updateData.append('age', age);
    if (role) updateData.append('role', role);

    const fileInput = document.getElementById('updateFile');
    if (fileInput.files.length > 0) {
        updateData.append('file', fileInput.files[0]);
    }

    if (!name && !email && !phone && !age && !role && fileInput.files.length === 0) {
        showMessage('Please fill in at least one field to update', 'error', 'updateMessage');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${userId}`, {
            method: 'PUT',
            body: updateData
        });

        const data = await response.json();
        if (response.ok) {
            showMessage('User updated successfully! ✅', 'success', 'updateMessage');
            document.getElementById('updateForm').reset();
            loadDashboard();
            getAllUsers();
        } else {
            showMessage(data.error || 'Error updating user', 'error', 'updateMessage');
        }
    } catch (error) {
        showMessage('Error: ' + error.message, 'error', 'updateMessage');
    }
});

// Delete User
async function deleteUser(userId, userName) {
    if (confirm(`Are you sure you want to delete ${userName}?`)) {
        try {
            const response = await fetch(`${API_URL}/${userId}`, {
                method: 'DELETE'
            });

            const data = await response.json();
            if (response.ok) {
                alert('User deleted successfully! ✅');
                loadDashboard();
                getAllUsers();
            } else {
                alert(data.error || 'Error deleting user');
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
}

// Export to CSV
async function exportCSV() {
    try {
        window.location.href = `${API_URL}/export/csv`;
    } catch (error) {
        alert('Error exporting: ' + error.message);
    }
}

// Show Message
function showMessage(message, type, elementId) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = `message ${type}`;
    
    setTimeout(() => {
        element.className = 'message';
    }, 5000);
}

// Load users and stats on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    getAllUsers();
});

// Auto-search on input
document.getElementById('searchInput').addEventListener('keyup', () => {
    applyFilters();
});
