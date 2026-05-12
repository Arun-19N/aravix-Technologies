/**
 * Dashboard Module
 * Handles all dashboard functionality: stats, charts, users table, logs, analytics.
 */

/* ═══════════════════════════════════════════════════════════════
   STATE
   ═══════════════════════════════════════════════════════════════ */

let currentPage = 1;
let currentLogsPage = 1;
let currentAppsPage = 1;
let currentMsgsPage = 1;
let searchTimeout = null;

// Chart instances (for destruction/recreation)
let registrationsChart = null;
let statusChart = null;
let monthlyChart = null;
let analyticsLineChart = null;
let analyticsRatioChart = null;
let analyticsBarChart = null;

/* ═══════════════════════════════════════════════════════════════
   INITIALIZATION
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', async () => {
    showLoader();

    try {
        // Verify authentication
        const admin = await apiGet('/me');
        if (admin && admin.username) {
            document.getElementById('adminUsername').textContent = admin.username;
            document.getElementById('adminAvatar').textContent = admin.username[0].toUpperCase();
        }

        // Load initial data
        await Promise.all([
            loadDashboardStats(),
            loadAnalytics(),
        ]);

    } catch (error) {
        // Redirect to login if not authenticated
        window.location.href = '/frontend/login.html';
        return;
    } finally {
        hideLoader();
    }
});

/* ═══════════════════════════════════════════════════════════════
   TAB NAVIGATION
   ═══════════════════════════════════════════════════════════════ */

const TAB_TITLES = {
    overview: { title: 'Overview', subtitle: 'Dashboard analytics & statistics' },
    users: { title: 'Users', subtitle: 'Manage user registrations' },
    analytics: { title: 'Analytics', subtitle: 'Insights & performance metrics' },
    logs: { title: 'Activity Log', subtitle: 'Admin action history' },
};

function switchTab(tabName) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === tabName);
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    const targetTab = document.getElementById(`tab-${tabName}`);
    if (targetTab) targetTab.classList.add('active');

    // Update topbar
    if (TAB_TITLES[tabName]) {
        document.getElementById('pageTitle').textContent = TAB_TITLES[tabName].title;
        document.getElementById('pageSubtitle').textContent = TAB_TITLES[tabName].subtitle;
    }

    // Load data for the tab
    if (tabName === 'users') loadUsers();
    if (tabName === 'logs') loadLogs();
    if (tabName === 'analytics') loadAnalytics();
    if (tabName === 'applications') loadApplications();
    if (tabName === 'messages') loadMessages();

    // Close sidebar on mobile
    document.getElementById('sidebar').classList.remove('open');
}

/* ═══════════════════════════════════════════════════════════════
   SIDEBAR TOGGLE (Mobile)
   ═══════════════════════════════════════════════════════════════ */

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

/* ═══════════════════════════════════════════════════════════════
   LOGOUT
   ═══════════════════════════════════════════════════════════════ */

async function handleLogout() {
    try {
        await apiPost('/logout', {});
    } catch {
        // Continue with logout even if API fails
    }
    window.location.href = '/frontend/login.html';
}

/* ═══════════════════════════════════════════════════════════════
   DASHBOARD STATS
   ═══════════════════════════════════════════════════════════════ */

async function loadDashboardStats() {
    try {
        const stats = await apiGet('/dashboard/stats');

        animateCounter(document.getElementById('statTotal'), stats.total_users);
        animateCounter(document.getElementById('statAccepted'), stats.accepted_users);
        animateCounter(document.getElementById('statRejected'), stats.rejected_users);
        animateCounter(document.getElementById('statPending'), stats.pending_users);

        // Update pending badge
        const badge = document.getElementById('pendingBadge');
        if (badge) badge.textContent = stats.pending_users;

        // Update total change text
        const totalChange = document.getElementById('statTotalChange');
        if (totalChange) {
            totalChange.innerHTML = `<span>↑</span> <span>${stats.total_users} registered total</span>`;
        }

    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS & CHARTS
   ═══════════════════════════════════════════════════════════════ */

async function loadAnalytics() {
    try {
        const data = await apiGet('/dashboard/analytics');

        // Update insight cards
        document.getElementById('insightConversion').textContent = data.conversion_rate + '%';
        document.getElementById('insightGrowth').textContent =
            (data.growth_percentage >= 0 ? '+' : '') + data.growth_percentage + '%';
        document.getElementById('insightActive').textContent = data.active_users_7d;

        // Render charts
        renderRegistrationsChart(data.daily_registrations);
        renderStatusChart(data.accept_reject_ratio);
        renderMonthlyChart(data.monthly_growth);
        renderAnalyticsCharts(data);

    } catch (error) {
        console.error('Failed to load analytics:', error);
    }
}

/* ── Chart.js Global Config ──────────────────────────────── */
function getChartDefaults() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#94a3b8',
                    font: { family: 'Inter', size: 12 },
                    padding: 16,
                },
            },
            tooltip: {
                backgroundColor: '#1e293b',
                titleColor: '#f1f5f9',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(148, 163, 184, 0.1)',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 12,
                titleFont: { family: 'Inter', weight: '600' },
                bodyFont: { family: 'Inter' },
            },
        },
        scales: {
            x: {
                grid: { color: 'rgba(148, 163, 184, 0.06)' },
                ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
            },
            y: {
                grid: { color: 'rgba(148, 163, 184, 0.06)' },
                ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } },
                beginAtZero: true,
            },
        },
    };
}

/* ── Registrations Line Chart (Overview) ───────────────── */
function renderRegistrationsChart(dailyData) {
    const ctx = document.getElementById('registrationsChart');
    if (!ctx) return;

    if (registrationsChart) registrationsChart.destroy();

    const labels = dailyData.map(d => {
        const date = new Date(d.date);
        return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    });
    const values = dailyData.map(d => d.count);

    registrationsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Registrations',
                data: values,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.08)',
                borderWidth: 2.5,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#6366f1',
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBorderWidth: 2,
                pointHoverBackgroundColor: '#fff',
            }],
        },
        options: {
            ...getChartDefaults(),
            plugins: {
                ...getChartDefaults().plugins,
                legend: { display: false },
            },
        },
    });
}

/* ── Status Doughnut Chart ─────────────────────────────── */
function renderStatusChart(ratio) {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;

    if (statusChart) statusChart.destroy();

    statusChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Accepted', 'Rejected', 'Pending'],
            datasets: [{
                data: [ratio.accepted, ratio.rejected, ratio.pending],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(239, 68, 68, 1)',
                    'rgba(245, 158, 11, 1)',
                ],
                borderWidth: 1,
                hoverOffset: 8,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#94a3b8',
                        font: { family: 'Inter', size: 12 },
                        padding: 20,
                        usePointStyle: true,
                        pointStyleWidth: 10,
                    },
                },
                tooltip: getChartDefaults().plugins.tooltip,
            },
        },
    });
}

/* ── Monthly Bar Chart (Overview) ──────────────────────── */
function renderMonthlyChart(monthlyData) {
    const ctx = document.getElementById('monthlyChart');
    if (!ctx) return;

    if (monthlyChart) monthlyChart.destroy();

    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: monthlyData.map(m => m.month),
            datasets: [{
                label: 'Users',
                data: monthlyData.map(m => m.count),
                backgroundColor: 'rgba(139, 92, 246, 0.6)',
                borderColor: 'rgba(139, 92, 246, 1)',
                borderWidth: 1,
                borderRadius: 6,
                borderSkipped: false,
                maxBarThickness: 50,
            }],
        },
        options: {
            ...getChartDefaults(),
            plugins: {
                ...getChartDefaults().plugins,
                legend: { display: false },
            },
        },
    });
}

/* ── Analytics Tab Charts ──────────────────────────────── */
function renderAnalyticsCharts(data) {
    // Line chart
    const lineCtx = document.getElementById('analyticsLineChart');
    if (lineCtx) {
        if (analyticsLineChart) analyticsLineChart.destroy();

        const labels = data.daily_registrations.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        });

        analyticsLineChart = new Chart(lineCtx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Daily Registrations',
                    data: data.daily_registrations.map(d => d.count),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 2,
                    pointHoverRadius: 6,
                }],
            },
            options: {
                ...getChartDefaults(),
                plugins: {
                    ...getChartDefaults().plugins,
                    legend: { display: false },
                },
            },
        });
    }

    // Ratio chart
    const ratioCtx = document.getElementById('analyticsRatioChart');
    if (ratioCtx) {
        if (analyticsRatioChart) analyticsRatioChart.destroy();

        analyticsRatioChart = new Chart(ratioCtx, {
            type: 'polarArea',
            data: {
                labels: ['Accepted', 'Rejected', 'Pending'],
                datasets: [{
                    data: [
                        data.accept_reject_ratio.accepted,
                        data.accept_reject_ratio.rejected,
                        data.accept_reject_ratio.pending,
                    ],
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.5)',
                        'rgba(239, 68, 68, 0.5)',
                        'rgba(245, 158, 11, 0.5)',
                    ],
                    borderColor: [
                        'rgba(16, 185, 129, 1)',
                        'rgba(239, 68, 68, 1)',
                        'rgba(245, 158, 11, 1)',
                    ],
                    borderWidth: 1,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#94a3b8',
                            font: { family: 'Inter', size: 12 },
                            padding: 16,
                            usePointStyle: true,
                        },
                    },
                    tooltip: getChartDefaults().plugins.tooltip,
                },
                scales: {
                    r: {
                        grid: { color: 'rgba(148, 163, 184, 0.08)' },
                        ticks: { display: false },
                    },
                },
            },
        });
    }

    // Bar chart
    const barCtx = document.getElementById('analyticsBarChart');
    if (barCtx) {
        if (analyticsBarChart) analyticsBarChart.destroy();

        analyticsBarChart = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: data.monthly_growth.map(m => m.month),
                datasets: [{
                    label: 'Monthly Registrations',
                    data: data.monthly_growth.map(m => m.count),
                    backgroundColor: 'rgba(99, 102, 241, 0.5)',
                    borderColor: 'rgba(99, 102, 241, 1)',
                    borderWidth: 1,
                    borderRadius: 8,
                    borderSkipped: false,
                }],
            },
            options: {
                ...getChartDefaults(),
                plugins: {
                    ...getChartDefaults().plugins,
                    legend: { display: false },
                },
            },
        });
    }
}

/* ═══════════════════════════════════════════════════════════════
   USERS TABLE
   ═══════════════════════════════════════════════════════════════ */

async function loadUsers(page = 1) {
    currentPage = page;
    const tbody = document.getElementById('usersTableBody');

    // Get filter values
    const search = document.getElementById('searchInput')?.value || '';
    const status = document.getElementById('statusFilter')?.value || '';
    const dateFrom = document.getElementById('dateFrom')?.value || '';
    const dateTo = document.getElementById('dateTo')?.value || '';

    // Build query string
    let params = `?page=${page}&per_page=10`;
    if (search) params += `&search=${encodeURIComponent(search)}`;
    if (status) params += `&status=${status}`;
    if (dateFrom) params += `&date_from=${dateFrom}`;
    if (dateTo) params += `&date_to=${dateTo}`;

    try {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding:40px;">
            <div class="loader-spinner" style="margin:0 auto;width:30px;height:30px;border-width:2px;"></div>
        </td></tr>`;

        const data = await apiGet(`/users${params}`);

        if (data.users.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding:40px;">No users found</td></tr>`;
        } else {
            tbody.innerHTML = data.users.map(user => `
                <tr>
                    <td>
                        <div class="user-cell">
                            <div class="user-avatar">${getInitials(user.name)}</div>
                            <div>
                                <div class="user-name">${escapeHtml(user.name)}</div>
                            </div>
                        </div>
                    </td>
                    <td style="color: var(--text-secondary);">${escapeHtml(user.email)}</td>
                    <td style="color: var(--text-muted);">${formatDate(user.created_at)}</td>
                    <td>
                        <span class="status-badge ${user.status}">
                            <span class="badge-dot"></span>
                            ${user.status}
                        </span>
                    </td>
                    <td>
                        <div class="action-btns">
                            ${user.status !== 'accepted' ? `
                                <button class="btn-action btn-accept" onclick="acceptUser(${user.id})" title="Accept user">
                                    ✓ Accept
                                </button>
                            ` : ''}
                            ${user.status !== 'rejected' ? `
                                <button class="btn-action btn-reject" onclick="rejectUser(${user.id})" title="Reject user">
                                    ✗ Reject
                                </button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        // Update pagination
        renderPagination(data, 'paginationInfo', 'paginationControls', 'loadUsers');

    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding:40px;">Failed to load users</td></tr>`;
        console.error('Failed to load users:', error);
    }
}

/* ── Accept User ─────────────────────────────────────────── */
async function acceptUser(userId) {
    try {
        const result = await apiPatch(`/users/${userId}/accept`);
        showToast(result.message || 'User accepted!', 'success');
        loadUsers(currentPage);
        loadDashboardStats(); // Refresh stats
    } catch (error) {
        showToast(error.message || 'Failed to accept user', 'error');
    }
}

/* ── Reject User ─────────────────────────────────────────── */
async function rejectUser(userId) {
    try {
        const result = await apiPatch(`/users/${userId}/reject`);
        showToast(result.message || 'User rejected!', 'success');
        loadUsers(currentPage);
        loadDashboardStats();
    } catch (error) {
        showToast(error.message || 'Failed to reject user', 'error');
    }
}

/* ── Search Debounce ─────────────────────────────────────── */
function debounceSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        loadUsers(1);
    }, 350);
}

/* ═══════════════════════════════════════════════════════════════
   ACTIVITY LOGS
   ═══════════════════════════════════════════════════════════════ */

async function loadLogs(page = 1) {
    currentLogsPage = page;
    const tbody = document.getElementById('logsTableBody');

    try {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted" style="padding:40px;">
            <div class="loader-spinner" style="margin:0 auto;width:30px;height:30px;border-width:2px;"></div>
        </td></tr>`;

        const data = await apiGet(`/logs?page=${page}&per_page=15`);

        if (data.logs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted" style="padding:40px;">No activity logs found</td></tr>`;
        } else {
            tbody.innerHTML = data.logs.map(log => {
                const type = getLogActionType(log.action);
                return `
                    <tr>
                        <td style="color: var(--text-muted);">#${log.id}</td>
                        <td>
                            <div class="log-action-icon">
                                <span class="icon-dot ${type}"></span>
                                <span>${escapeHtml(log.action)}</span>
                            </div>
                        </td>
                        <td style="color: var(--text-muted);">${formatDateTime(log.timestamp)}</td>
                    </tr>
                `;
            }).join('');
        }

        // Pagination
        renderPagination(data, 'logsPaginationInfo', 'logsPaginationControls', 'loadLogs');

    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted" style="padding:40px;">Failed to load logs</td></tr>`;
        console.error('Failed to load logs:', error);
    }
}

/* ═══════════════════════════════════════════════════════════════
   PAGINATION RENDERER
   ═══════════════════════════════════════════════════════════════ */

function renderPagination(data, infoId, controlsId, loadFuncName) {
    const info = document.getElementById(infoId);
    const controls = document.getElementById(controlsId);

    if (info) {
        const start = (data.page - 1) * data.per_page + 1;
        const end = Math.min(data.page * data.per_page, data.total);
        info.textContent = data.total > 0
            ? `Showing ${start}–${end} of ${data.total}`
            : 'No results';
    }

    if (controls) {
        let html = '';

        // Previous
        html += `<button class="pagination-btn" ${data.page <= 1 ? 'disabled' : ''} 
                  onclick="${loadFuncName}(${data.page - 1})">‹</button>`;

        // Page numbers
        const maxPages = Math.min(data.total_pages, 5);
        let startPage = Math.max(1, data.page - 2);
        let endPage = Math.min(data.total_pages, startPage + maxPages - 1);
        if (endPage - startPage < maxPages - 1) {
            startPage = Math.max(1, endPage - maxPages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="pagination-btn ${i === data.page ? 'active' : ''}" 
                      onclick="${loadFuncName}(${i})">${i}</button>`;
        }

        // Next
        html += `<button class="pagination-btn" ${data.page >= data.total_pages ? 'disabled' : ''} 
                  onclick="${loadFuncName}(${data.page + 1})">›</button>`;

        controls.innerHTML = html;
    }
}

/* ═══════════════════════════════════════════════════════════════
   ADD USER MODAL
   ═══════════════════════════════════════════════════════════════ */

function openAddUserModal() {
    document.getElementById('addUserModal').classList.add('visible');
    document.getElementById('newUserName').focus();
}

function closeAddUserModal() {
    document.getElementById('addUserModal').classList.remove('visible');
    document.getElementById('addUserForm').reset();
}

// Handle form submission
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('addUserForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('newUserName').value.trim();
            const email = document.getElementById('newUserEmail').value.trim();

            if (!name || !email) return;

            try {
                await apiPost('/users', { name, email });
                showToast(`User "${name}" created successfully!`, 'success');
                closeAddUserModal();
                loadUsers(currentPage);
                loadDashboardStats();
            } catch (error) {
                showToast(error.message || 'Failed to create user', 'error');
            }
        });
    }
});

/* ═══════════════════════════════════════════════════════════════
   CSV EXPORT
   ═══════════════════════════════════════════════════════════════ */

function exportCSV() {
    const search = document.getElementById('searchInput')?.value || '';
    const status = document.getElementById('statusFilter')?.value || '';

    let params = '?';
    if (search) params += `search=${encodeURIComponent(search)}&`;
    if (status) params += `status=${status}&`;

    // Trigger download
    const link = document.createElement('a');
    link.href = `/api/users/export${params}`;
    link.download = 'users_export.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('CSV export started!', 'info');
}

/* ═══════════════════════════════════════════════════════════════
   HTML ESCAPE HELPER
   ═══════════════════════════════════════════════════════════════ */

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/* ═══════════════════════════════════════════════════════════════
   APPLICATIONS TABLE
   ═══════════════════════════════════════════════════════════════ */

async function loadApplications(page = 1) {
    currentAppsPage = page;
    const tbody = document.getElementById('applicationsTableBody');
    const status = document.getElementById('appStatusFilter')?.value || '';

    try {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted" style="padding:40px;">
            <div class="loader-spinner" style="margin:0 auto;width:30px;height:30px;border-width:2px;"></div>
        </td></tr>`;

        const data = await apiGetApplications(page, 15, status);

        if (data.applications.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted" style="padding:40px;">No applications found</td></tr>`;
        } else {
            tbody.innerHTML = data.applications.map(app => `
                <tr>
                    <td>
                        <div class="user-cell">
                            <div class="user-avatar">${getInitials(app.first_name + ' ' + app.last_name)}</div>
                            <div>
                                <div class="user-name">${escapeHtml(app.first_name)} ${escapeHtml(app.last_name)}</div>
                            </div>
                        </div>
                    </td>
                    <td style="color: var(--text-secondary);">${escapeHtml(app.email)}</td>
                    <td>${escapeHtml(app.skills)}</td>
                    <td style="color: var(--text-muted);">${formatDate(app.created_at)}</td>
                    <td><a href="${app.resume_path}" target="_blank" class="download-link">📄 Download</a></td>
                    <td>
                        <span class="status-badge ${app.status}">
                            <span class="badge-dot"></span>
                            ${app.status}
                        </span>
                    </td>
                    <td>
                        <div class="action-btns">
                            ${app.status !== 'approved' ? `
                                <button class="btn-action btn-accept" onclick="acceptApplication(${app.id})" title="Approve">
                                    ✓ Approve
                                </button>
                            ` : ''}
                            ${app.status !== 'rejected' ? `
                                <button class="btn-action btn-reject" onclick="rejectApplication(${app.id})" title="Reject">
                                    ✗ Reject
                                </button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `).join('');
        }

        renderPagination(data, 'appPaginationInfo', 'appPaginationControls', 'loadApplications');

    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted" style="padding:40px;">Failed to load applications</td></tr>`;
        console.error('Failed to load applications:', error);
    }
}

async function acceptApplication(id) {
    try {
        await apiUpdateApplicationStatus(id, 'approved');
        showToast('Application approved!', 'success');
        loadApplications(currentAppsPage);
    } catch (error) {
        showToast('Failed to approve application', 'error');
    }
}

async function rejectApplication(id) {
    try {
        await apiUpdateApplicationStatus(id, 'rejected');
        showToast('Application rejected!', 'success');
        loadApplications(currentAppsPage);
    } catch (error) {
        showToast('Failed to reject application', 'error');
    }
}

/* ═══════════════════════════════════════════════════════════════
   MESSAGES TABLE
   ═══════════════════════════════════════════════════════════════ */

async function loadMessages(page = 1) {
    currentMsgsPage = page;
    const tbody = document.getElementById('messagesTableBody');

    try {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted" style="padding:40px;">
            <div class="loader-spinner" style="margin:0 auto;width:30px;height:30px;border-width:2px;"></div>
        </td></tr>`;

        const data = await apiGetMessages(page, 15);

        if (data.messages.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted" style="padding:40px;">No messages found</td></tr>`;
        } else {
            tbody.innerHTML = data.messages.map(msg => `
                <tr>
                    <td><strong>${escapeHtml(msg.name)}</strong></td>
                    <td style="color: var(--text-secondary);">${escapeHtml(msg.email)}</td>
                    <td style="max-width: 300px; white-space: normal; color: var(--text-secondary);">${escapeHtml(msg.message)}</td>
                    <td style="color: var(--text-muted);">${formatDateTime(msg.created_at)}</td>
                </tr>
            `).join('');
        }

        renderPagination(data, 'msgPaginationInfo', 'msgPaginationControls', 'loadMessages');

    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted" style="padding:40px;">Failed to load messages</td></tr>`;
        console.error('Failed to load messages:', error);
    }
}
