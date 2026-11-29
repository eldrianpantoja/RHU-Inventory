// LocalStorage Keys
const STORAGE_USERS_KEY = 'mho_balayan_users_v9';
const STORAGE_INVENTORY_KEY = 'mho_balayan_inv_v9';
const STORAGE_PATIENTS_KEY = 'mho_balayan_pat_v9';
const STORAGE_REQUESTS_KEY = 'mho_balayan_req_v9';
const STORAGE_DONATIONS_KEY = 'mho_balayan_donations_v9';
const STORAGE_AUDIT_LOGS_KEY = 'mho_balayan_audit_logs_v9';
const STORAGE_AUDIT_CLEAR_REQUESTS_KEY = 'mho_balayan_audit_clear_v9';

// State variables
let users = [];
let currentUser = null;
let inventory = [];
let patientLogs = [];
let requests = [];
let donationLogs = [];
let auditLogs = [];
let auditClearRequests = [];

// Utility: HTML Escape String Sanitizer
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Default Accounts
const defaultUsers = [
    { username: 'admin', password: 'admin123', fullName: 'Dr. Maria Santos (Admin)', role: 'admin', status: 'approved', dateRegistered: new Date().toLocaleDateString() },
    { username: 'staff', password: 'staff123', fullName: 'Juan Dela Cruz, RN', role: 'staff', status: 'approved', dateRegistered: new Date().toLocaleDateString() }
];

// Sample Default Data
const defaultInventory = [
    { id: '101', name: 'Paracetamol 500mg Tablet', category: 'Analgesics/Antipyretics', donorSource: 'LGU Procured', donorSpecify: '', batch: 'PCM-2026-01', qty: 500, expDate: '2027-12-01' },
    { id: '102', name: 'Amlodipine Besylate 5mg Tablet', category: 'Maintenance', donorSource: 'PHO/PDOHO', donorSpecify: '', batch: 'AML-2026-09', qty: 120, expDate: '2027-06-15' },
    { id: '103', name: 'Amoxicillin 500mg Capsule', category: 'Antibiotics', donorSource: 'Donations', donorSpecify: 'Red Cross Philippines', batch: 'AMX-2025-11', qty: 25, expDate: '2026-10-30' }
];

const defaultPatients = [
    { id: 'log-1', timestamp: '9/15/2026 09:30 AM', isoDate: '2026-09-15T09:30:00Z', patientName: 'Maria Santos', contactNo: '09171234567', patientId: 'PH-2026-9921', age: 42, sex: 'Female', barangay: 'Barangay 1 (Poblacion)', philHealthRegistered: 'Yes', yakapRegistered: 'Yes', medId: '101', medName: 'Paracetamol 500mg Tablet', qtyDispensed: 10, doctor: 'Dr. Ramos', diagnosis: 'Fever', instructions: '1 tablet 3x daily', issuedBy: 'Juan Dela Cruz, RN' },
    { id: 'log-2', timestamp: '9/15/2026 11:15 AM', isoDate: '2026-09-15T11:15:00Z', patientName: 'Jose Rizal', contactNo: '09189876543', patientId: 'PH-2026-1002', age: 58, sex: 'Male', barangay: 'Lanatan', philHealthRegistered: 'No', yakapRegistered: 'No', medId: '102', medName: 'Amlodipine Besylate 5mg Tablet', qtyDispensed: 30, doctor: 'Dr. Garcia', diagnosis: 'Hypertension', instructions: '1 tablet daily', issuedBy: 'Juan Dela Cruz, RN' }
];

const defaultDonations = [
    { id: 'don-1', timestamp: '9/01/2026 10:00 AM', isoDate: '2026-09-01T10:00:00Z', donorName: 'Red Cross Philippines', medName: 'Amoxicillin 500mg Capsule', category: 'Antibiotics', batch: 'AMX-2025-11', qty: 100, expDate: '2026-10-30', receivedBy: 'Juan Dela Cruz, RN' },
    { id: 'don-2', timestamp: '9/17/2026 08:30 AM', isoDate: '2026-09-17T08:30:00Z', donorName: 'Rotary Club Balayan', medName: 'Vitamin C 500mg Tablet', category: 'Vitamins & Supplements', batch: 'VIT-2026-88', qty: 500, expDate: '2028-01-15', receivedBy: 'Dr. Maria Santos (Admin)' }
];

document.addEventListener('DOMContentLoaded', () => {
    loadStorage();
});

function loadStorage() {
    const u = localStorage.getItem(STORAGE_USERS_KEY);
    const inv = localStorage.getItem(STORAGE_INVENTORY_KEY);
    const pat = localStorage.getItem(STORAGE_PATIENTS_KEY);
    const req = localStorage.getItem(STORAGE_REQUESTS_KEY);
    const don = localStorage.getItem(STORAGE_DONATIONS_KEY);
    const audit = localStorage.getItem(STORAGE_AUDIT_LOGS_KEY);
    const auditClear = localStorage.getItem(STORAGE_AUDIT_CLEAR_REQUESTS_KEY);

    users = u ? JSON.parse(u) : [...defaultUsers];
    inventory = inv ? JSON.parse(inv) : [...defaultInventory];
    patientLogs = pat ? JSON.parse(pat) : [...defaultPatients];
    requests = req ? JSON.parse(req) : [];
    donationLogs = don ? JSON.parse(don) : [...defaultDonations];
    auditLogs = audit ? JSON.parse(audit) : [];
    auditClearRequests = auditClear ? JSON.parse(auditClear) : [];

    if (!u) saveStorage();
}

function saveStorage() {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(inventory));
    localStorage.setItem(STORAGE_PATIENTS_KEY, JSON.stringify(patientLogs));
    localStorage.setItem(STORAGE_REQUESTS_KEY, JSON.stringify(requests));
    localStorage.setItem(STORAGE_DONATIONS_KEY, JSON.stringify(donationLogs));
    localStorage.setItem(STORAGE_AUDIT_LOGS_KEY, JSON.stringify(auditLogs));
    localStorage.setItem(STORAGE_AUDIT_CLEAR_REQUESTS_KEY, JSON.stringify(auditClearRequests));
}

function toggleAuthView(view) {
    if (view === 'register') {
        document.getElementById('loginFormContainer').classList.add('d-none');
        document.getElementById('registerFormContainer').classList.remove('d-none');
    } else {
        document.getElementById('registerFormContainer').classList.add('d-none');
        document.getElementById('loginFormContainer').classList.remove('d-none');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const fullName = document.getElementById('regFullName').value.trim();
    const username = document.getElementById('regUsername').value.trim().toLowerCase();
    const password = document.getElementById('regPassword').value.trim();
    const role = document.getElementById('regRole').value;

    if (users.some(u => u.username === username)) {
        alert('Username already exists! Please choose another one.');
        return;
    }

    users.push({
        username,
        password,
        fullName,
        role,
        status: 'pending',
        dateRegistered: new Date().toLocaleString()
    });

    saveStorage();

    alert(`Registration request submitted successfully!\n\nYour account is currently pending Administrator approval. Please contact an admin to activate your account.`);
    document.getElementById('registerForm').reset();
    toggleAuthView('login');
}

function handleLogin(e) {
    e.preventDefault();
    const u = document.getElementById('loginUsername').value.trim().toLowerCase();
    const p = document.getElementById('loginPassword').value.trim();

    const foundUser = users.find(account => account.username === u && account.password === p);

    if (!foundUser) {
        alert('Invalid Username or Password!');
        return;
    }

    if (foundUser.status === 'pending') {
        alert('Your account is still pending Administrator approval. Please wait for an Admin to review your registration.');
        return;
    }

    if (foundUser.status === 'rejected') {
        alert('Your registration request was rejected by an Administrator.');
        return;
    }

    currentUser = { ...foundUser };

    document.getElementById('loginScreen').classList.add('d-none');
    document.getElementById('appScreen').classList.remove('d-none');

    document.getElementById('navUserName').textContent = currentUser.fullName;
    document.getElementById('navUserRole').textContent = currentUser.role.toUpperCase();

    if (currentUser.role === 'admin') {
        document.getElementById('requestsTabLi').classList.remove('d-none');
        document.getElementById('approvalBadgeBtn').classList.remove('d-none');
    } else {
        document.getElementById('requestsTabLi').classList.add('d-none');
        document.getElementById('approvalBadgeBtn').classList.add('d-none');
    }

    renderAll();
}

function handleLogout() {
    currentUser = null;
    document.getElementById('appScreen').classList.add('d-none');
    document.getElementById('loginScreen').classList.remove('d-none');
    document.getElementById('loginForm').reset();
}

function switchTab(paneId) {
    const tabBtn = document.querySelector(`button[data-bs-target="#${paneId}"]`);
    if (tabBtn) {
        const tab = new bootstrap.Tab(tabBtn);
        tab.show();
    }
}

function renderAll() {
    renderStats();
    renderInventory();
    populateDispenseDropdowns();
    renderPatients();
    renderDonations();
    renderAuditClearApprovals();
    renderUserApprovals();
    renderAllUsers();
    renderRequests();
    renderReports();
}

function renderStats() {
    const todayStr = new Date().toLocaleDateString();
    let lowStock = 0;
    let expired = 0;
    const today = new Date();

    inventory.forEach(i => {
        if (i.qty <= 30) lowStock++;
        const exp = new Date(i.expDate);
        const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
        if (diffDays <= 90) expired++;
    });

    const patientsToday = patientLogs.filter(l => new Date(l.timestamp).toLocaleDateString() === todayStr).length;

    document.getElementById('stat-total-items').textContent = inventory.length;
    document.getElementById('stat-patients-today').textContent = patientsToday;
    document.getElementById('stat-low-stock').textContent = lowStock;
    document.getElementById('stat-expired').textContent = expired;

    const pendingDelCount = requests.filter(r => r.status === 'PENDING').length;
    const pendingUsersCount = users.filter(u => u.status === 'pending').length;
   
    document.getElementById('pendingRequestCount').textContent = pendingDelCount + pendingUsersCount;
}

// DONATION LOGS RENDER (DAY, WEEK, MONTH, ALL TIME WITH DATES)
function renderDonations() {
    const period = document.getElementById('donationPeriodSelect').value;
    const search = document.getElementById('donationSearchInput').value.toLowerCase();
    const tbody = document.getElementById('donationsTableBody');
    const dateBadge = document.getElementById('allTimeDateRangeBadge');
    const dateText = document.getElementById('allTimeDateRangeText');
    tbody.innerHTML = '';

    const now = new Date();
    const todayStr = now.toLocaleDateString();

    const filtered = donationLogs.filter(log => {
        const logDate = new Date(log.isoDate || log.timestamp);
        const diffDays = (now - logDate) / (1000 * 60 * 60 * 24);

        let periodMatch = true;
        if (period === 'DAY') periodMatch = logDate.toLocaleDateString() === todayStr;
        else if (period === 'WEEK') periodMatch = diffDays <= 7;
        else if (period === 'MONTH') periodMatch = diffDays <= 30;
        else if (period === 'ALL') periodMatch = true;

        const searchMatch = log.donorName.toLowerCase().includes(search) ||
                            log.medName.toLowerCase().includes(search) ||
                            (log.batch && log.batch.toLowerCase().includes(search)) ||
                            (log.receivedBy && log.receivedBy.toLowerCase().includes(search));

        return periodMatch && searchMatch;
    });

    // Display Date Range if "ALL" is selected
    if (period === 'ALL' && donationLogs.length > 0) {
        const dates = donationLogs.map(l => new Date(l.isoDate || l.timestamp).getTime());
        const minDate = new Date(Math.min(...dates)).toLocaleDateString();
        const maxDate = new Date(Math.max(...dates)).toLocaleDateString();
        dateText.textContent = `${minDate} to ${maxDate}`;
        dateBadge.classList.remove('d-none');
    } else {
        dateBadge.classList.add('d-none');
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">No donation logs found for the selected period.</td></tr>`;
        return;
    }

    filtered.forEach(log => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="small text-muted">${log.timestamp}</td>
            <td class="fw-bold text-dark">${escapeHtml(log.donorName)}</td>
            <td class="fw-semibold text-primary">${escapeHtml(log.medName)}</td>
            <td><span class="badge bg-light text-dark border">${escapeHtml(log.category)}</span></td>
            <td><code>${escapeHtml(log.batch || 'N/A')}</code></td>
            <td class="fw-bold text-success">${log.qty} units</td>
            <td>${log.expDate}</td>
            <td><span class="badge bg-info text-dark fw-bold badge-status"><i class="bi bi-person-fill me-1"></i>${escapeHtml(log.receivedBy)}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// AUDIT CLEAR APPROVAL RENDER & ACTIONS
function renderAuditClearApprovals() {
    const tbody = document.getElementById('auditClearTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const pending = auditClearRequests.find(r => r.status === 'PENDING');
    if (!pending) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-muted py-3">
                    <span>No pending audit clear request.</span>
                    ${currentUser && currentUser.role === 'admin' ? `
                        <button class="btn btn-danger btn-sm fw-bold ms-3" onclick="requestAuditClear()">
                            <i class="bi bi-trash3 me-1"></i>Clear All (Approval 2)
                        </button>
                    ` : ''}
                </td>
            </tr>`;
        return;
    }

    const approvals = Array.isArray(pending.approvals) ? pending.approvals : [];
    tbody.innerHTML = `
        <tr>
            <td class="small text-muted">${escapeHtml(pending.date)}</td>
            <td class="fw-bold text-dark">${escapeHtml(pending.requestedBy)}</td>
            <td class="text-primary fw-bold">${auditLogs.length} (${approvals.length}/2 approvals)</td>
            <td class="text-center">
                ${currentUser && currentUser.role === 'admin' ? `
                    <button class="btn btn-sm btn-success me-1 fw-bold" onclick="approveAuditClear('${pending.id}')">
                        <i class="bi bi-check-lg me-1"></i>Approve
                    </button>
                    <button class="btn btn-sm btn-danger fw-bold" onclick="rejectAuditClear('${pending.id}')">
                        <i class="bi bi-x-lg me-1"></i>Reject
                    </button>
                ` : '<span class="text-muted small">Waiting for administrator approval</span>'}
            </td>
        </tr>`;
}

function requestAuditClear() {
    if (!currentUser || currentUser.role !== 'admin') return;

    if (auditClearRequests.some(r => r.status === 'PENDING')) {
        alert('An audit clear request is already pending approval.');
        return;
    }

    if (!confirm(`Clear all ${auditLogs.length} audit log entries?\n\nThis requires approval from 2 administrators. One rejection will cancel the request.`)) return;

    auditClearRequests.push({
        id: `audit-clear-${Date.now()}`,
        date: new Date().toLocaleString(),
        requestedBy: currentUser.fullName,
        requestedByUsername: currentUser.username,
        status: 'PENDING',
        approvals: [],
        requiredApprovals: 2
    });
    saveStorage();
    renderAll();
}

function approveAuditClear(requestId) {
    if (!currentUser || currentUser.role !== 'admin') return;

    const request = auditClearRequests.find(r => r.id === requestId && r.status === 'PENDING');
    if (!request) return;

    if (!Array.isArray(request.approvals)) request.approvals = [];
    if (request.approvals.includes(currentUser.username)) {
        alert('You have already approved this audit clear request.');
        return;
    }

    request.approvals.push(currentUser.username);

    if (request.approvals.length >= 2) {
        request.status = 'APPROVED';
        auditLogs = [];
        saveStorage();
        renderAll();
        alert('Audit logs cleared. The request received approval from 2 administrators.');
    } else {
        saveStorage();
        renderAll();
        alert('Approval recorded. One more administrator approval is required.');
    }
}

function rejectAuditClear(requestId) {
    if (!currentUser || currentUser.role !== 'admin') return;

    const request = auditClearRequests.find(r => r.id === requestId && r.status === 'PENDING');
    if (!request) return;

    if (!confirm('Reject this audit clear request? One rejection will cancel it and the audit logs will not be cleared.')) return;

    request.status = 'REJECTED';
    request.rejectedBy = currentUser.fullName;
    request.rejectedByUsername = currentUser.username;
    saveStorage();
    renderAll();
    alert('Audit clear request rejected. The audit logs were not cleared.');
}

// USER REGISTRATION APPROVAL RENDER & ACTIONS
function renderUserApprovals() {
    const tbody = document.getElementById('userApprovalsTableBody');
    tbody.innerHTML = '';

    const pendingUsers = users.filter(u => u.status === 'pending');

    if (pendingUsers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No pending account registration requests.</td></tr>`;
        return;
    }

    pendingUsers.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="fw-bold text-dark">${escapeHtml(u.fullName)}</td>
            <td><code>${escapeHtml(u.username)}</code></td>
            <td><span class="badge ${u.role === 'admin' ? 'bg-danger' : 'bg-info text-dark'} text-uppercase">${u.role}</span></td>
            <td class="small text-muted">${u.dateRegistered || 'N/A'}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-success me-1 fw-bold" onclick="approveUser('${u.username}')">
                    <i class="bi bi-check-lg me-1"></i> Approve
                </button>
                <button class="btn btn-sm btn-outline-danger fw-bold" onclick="rejectUser('${u.username}')">
                    <i class="bi bi-x-lg me-1"></i> Reject
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ALL ACCOUNTS RENDER & DELETE ACTIONS
function renderAllUsers() {
    const tbody = document.getElementById('allUsersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const activeOrApproved = users.filter(u => u.status !== 'pending');

    if (activeOrApproved.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No active user accounts found.</td></tr>`;
        return;
    }

    activeOrApproved.forEach(u => {
        const isSelf = currentUser && currentUser.username === u.username;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="fw-bold text-dark">${escapeHtml(u.fullName)} ${isSelf ? '<span class="badge bg-primary ms-1">You</span>' : ''}</td>
            <td><code>${escapeHtml(u.username)}</code></td>
            <td><span class="badge ${u.role === 'admin' ? 'bg-danger' : 'bg-info text-dark'} text-uppercase">${u.role}</span></td>
            <td><span class="badge ${u.status === 'approved' ? 'bg-success' : 'bg-secondary'} badge-status text-capitalize">${u.status}</span></td>
            <td class="text-center">
                ${isSelf ? `
                    <span class="text-muted small italic">Cannot delete active session</span>
                ` : `
                    <button class="btn btn-sm btn-outline-danger fw-bold" onclick="deleteUserAccount('${u.username}')">
                        <i class="bi bi-trash me-1"></i> Delete Account
                    </button>
                `}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteUserAccount(username) {
    const targetUser = users.find(u => u.username === username);
    if (!targetUser) return;

    if (confirm(`Are you sure you want to permanently delete the account for "${targetUser.fullName}" (@${targetUser.username})?\n\nThis action cannot be undone.`)) {
        users = users.filter(u => u.username !== username);
        saveStorage();
        renderAll();
        alert(`Account "${targetUser.fullName}" (@${targetUser.username}) has been successfully deleted.`);
    }
}

function approveUser(username) {
    const user = users.find(u => u.username === username);
    if (user) {
        user.status = 'approved';
        saveStorage();
        renderAll();
        alert(`Account for "${user.fullName}" (${user.username}) has been approved!`);
    }
}

function rejectUser(username) {
    const user = users.find(u => u.username === username);
    if (user && confirm(`Are you sure you want to reject registration for "${user.fullName}"?`)) {
        user.status = 'rejected';
        saveStorage();
        renderAll();
    }
}

function handleDonorSourceChange() {
    const donorSource = document.getElementById('medDonorSource').value;
    const specifyContainer = document.getElementById('donorSpecifyContainer');
    const specifyInput = document.getElementById('medDonorSpecify');

    if (donorSource === 'Donations' || donorSource === 'Others') {
        specifyContainer.classList.remove('d-none');
        specifyInput.setAttribute('required', 'true');
    } else {
        specifyContainer.classList.add('d-none');
        specifyInput.removeAttribute('required');
        specifyInput.value = '';
    }
}

// INVENTORY RENDER & ACTIONS
function renderInventory() {
    const search = document.getElementById('medSearchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('medCategoryFilter').value;
    const statusFilter = document.getElementById('medStatusFilter').value;
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = '';

    const today = new Date();

    const filtered = inventory.filter(item => {
        const matches = item.name.toLowerCase().includes(search) ||
                        item.category.toLowerCase().includes(search) ||
                        (item.donorSource && item.donorSource.toLowerCase().includes(search)) ||
                        (item.donorSpecify && item.donorSpecify.toLowerCase().includes(search));
        if (!matches) return false;

        if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;

        const exp = new Date(item.expDate);
        const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));

        if (statusFilter === 'LOW') return item.qty <= 30;
        if (statusFilter === 'EXPIRING') return diffDays > 0 && diffDays <= 90;
        if (statusFilter === 'EXPIRED') return diffDays <= 0;
        if (statusFilter === 'NORMAL') return item.qty > 30 && diffDays > 30;
        return true;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">No medicine stock found matching your criteria.</td></tr>`;
        return;
    }

    filtered.forEach(item => {
        const exp = new Date(item.expDate);
        const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));

        let statusBadge = '<span class="badge bg-success badge-status">In Stock</span>';
        if (diffDays <= 0) {
            statusBadge = '<span class="badge bg-danger badge-status">EXPIRED</span>';
        } else if (diffDays <= 90) {
            statusBadge = `<span class="badge bg-warning text-dark badge-status">Expiring (${diffDays}d)</span>`;
        } else if (item.qty <= 30) {
            statusBadge = '<span class="badge bg-warning text-dark badge-status">Low Stock</span>';
        }

        let donorDisplay = item.donorSource || 'LGU Procured';
        if ((item.donorSource === 'Donations' || item.donorSource === 'Others') && item.donorSpecify) {
            donorDisplay = `${item.donorSource} (${item.donorSpecify})`;
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="fw-bold">${escapeHtml(item.name)}</td>
            <td><span class="badge bg-light text-dark border">${escapeHtml(item.category)}</span></td>
            <td><span class="badge bg-secondary text-white">${escapeHtml(donorDisplay)}</span></td>
            <td><code>${escapeHtml(item.batch || 'N/A')}</code></td>
            <td class="${item.qty <= 30 ? 'text-danger fw-bold' : ''}">${item.qty} units</td>
            <td>${item.expDate}</td>
            <td>${statusBadge}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditMedModal('${item.id}')" title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="triggerDeleteMed('${item.id}')" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// MULTI-MEDICINE ADDITION FUNCTIONS
function addAddMedicineRow(itemData = null) {
    const container = document.getElementById('addMedicineItemsContainer');
    const rowId = 'add-med-row-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

    const rowDiv = document.createElement('div');
    rowDiv.className = 'med-item-row';
    rowDiv.id = rowId;

    rowDiv.innerHTML = `
        <div class="row g-2 align-items-center mb-2">
            <div class="col-md-6">
                <label class="form-label fw-semibold small text-muted mb-1">Medicine Name <span class="text-danger">*</span></label>
                <input type="text" class="form-control add-med-name" placeholder="e.g. Paracetamol 500mg Tablet" required value="${itemData ? escapeHtml(itemData.name) : ''}">
            </div>
            <div class="col-md-5">
                <label class="form-label fw-semibold small text-muted mb-1">Category</label>
                <select class="form-select add-med-category">
                    <option value="Antibiotics/Antibacterials">Antibiotics/Antibacterials</option>
                    <option value="Antihypertensive Medicines">Antihypertensive Medicines</option>
                    <option value="Antidiabetic Medicines">Antidiabetic Medicines</option>
                    <option value="Antipyretics/Analgesics">Antipyretics/Analgesics</option>
                    <option value="Antihistamines/Antiallergics">Antihistamines/Antiallergics</option>
                    <option value="Respiratory Medicines">Respiratory Medicines</option>
                    <option value="Gastrointestinal Medicines">Gastrointestinal Medicines</option>
                    <option value="Vitamins and Minerals">Vitamins and Minerals</option>
                    <option value="Dermatological Medicines">Dermatological Medicines</option>
                    <option value="Mental Health Medicines">Mental Health Medicines</option>
                    <option value="Family Planning/Reproductive Health">Family Planning/Reproductive Health</option>
                    <option value="Cough and Colds Medicines">Cough and Colds Medicines</option>
                    <option value="Anti-TB Medicines">Anti-TB Medicines</option>
                    <option value="Anthelmintics/Deworming Medicines">Anthelmintics/Deworming Medicines</option>
                    <option value="Vaccines">Vaccines</option>
                    <option value="Others">Others</option>
                </select>
            </div>
            <div class="col-md-1 text-end pt-3">
                <button type="button" class="btn btn-outline-danger btn-sm border-0 remove-med-row-btn" onclick="removeAddMedicineRow('${rowId}')" title="Remove Medicine">
                    <i class="bi bi-trash fs-5"></i>
                </button>
            </div>
        </div>
        <div class="row g-2 align-items-center">
            <div class="col-md-4">
                <label class="form-label fw-semibold small text-muted mb-1">Batch / Lot #</label>
                <input type="text" class="form-control add-med-batch" placeholder="e.g. BATCH-2026-01" value="${itemData ? escapeHtml(itemData.batch || '') : ''}">
            </div>
            <div class="col-md-4">
                <label class="form-label fw-semibold small text-muted mb-1">Quantity <span class="text-danger">*</span></label>
                <input type="number" class="form-control add-med-qty" min="1" placeholder="e.g. 1000" required value="${itemData ? itemData.qty : ''}">
            </div>
            <div class="col-md-4">
                <label class="form-label fw-semibold small text-muted mb-1">Expiration Date <span class="text-danger">*</span></label>
                <input type="date" class="form-control add-med-exp" required value="${itemData ? itemData.expDate : ''}">
            </div>
        </div>
    `;

    container.appendChild(rowDiv);

    if (itemData && itemData.category) {
        rowDiv.querySelector('.add-med-category').value = itemData.category;
    }
}

function removeAddMedicineRow(rowId) {
    const container = document.getElementById('addMedicineItemsContainer');
    if (container.children.length <= 1) {
        alert('At least one medicine item is required.');
        return;
    }
    const row = document.getElementById(rowId);
    if (row) row.remove();
}

function openAddMedModal() {
    document.getElementById('addMedicineForm').reset();
    document.getElementById('editMedId').value = '';
    document.getElementById('medModalTitle').innerHTML = `<i class="bi bi-capsule me-2"></i>Add New Medicine Stock`;
   
    document.getElementById('addMoreMedBtn').classList.remove('d-none');
   
    const container = document.getElementById('addMedicineItemsContainer');
    container.innerHTML = '';
    addAddMedicineRow();

    handleDonorSourceChange();
    const modal = new bootstrap.Modal(document.getElementById('addMedicineModal'));
    modal.show();
}

function openEditMedModal(id) {
    const item = inventory.find(i => i.id === id);
    if (!item) return;

    document.getElementById('editMedId').value = item.id;
    document.getElementById('medDonorSource').value = item.donorSource || 'LGU Procured';
    document.getElementById('medDonorSpecify').value = item.donorSpecify || '';

    document.getElementById('addMoreMedBtn').classList.add('d-none');

    const container = document.getElementById('addMedicineItemsContainer');
    container.innerHTML = '';
    addAddMedicineRow(item);

    handleDonorSourceChange();

    document.getElementById('medModalTitle').innerHTML = `<i class="bi bi-pencil-square me-2"></i>Edit Medicine Details`;
    const modal = new bootstrap.Modal(document.getElementById('addMedicineModal'));
    modal.show();
}

function handleSaveMedicine(e) {
    e.preventDefault();
    const editId = document.getElementById('editMedId').value;
    const donorSource = document.getElementById('medDonorSource').value;
    const donorSpecify = document.getElementById('medDonorSpecify').value.trim();

    const rows = document.querySelectorAll('#addMedicineItemsContainer .med-item-row');
    if (rows.length === 0) {
        alert('Please add at least one medicine.');
        return;
    }

    const itemsToSave = [];
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const name = r.querySelector('.add-med-name').value.trim();
        const category = r.querySelector('.add-med-category').value;
        const batch = r.querySelector('.add-med-batch').value.trim();
        const qty = parseInt(r.querySelector('.add-med-qty').value);
        const expDate = r.querySelector('.add-med-exp').value;

        if (!name || isNaN(qty) || qty <= 0 || !expDate) {
            alert('Please fill out all required fields with valid information for all medicine rows.');
            return;
        }

        itemsToSave.push({ name, category, batch, qty, expDate });
    }

    const now = new Date();

    if (editId) {
        // Editing an existing single item
        const idx = inventory.findIndex(i => i.id === editId);
        if (idx !== -1) {
            const item = itemsToSave[0];
            inventory[idx] = {
                ...inventory[idx],
                name: item.name,
                category: item.category,
                batch: item.batch,
                donorSource,
                donorSpecify,
                qty: item.qty,
                expDate: item.expDate
            };
        }
    } else {
        // Adding one or multiple new medicines
        itemsToSave.forEach(item => {
            const medData = {
                id: Date.now().toString() + '-' + Math.random().toString(36).substr(2, 4),
                name: item.name,
                category: item.category,
                batch: item.batch,
                donorSource,
                donorSpecify,
                qty: item.qty,
                expDate: item.expDate
            };
            inventory.push(medData);

            // If source is Donation or Others, automatically add each to Donation Logs
            if (donorSource === 'Donations' || donorSource === 'Others') {
                donationLogs.unshift({
                    id: 'don-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
                    timestamp: now.toLocaleString(),
                    isoDate: now.toISOString(),
                    donorName: donorSpecify || donorSource,
                    medName: item.name,
                    category: item.category,
                    batch: item.batch || 'N/A',
                    qty: item.qty,
                    expDate: item.expDate,
                    receivedBy: currentUser ? currentUser.fullName : 'Staff'
                });
            }
        });
    }

    saveStorage();
    renderAll();

    const modalEl = document.getElementById('addMedicineModal');
    bootstrap.Modal.getInstance(modalEl).hide();
}

function triggerDeleteMed(id) {
    const item = inventory.find(i => i.id === id);
    if (!item) return;

    if (currentUser.role === 'admin') {
        if (confirm(`Admin Action: Are you sure you want to delete ${item.name}?`)) {
            inventory = inventory.filter(i => i.id !== id);
            saveStorage();
            renderAll();
        }
    } else {
        document.getElementById('reqType').value = 'MEDICINE';
        document.getElementById('reqTargetId').value = item.id;
        document.getElementById('reqTargetSummary').innerHTML = `<strong>Medicine:</strong> ${escapeHtml(item.name)}<br><strong>Stock Qty:</strong> ${item.qty} units`;
        document.getElementById('reqReason').value = '';

        const modal = new bootstrap.Modal(document.getElementById('requestDeleteModal'));
        modal.show();
    }
}

// MULTI-MEDICINE DISPENSING ACTIONS
function populateDispenseDropdowns() {
    const container = document.getElementById('dispenseMedicineContainer');
    if (container && container.children.length === 0) {
        addDispenseMedicineRow();
    } else if (container) {
        const allSelects = container.querySelectorAll('.disp-med-select');
        allSelects.forEach(sel => {
            const selectedValue = sel.value;
            updateSingleMedSelectOptions(sel);
            sel.value = selectedValue;
        });
    }

    const qdContainer = document.getElementById('qdMedicineContainer');
    if (qdContainer) {
        const allQdSelects = qdContainer.querySelectorAll('.qd-med-select');
        allQdSelects.forEach(sel => {
            const selectedValue = sel.value;
            updateSingleMedSelectOptions(sel);
            sel.value = selectedValue;
        });
    }
}

function updateSingleMedSelectOptions(selectElement) {
    const currentVal = selectElement.value;
    selectElement.innerHTML = '<option value="">-- Select Medicine --</option>';
    inventory.forEach(i => {
        if (i.qty > 0) {
            const opt = document.createElement('option');
            opt.value = i.id;
            opt.textContent = `${i.name} (${i.qty} avail)`;
            selectElement.appendChild(opt);
        }
    });
    selectElement.value = currentVal;
}

function addDispenseMedicineRow() {
    const container = document.getElementById('dispenseMedicineContainer');
    const rowId = 'med-row-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

    const rowDiv = document.createElement('div');
    rowDiv.className = 'med-item-row';
    rowDiv.id = rowId;

    rowDiv.innerHTML = `
        <div class="row g-2 align-items-center">
            <div class="col-md-5">
                <label class="form-label fw-semibold small text-muted mb-1">Medicine <span class="text-danger">*</span></label>
                <select class="form-select disp-med-select" required onchange="handleMultiMedRowChange(this)">
                    <option value="">-- Select Medicine --</option>
                </select>
            </div>
            <div class="col-md-2">
                <label class="form-label fw-semibold small text-muted mb-1">Stock</label>
                <input type="text" class="form-control bg-light disp-stock-avail" readonly value="0">
            </div>
            <div class="col-md-2">
                <label class="form-label fw-semibold small text-muted mb-1">Quantity <span class="text-danger">*</span></label>
                <input type="number" class="form-control disp-qty-input" min="1" placeholder="e.g. 10" required>
            </div>
            <div class="col-md-2">
                <label class="form-label fw-semibold small text-muted mb-1">Instructions</label>
                <input type="text" class="form-control disp-inst-input" placeholder="e.g. 1 tab 3x/day">
            </div>
            <div class="col-md-1 text-end pt-3">
                <button type="button" class="btn btn-outline-danger btn-sm border-0" onclick="removeDispenseMedicineRow('${rowId}')" title="Remove Medicine">
                    <i class="bi bi-trash fs-5"></i>
                </button>
            </div>
        </div>
    `;

    container.appendChild(rowDiv);
    const selectEl = rowDiv.querySelector('.disp-med-select');
    updateSingleMedSelectOptions(selectEl);
}

function removeDispenseMedicineRow(rowId) {
    const container = document.getElementById('dispenseMedicineContainer');
    if (container.children.length <= 1) {
        alert('At least one medicine row is required to dispense.');
        return;
    }
    const row = document.getElementById(rowId);
    if (row) row.remove();
}

function handleMultiMedRowChange(selectEl) {
    const row = selectEl.closest('.med-item-row');
    const stockInput = row.querySelector('.disp-stock-avail');
    const item = inventory.find(i => i.id === selectEl.value);
    stockInput.value = item ? item.qty : 0;
}

function resetDispenseForm() {
    document.getElementById('dispenseForm').reset();
    const container = document.getElementById('dispenseMedicineContainer');
    container.innerHTML = '';
    addDispenseMedicineRow();
}

function addQdMedicineRow() {
    const container = document.getElementById('qdMedicineContainer');
    const rowId = 'qd-med-row-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

    const rowDiv = document.createElement('div');
    rowDiv.className = 'med-item-row';
    rowDiv.id = rowId;

    rowDiv.innerHTML = `
        <div class="row g-2 align-items-center">
            <div class="col-md-5">
                <label class="form-label fw-semibold small text-muted mb-1">Medicine <span class="text-danger">*</span></label>
                <select class="form-select qd-med-select" required onchange="handleQdMedRowChange(this)">
                    <option value="">-- Select Medicine --</option>
                </select>
            </div>
            <div class="col-md-2">
                <label class="form-label fw-semibold small text-muted mb-1">Stock</label>
                <input type="text" class="form-control bg-light qd-stock-avail" readonly value="0">
            </div>
            <div class="col-md-2">
                <label class="form-label fw-semibold small text-muted mb-1">Quantity <span class="text-danger">*</span></label>
                <input type="number" class="form-control qd-qty-input" min="1" placeholder="e.g. 10" required>
            </div>
            <div class="col-md-2">
                <label class="form-label fw-semibold small text-muted mb-1">Instructions</label>
                <input type="text" class="form-control qd-inst-input" placeholder="e.g. 1 tab 3x/day">
            </div>
            <div class="col-md-1 text-end pt-3">
                <button type="button" class="btn btn-outline-danger btn-sm border-0" onclick="removeQdMedicineRow('${rowId}')" title="Remove Medicine">
                    <i class="bi bi-trash fs-5"></i>
                </button>
            </div>
        </div>
    `;

    container.appendChild(rowDiv);
    const selectEl = rowDiv.querySelector('.qd-med-select');
    updateSingleMedSelectOptions(selectEl);
}

function removeQdMedicineRow(rowId) {
    const container = document.getElementById('qdMedicineContainer');
    if (container.children.length <= 1) {
        alert('At least one medicine row is required to dispense.');
        return;
    }
    const row = document.getElementById(rowId);
    if (row) row.remove();
}

function handleQdMedRowChange(selectEl) {
    const row = selectEl.closest('.med-item-row');
    const stockInput = row.querySelector('.qd-stock-avail');
    const item = inventory.find(i => i.id === selectEl.value);
    stockInput.value = item ? item.qty : 0;
}

function handleDispenseSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('dispPatientName').value.trim();
    const contactNo = document.getElementById('dispContactNo').value.trim();
    const patId = document.getElementById('dispPatientId').value.trim();
    const age = parseInt(document.getElementById('dispPatientAge').value);
    const sex = document.getElementById('dispPatientSex').value;
    const brgy = document.getElementById('dispBarangay').value;
    const philHealthRegistered = document.getElementById('dispPhilHealthRegistered').value;
    const yakapRegistered = document.getElementById('dispYakapRegistered').value;
    const doctor = document.getElementById('dispDoctor').value.trim();
    const diagnosis = document.getElementById('dispDiagnosis').value.trim();

    const rows = document.querySelectorAll('#dispenseMedicineContainer .med-item-row');
    if (rows.length === 0) {
        alert('Please add at least one medicine item to dispense.');
        return;
    }

    const itemsToDispense = [];
    const selectedMedIds = new Set();

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const medId = row.querySelector('.disp-med-select').value;
        const qty = parseInt(row.querySelector('.disp-qty-input').value);
        const instructions = row.querySelector('.disp-inst-input').value.trim();

        if (!medId) {
            alert('Please select a medicine for all rows.');
            return;
        }

        if (selectedMedIds.has(medId)) {
            alert('Duplicate medicine detected in list. Please consolidate quantities into one row or select different medicines.');
            return;
        }
        selectedMedIds.add(medId);

        const med = inventory.find(item => item.id === medId);
        if (!med || qty <= 0 || qty > med.qty) {
            alert(`Insufficient stock or invalid quantity for "${med ? med.name : 'Selected Medicine'}". Available: ${med ? med.qty : 0}`);
            return;
        }

        itemsToDispense.push({ med, qty, instructions });
    }

    const now = new Date();
    itemsToDispense.forEach(item => {
        item.med.qty -= item.qty;

        patientLogs.unshift({
            id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            timestamp: now.toLocaleString(),
            isoDate: now.toISOString(),
            patientName: name,
            contactNo: contactNo || 'N/A',
            patientId: patId || 'PH-' + Date.now().toString().slice(-4),
            age, sex, barangay: brgy,
            philHealthRegistered: philHealthRegistered || 'No',
            yakapRegistered: yakapRegistered || 'No',
            medId: item.med.id,
            medName: item.med.name,
            qtyDispensed: item.qty,
            doctor: doctor || 'N/A',
            diagnosis: diagnosis || 'N/A',
            instructions: item.instructions || 'N/A',
            issuedBy: currentUser.fullName
        });
    });

    saveStorage();
    renderAll();
    alert(`Successfully dispensed ${itemsToDispense.length} medicine type(s) to ${name}!`);
    resetDispenseForm();
}

// PATIENT LOGS RENDER
function renderPatients() {
    const search = document.getElementById('patientSearchInput').value.toLowerCase();
    const philHealthFilter = document.getElementById('patientPhilHealthFilter') ? document.getElementById('patientPhilHealthFilter').value : 'ALL';
    const yakapFilter = document.getElementById('patientYakapFilter').value;
    const brgyFilter = document.getElementById('patientBarangayFilter').value;
    const tbody = document.getElementById('patientsTableBody');
    tbody.innerHTML = '';

    const filtered = patientLogs.filter(log => {
        const matches = log.patientName.toLowerCase().includes(search) ||
                        log.patientId.toLowerCase().includes(search) ||
                        (log.contactNo && log.contactNo.toLowerCase().includes(search)) ||
                        (log.diagnosis && log.diagnosis.toLowerCase().includes(search)) ||
                        log.medName.toLowerCase().includes(search) ||
                        (log.issuedBy && log.issuedBy.toLowerCase().includes(search));
        if (!matches) return false;
        if (brgyFilter !== 'ALL' && log.barangay !== brgyFilter) return false;
        if (philHealthFilter === 'YES' && log.philHealthRegistered !== 'Yes') return false;
        if (philHealthFilter === 'NO' && log.philHealthRegistered === 'Yes') return false;
        if (yakapFilter === 'YES' && log.yakapRegistered !== 'Yes') return false;
        if (yakapFilter === 'NO' && log.yakapRegistered === 'Yes') return false;
        return true;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" class="text-center text-muted py-4">No dispensing logs found.</td></tr>`;
        return;
    }

    filtered.forEach(log => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="small text-muted">${log.timestamp}</td>
            <td>
                <div class="fw-bold text-dark">${escapeHtml(log.patientName)}</div>
                <div class="small text-muted">${log.age} yrs • ${log.sex} • ID: ${escapeHtml(log.patientId)}</div>
            </td>
            <td><span class="badge bg-light text-dark border">${escapeHtml(log.diagnosis || 'N/A')}</span></td>
            <td class="small">${escapeHtml(log.contactNo || 'N/A')}</td>
            <td><span class="badge bg-light text-dark border">${escapeHtml(log.barangay)}</span></td>
            <td><span class="badge ${log.philHealthRegistered === 'Yes' ? 'bg-primary' : 'bg-secondary'}">${escapeHtml(log.philHealthRegistered || 'No')}</span></td>
            <td><span class="badge ${log.yakapRegistered === 'Yes' ? 'bg-success' : 'bg-secondary'}">${escapeHtml(log.yakapRegistered || 'No')}</span></td>
            <td class="fw-semibold text-primary">${escapeHtml(log.medName)}</td>
            <td class="fw-bold text-success">${log.qtyDispensed}</td>
            <td><span class="badge bg-info text-dark fw-bold badge-status"><i class="bi bi-person-fill me-1"></i>${escapeHtml(log.issuedBy || 'Staff')}</span></td>
            <td class="text-center">
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-success btn-sm" onclick="openQuickDispense('${log.id}')" title="Dispense Again to Patient">
                        <i class="bi bi-plus-circle me-1"></i> Dispense
                    </button>
                    <button class="btn btn-outline-info btn-sm" onclick="viewPatientHistory('${log.id}')" title="View Patient History">
                        <i class="bi bi-clock-history me-1"></i> History
                    </button>
                    <button class="btn btn-outline-danger btn-sm" onclick="triggerDeleteLog('${log.id}')" title="Delete Log">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openQuickDispense(logId) {
    const log = patientLogs.find(l => l.id === logId);
    if (!log) return;

    document.getElementById('qdPatientName').textContent = log.patientName;
    document.getElementById('qdPatientDetails').textContent = `${log.age} y/o • ${log.sex} • ${log.barangay} (ID: ${log.patientId}) • Tel: ${log.contactNo || 'N/A'}`;

    document.getElementById('qdPatientNameVal').value = log.patientName;
    document.getElementById('qdContactNoVal').value = log.contactNo || '';
    document.getElementById('qdPatientIdVal').value = log.patientId;
    document.getElementById('qdPatientAgeVal').value = log.age;
    document.getElementById('qdPatientSexVal').value = log.sex;
    document.getElementById('qdBarangayVal').value = log.barangay;
    document.getElementById('qdPhilHealthRegisteredVal').value = log.philHealthRegistered || 'No';
    document.getElementById('qdYakapRegisteredVal').value = log.yakapRegistered || 'No';

    document.getElementById('quickDispenseForm').reset();
    document.getElementById('qdPhilHealthRegistered').value = log.philHealthRegistered || 'No';
    document.getElementById('qdYakapRegistered').value = log.yakapRegistered || 'No';

    const container = document.getElementById('qdMedicineContainer');
    container.innerHTML = '';
    addQdMedicineRow();

    const modal = new bootstrap.Modal(document.getElementById('quickDispenseModal'));
    modal.show();
}

function handleQuickDispenseSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('qdPatientNameVal').value;
    const contactNo = document.getElementById('qdContactNoVal').value;
    const patId = document.getElementById('qdPatientIdVal').value;
    const age = parseInt(document.getElementById('qdPatientAgeVal').value);
    const sex = document.getElementById('qdPatientSexVal').value;
    const brgy = document.getElementById('qdBarangayVal').value;
    const philHealthRegistered = document.getElementById('qdPhilHealthRegistered').value;
    const yakapRegistered = document.getElementById('qdYakapRegistered').value;
    const doctor = document.getElementById('qdDoctor').value.trim();
    const diagnosis = document.getElementById('qdDiagnosis').value.trim();

    const rows = document.querySelectorAll('#qdMedicineContainer .med-item-row');
    if (rows.length === 0) {
        alert('Please add at least one medicine item to dispense.');
        return;
    }

    const itemsToDispense = [];
    const selectedMedIds = new Set();

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const medId = row.querySelector('.qd-med-select').value;
        const qty = parseInt(row.querySelector('.qd-qty-input').value);
        const instructions = row.querySelector('.qd-inst-input').value.trim();

        if (!medId) {
            alert('Please select a medicine for all rows.');
            return;
        }

        if (selectedMedIds.has(medId)) {
            alert('Duplicate medicine detected in list. Please consolidate quantities into one row or select different medicines.');
            return;
        }
        selectedMedIds.add(medId);

        const med = inventory.find(item => item.id === medId);
        if (!med || qty <= 0 || qty > med.qty) {
            alert(`Insufficient stock or invalid quantity for "${med ? med.name : 'Selected Medicine'}". Available: ${med ? med.qty : 0}`);
            return;
        }

        itemsToDispense.push({ med, qty, instructions });
    }

    const now = new Date();
    itemsToDispense.forEach(item => {
        item.med.qty -= item.qty;

        patientLogs.unshift({
            id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            timestamp: now.toLocaleString(),
            isoDate: now.toISOString(),
            patientName: name,
            contactNo: contactNo || 'N/A',
            patientId: patId,
            age, sex, barangay: brgy,
            philHealthRegistered: philHealthRegistered || 'No',
            yakapRegistered: yakapRegistered || 'No',
            medId: item.med.id,
            medName: item.med.name,
            qtyDispensed: item.qty,
            doctor: doctor || 'N/A',
            diagnosis: diagnosis || 'N/A',
            instructions: item.instructions || 'N/A',
            issuedBy: currentUser.fullName
        });
    });

    saveStorage();
    renderAll();

    const modalEl = document.getElementById('quickDispenseModal');
    bootstrap.Modal.getInstance(modalEl).hide();
    alert(`Successfully dispensed ${itemsToDispense.length} medicine type(s) to ${name}!`);
}

function viewPatientHistory(logId) {
    const target = patientLogs.find(l => l.id === logId);
    if (!target) return;

    const history = patientLogs.filter(l => l.patientName.toLowerCase().trim() === target.patientName.toLowerCase().trim());

    let html = `
        <div class="p-3 bg-light rounded border mb-3">
            <h4 class="fw-bold text-primary mb-1">${escapeHtml(target.patientName)}</h4>
            <div class="small text-muted"><i class="bi bi-geo-alt me-1"></i>${escapeHtml(target.barangay)} | ${target.age} y/o (${target.sex}) | ID: ${escapeHtml(target.patientId)} | Tel: ${escapeHtml(target.contactNo || 'N/A')}</div>
            <div class="mt-1 small fw-semibold"><i class="bi bi-patch-check me-1"></i>PhilHealth Registered: <span class="badge ${target.philHealthRegistered === 'Yes' ? 'bg-primary' : 'bg-secondary'} me-2">${escapeHtml(target.philHealthRegistered || 'No')}</span> YAKAP RHU Registered: <span class="badge ${target.yakapRegistered === 'Yes' ? 'bg-success' : 'bg-secondary'}">${escapeHtml(target.yakapRegistered || 'No')}</span></div>
            <div class="mt-2 fw-semibold text-success">Total Encounters: ${history.length} visit(s)</div>
        </div>
        <div class="px-2">
    `;

    history.forEach(rec => {
        html += `
            <div class="timeline-item">
                <div class="d-flex justify-content-between align-items-center">
                    <h6 class="fw-bold mb-0 text-dark">${escapeHtml(rec.medName)}</h6>
                    <span class="badge bg-success">${rec.qtyDispensed} units</span>
                </div>
                <div class="small text-muted mb-1"><i class="bi bi-calendar3 me-1"></i>${rec.timestamp} • Issued by: <strong>${escapeHtml(rec.issuedBy)}</strong></div>
                <div class="bg-white p-2 rounded border small">
                    <div><strong>Doctor:</strong> ${escapeHtml(rec.doctor)}</div>
                    <div><strong>Diagnosis:</strong> ${escapeHtml(rec.diagnosis || 'N/A')}</div>
                    <div><strong>Instructions:</strong> ${escapeHtml(rec.instructions)}</div>
                </div>
            </div>
        `;
    });

    html += `</div>`;
    document.getElementById('patientRecordModalBody').innerHTML = html;
    const modal = new bootstrap.Modal(document.getElementById('patientRecordModal'));
    modal.show();
}

function triggerDeleteLog(logId) {
    const log = patientLogs.find(l => l.id === logId);
    if (!log) return;

    if (currentUser.role === 'admin') {
        if (confirm(`Admin Action: Delete log for ${log.patientName}? Stock will be restored.`)) {
            const med = inventory.find(i => i.id === log.medId);
            if (med) med.qty += log.qtyDispensed;

            patientLogs = patientLogs.filter(l => l.id !== logId);
            saveStorage();
            renderAll();
        }
    } else {
        document.getElementById('reqType').value = 'PATIENT_LOG';
        document.getElementById('reqTargetId').value = log.id;
        document.getElementById('reqTargetSummary').innerHTML = `<strong>Patient:</strong> ${escapeHtml(log.patientName)}<br><strong>Medicine:</strong> ${escapeHtml(log.medName)} (${log.qtyDispensed} units)`;
        document.getElementById('reqReason').value = '';

        const modal = new bootstrap.Modal(document.getElementById('requestDeleteModal'));
        modal.show();
    }
}

function submitDeleteRequest(e) {
    e.preventDefault();
    const type = document.getElementById('reqType').value;
    const targetId = document.getElementById('reqTargetId').value;
    const reason = document.getElementById('reqReason').value.trim();

    let targetSummary = '';
    if (type === 'MEDICINE') {
        const item = inventory.find(i => i.id === targetId);
        targetSummary = item ? `${item.name} (${item.qty} units)` : 'Medicine Stock';
    } else {
        const log = patientLogs.find(l => l.id === targetId);
        targetSummary = log ? `Dispense Log: ${log.patientName} - ${log.medName}` : 'Patient Log';
    }

    requests.unshift({
        id: 'req-' + Date.now(),
        date: new Date().toLocaleString(),
        type,
        targetId,
        targetSummary,
        requestedBy: currentUser.fullName,
        reason,
        status: 'PENDING'
    });

    saveStorage();
    renderAll();

    const modalEl = document.getElementById('requestDeleteModal');
    bootstrap.Modal.getInstance(modalEl).hide();
    alert('Deletion request submitted to Administrator for approval.');
}

function renderRequests() {
    const tbody = document.getElementById('requestsTableBody');
    tbody.innerHTML = '';

    const pending = requests.filter(r => r.status === 'PENDING');

    if (pending.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No pending deletion requests.</td></tr>`;
        return;
    }

    pending.forEach(req => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="small text-muted">${req.date}</td>
            <td><span class="badge bg-warning text-dark">${req.type}</span></td>
            <td class="fw-semibold">${escapeHtml(req.targetSummary)}</td>
            <td>${escapeHtml(req.requestedBy)}</td>
            <td class="small text-secondary">${escapeHtml(req.reason)}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-success me-1 fw-bold" onclick="approveRequest('${req.id}')">Approve</button>
                <button class="btn btn-sm btn-outline-secondary fw-bold" onclick="rejectRequest('${req.id}')">Reject</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function approveRequest(reqId) {
    const req = requests.find(r => r.id === reqId);
    if (!req) return;

    if (req.type === 'MEDICINE') {
        inventory = inventory.filter(i => i.id !== req.targetId);
    } else if (req.type === 'PATIENT_LOG') {
        const log = patientLogs.find(l => l.id === req.targetId);
        if (log) {
            const med = inventory.find(m => m.id === log.medId);
            if (med) med.qty += log.qtyDispensed;
        }
        patientLogs = patientLogs.filter(l => l.id !== req.targetId);
    }

    req.status = 'APPROVED';
    saveStorage();
    renderAll();
    alert('Request approved and action executed.');
}

function rejectRequest(reqId) {
    const req = requests.find(r => r.id === reqId);
    if (!req) return;

    req.status = 'REJECTED';
    saveStorage();
    renderAll();
}

function renderReports() {
    const period = document.getElementById('reportPeriodSelect').value;
    const now = new Date();
    const todayStr = now.toLocaleDateString();

    const filtered = patientLogs.filter(log => {
        const logDate = new Date(log.isoDate || log.timestamp);
        const diffDays = (now - logDate) / (1000 * 60 * 60 * 24);

        if (period === 'DAY') return logDate.toLocaleDateString() === todayStr;
        if (period === 'WEEK') return diffDays <= 7;
        if (period === 'MONTH') return diffDays <= 30;
        return true;
    });

    const summary = {};
    let totalUnits = 0;

    filtered.forEach(log => {
        if (!summary[log.medName]) summary[log.medName] = { qty: 0, count: 0 };
        summary[log.medName].qty += log.qtyDispensed;
        summary[log.medName].count += 1;
        totalUnits += log.qtyDispensed;
    });

    let topMed = 'None';
    let maxQty = 0;
    Object.keys(summary).forEach(m => {
        if (summary[m].qty > maxQty) {
            maxQty = summary[m].qty;
            topMed = `${m} (${maxQty} units)`;
        }
    });

    document.getElementById('rep-total-units').textContent = totalUnits;
    document.getElementById('rep-total-patients').textContent = filtered.length;
    document.getElementById('rep-top-medicine').textContent = topMed;

    const tbody = document.getElementById('reportTableBody');
    tbody.innerHTML = '';

    const keys = Object.keys(summary);
    if (keys.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">No data available for selected period.</td></tr>`;
        return;
    }

    keys.forEach(med => {
        const item = summary[med];
        const pct = totalUnits > 0 ? ((item.qty / totalUnits) * 100).toFixed(1) : 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="fw-bold">${escapeHtml(med)}</td>
            <td class="fw-bold text-success">${item.qty} units</td>
            <td>${item.count} patient(s)</td>
            <td>
                <div class="d-flex align-items-center gap-2">
                    <div class="progress flex-grow-1" style="height: 8px;">
                        <div class="progress-bar bg-success" style="width: ${pct}%"></div>
                    </div>
                    <span class="small text-muted">${pct}%</span>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// EXPORT FUNCTIONS
function downloadCSV(content, fileName) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function exportInventoryCSV() {
    let csv = 'ID,Medicine Name,Category,Donor Source,Donor Specify,Batch Number,Quantity,Expiration Date\n';
    inventory.forEach(i => {
        csv += `"${i.id}","${i.name}","${i.category}","${i.donorSource || ''}","${i.donorSpecify || ''}","${i.batch || ''}",${i.qty},"${i.expDate}"\n`;
    });
    downloadCSV(csv, `MHO_Inventory_${new Date().toISOString().split('T')[0]}.csv`);
}

function exportPatientsCSV() {
    let csv = 'Timestamp,Patient Name,Diagnosis,Contact Number,PhilHealth ID,Age,Sex,Barangay,Registered in PhilHealth,Registered in YAKAP,Medicine,Qty,Issued By\n';
    patientLogs.forEach(l => {
        csv += `"${l.timestamp}","${l.patientName}","${l.diagnosis || ''}","${l.contactNo || ''}","${l.patientId}",${l.age},"${l.sex}","${l.barangay}","${l.philHealthRegistered || 'No'}","${l.yakapRegistered || 'No'}","${l.medName}",${l.qtyDispensed},"${l.issuedBy}"\n`;
    });
    downloadCSV(csv, `MHO_Patient_Logs_${new Date().toISOString().split('T')[0]}.csv`);
}