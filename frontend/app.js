const API_URL = 'http://localhost:5000/api';

// App State
const state = {
    user: JSON.parse(localStorage.getItem('user')),
    token: localStorage.getItem('token'),
    view: localStorage.getItem('token') ? 'dashboard' : 'login',
    complaints: []
};

// DOM Elements
const appContent = document.getElementById('app-content');
const mainNav = document.getElementById('main-nav');

// Router / View Controller
const renderView = async () => {
    // Update active state in nav
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.link === state.view) {
            link.classList.add('active');
        }
    });

    if (state.token && state.complaints.length === 0 && (state.view === 'dashboard' || state.view === 'complaints')) {
        await fetchComplaints();
    }

    switch (state.view) {
        case 'login':
            renderLogin();
            mainNav.classList.add('hidden');
            break;
        case 'register':
            renderRegister();
            mainNav.classList.add('hidden');
            break;
        case 'dashboard':
            renderDashboard();
            mainNav.classList.remove('hidden');
            break;
        case 'complaints':
            renderComplaintsView();
            mainNav.classList.remove('hidden');
            break;
    }
};

const fetchComplaints = async () => {
    try {
        const res = await fetch(`${API_URL}/complaints`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        if (res.ok) {
            state.complaints = await res.json();
        } else if (res.status === 401) {
            handleLogout();
        }
    } catch (err) {
        console.error('Error fetching complaints:', err);
    }
};

const renderComplaintsView = () => {
    appContent.innerHTML = `
        <div class="dashboard-container">
            <div class="section-header">
                <div>
                    <h1>My Complaints</h1>
                    <p style="color: var(--text-muted);">View and track the status of all your submitted complaints</p>
                </div>
                <button id="new-complaint-btn-view" class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem;">New Complaint</button>
            </div>

            <div class="complaints-list" style="margin-top: 2rem;">
                ${state.complaints.length > 0 ? state.complaints.map(complaint => `
                    <div class="complaint-item glass" style="margin-bottom: 1rem;">
                        <div class="complaint-info">
                            <h3>${complaint.title}</h3>
                            <p>Submitted on ${complaint.date || complaint.createdAt?.split('T')[0]}</p>
                            <p style="margin-top: 0.5rem; font-size: 0.85rem; opacity: 0.8;">ID: #CF-${complaint._id.slice(-4).toUpperCase()}</p>
                        </div>
                        <div style="text-align: right;">
                            <span class="status-badge status-${complaint.status}">${complaint.status}</span>
                            <div style="margin-top: 1rem;">
                                <button class="btn-secondary-sm">View Details</button>
                            </div>
                        </div>
                    </div>
                `).join('') : `
                    <div class="glass" style="padding: 4rem 2rem; text-align: center; border-radius: 1.5rem;">
                        <div style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;">📝</div>
                        <h3>No complaints yet</h3>
                        <p style="color: var(--text-muted); margin-bottom: 1.5rem;">You haven't submitted any complaints. Start by creating a new one.</p>
                        <button id="new-complaint-btn-empty" class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem;">New Complaint</button>
                    </div>
                `}
            </div>
        </div>
    `;

    const addClick = (id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', openComplaintModal);
    };
    addClick('new-complaint-btn-view');
    addClick('new-complaint-btn-empty');
};

// Templates
const renderLogin = () => {
    appContent.innerHTML = `
        <div class="auth-container">
            <div class="auth-card glass">
                <div class="auth-header">
                    <div class="logo">Feedback<span>Flow</span></div>
                    <h1>Welcome Back</h1>
                    <p>Enter your credentials to access your account</p>
                </div>
                <form id="login-form">
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="login-email" class="input-field" placeholder="name@example.com" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="login-password" class="input-field" placeholder="••••••••" required>
                    </div>
                    <button type="submit" class="btn-primary">Sign In</button>
                </form>
                <div class="auth-footer">
                    Don't have an account? <a href="#" id="go-to-register">Register here</a>
                </div>
            </div>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('go-to-register').addEventListener('click', (e) => {
        e.preventDefault();
        state.view = 'register';
        renderView();
    });
};

const renderRegister = () => {
    appContent.innerHTML = `
        <div class="auth-container">
            <div class="auth-card glass">
                <div class="auth-header">
                    <div class="logo">Feedback<span>Flow</span></div>
                    <h1>Create Account</h1>
                    <p>Join us to start sharing your feedback</p>
                </div>
                <form id="register-form">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="reg-name" class="input-field" placeholder="John Doe" required>
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="reg-email" class="input-field" placeholder="name@example.com" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="reg-password" class="input-field" placeholder="••••••••" required>
                    </div>
                    <button type="submit" class="btn-primary">Create Account</button>
                </form>
                <div class="auth-footer">
                    Already have an account? <a href="#" id="go-to-login">Sign In here</a>
                </div>
            </div>
        </div>
    `;

    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('go-to-login').addEventListener('click', (e) => {
        e.preventDefault();
        state.view = 'login';
        renderView();
    });
};

const renderDashboard = () => {
    const pendingCount = state.complaints.filter(c => c.status === 'pending').length;
    const resolvedCount = state.complaints.filter(c => c.status === 'resolved').length;

    appContent.innerHTML = `
        <div class="dashboard-container">
            <div class="stats-grid">
                <div class="stat-card glass">
                    <div class="stat-value">${state.complaints.length}</div>
                    <div class="stat-label">Total Complaints</div>
                </div>
                <div class="stat-card glass">
                    <div class="stat-value">${pendingCount}</div>
                    <div class="stat-label">Pending</div>
                </div>
                <div class="stat-card glass">
                    <div class="stat-value">${resolvedCount}</div>
                    <div class="stat-label">Resolved</div>
                </div>
            </div>

            <div class="section-header">
                <h2>Recent Complaints</h2>
                <button id="new-complaint-btn" class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem;">New Complaint</button>
            </div>

            <div class="complaints-list">
                ${state.complaints.length > 0 ? state.complaints.slice(0, 3).map(complaint => `
                    <div class="complaint-item glass">
                        <div class="complaint-info">
                            <h3>${complaint.title}</h3>
                            <p>Submitted on ${complaint.date}</p>
                        </div>
                        <span class="status-badge status-${complaint.status}">${complaint.status}</span>
                    </div>
                `).join('') : '<div class="glass" style="padding: 2rem; text-align: center; border-radius: 1rem; color: var(--text-muted);">No complaints found. Click "New Complaint" to get started.</div>'}
            </div>
        </div>
    `;

    document.getElementById('new-complaint-btn').addEventListener('click', openComplaintModal);
};

// Modal Logic
const modalContainer = document.getElementById('modal-container');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal');

const openComplaintModal = () => {
    modalBody.innerHTML = `
        <form id="complaint-form">
            <div class="form-group">
                <label>Complaint Title</label>
                <input type="text" id="complaint-title" class="input-field" placeholder="e.g. Login issues" required>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea id="complaint-desc" class="input-field" placeholder="Describe your issue in detail..." required></textarea>
            </div>
            <div style="display: flex; gap: 1rem;">
                <button type="button" class="btn-secondary" style="flex: 1;" id="cancel-complaint">Cancel</button>
                <button type="submit" class="btn-primary" style="flex: 2;">Submit Complaint</button>
            </div>
        </form>
    `;

    modalContainer.classList.add('active');

    document.getElementById('complaint-form').addEventListener('submit', handleComplaintSubmit);
    document.getElementById('cancel-complaint').addEventListener('click', closeComplaintModal);
};

const closeComplaintModal = () => {
    modalContainer.classList.remove('active');
};

const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    const title = document.getElementById('complaint-title').value;
    const description = document.getElementById('complaint-desc').value;

    try {
        const res = await fetch(`${API_URL}/complaints`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ title, description })
        });

        if (res.ok) {
            const newComplaint = await res.json();
            state.complaints.unshift(newComplaint);
            closeComplaintModal();
            state.view === 'complaints' ? renderComplaintsView() : renderDashboard();
            showNotification('Complaint submitted successfully!', 'success');
        }
    } catch (err) {
        showNotification('Failed to submit complaint', 'error');
    }
};

const showNotification = (message, type = 'success') => {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    notification.className = `glass status-${type}`;
    notification.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        padding: 1rem 2rem;
        border-radius: 0.75rem;
        box-shadow: var(--shadow-xl);
        animation: slideUp 0.3s ease-out;
        z-index: 1000;
        background: ${type === 'success' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)'};
        color: white;
    `;
    notification.textContent = message;
    container.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(10px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
};

// Handlers
const handleLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            state.user = data.user;
            state.token = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            state.view = 'dashboard';
            await fetchComplaints();
            renderView();
        } else {
            showNotification(data.message, 'error');
        }
    } catch (err) {
        showNotification('Login failed', 'error');
    }
};

const handleRegister = async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (res.ok) {
            state.user = data.user;
            state.token = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            state.view = 'dashboard';
            state.complaints = [];
            renderView();
        } else {
            showNotification(data.message, 'error');
        }
    } catch (err) {
        showNotification('Registration failed', 'error');
    }
};

const handleLogout = () => {
    state.user = null;
    state.token = null;
    state.complaints = [];
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    state.view = 'login';
    renderView();
};

document.getElementById('logout-btn').addEventListener('click', handleLogout);

// Nav Link Listeners
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = e.target.dataset.link;
        if (view) {
            state.view = view;
            renderView();
        }
    });
});

closeModalBtn.addEventListener('click', closeComplaintModal);

// Initialize
renderView();
