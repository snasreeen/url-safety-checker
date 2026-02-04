// ========== GLOBAL STATE ==========
const APP_STATE = {
    currentUser: null,
    token: null,
    scanHistory: [],
    currentSection: 'home'
};

// ========== UTILITY FUNCTIONS ==========
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function formatTimestamp(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function navigateToSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        APP_STATE.currentSection = sectionName;
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.section === sectionName) {
                link.classList.add('active');
            }
        });
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Close mobile menu
        document.getElementById('navMenu').classList.remove('active');
        
        // Load dashboard data if navigating to dashboard
        if (sectionName === 'dashboard' && APP_STATE.token) {
            loadDashboard();
        }
    }
}

// ========== AUTHENTICATION ==========
function saveAuthData(token, username) {
    APP_STATE.token = token;
    APP_STATE.currentUser = username;
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    updateAuthUI();
}

function clearAuthData() {
    APP_STATE.token = null;
    APP_STATE.currentUser = null;
    APP_STATE.scanHistory = [];
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    updateAuthUI();
}

function updateAuthUI() {
    const loginLink = document.getElementById('loginLink');
    const signupLink = document.getElementById('signupLink');
    const logoutLink = document.getElementById('logoutLink');
    const protectedLinks = document.querySelectorAll('.nav-link.protected');
    
    if (APP_STATE.token) {
        // User is logged in
        loginLink.style.display = 'none';
        signupLink.style.display = 'none';
        logoutLink.style.display = 'block';
        protectedLinks.forEach(link => link.style.display = 'block');
    } else {
        // User is logged out
        loginLink.style.display = 'block';
        signupLink.style.display = 'block';
        logoutLink.style.display = 'none';
        protectedLinks.forEach(link => link.style.display = 'none');
    }
}

function checkAuth() {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    
    if (token && username) {
        APP_STATE.token = token;
        APP_STATE.currentUser = username;
        updateAuthUI();
    }
}

// ========== API CALLS ==========
async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (APP_STATE.token) {
        options.headers['Authorization'] = `Bearer ${APP_STATE.token}`;
    }
    
    if (body) {
        options.body = JSON.stringify(body);
    }
    
    try {
        const response = await fetch(endpoint, options);
        const data = await response.json();
        
        if (!response.ok) {
            if (response.status === 401) {
                clearAuthData();
                navigateToSection('login');
                showToast('Session expired. Please login again.', 'error');
            }
            throw new Error(data.message || 'API request failed');
        }
        
        return data;
    } catch (error) {
        throw error;
    }
}

// ========== SIGNUP ==========
async function handleSignup(event) {
    event.preventDefault();
    
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    
    if (!username || !email || !password) {
        showToast('All fields are required', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }
    
    try {
        await apiCall('/api/signup', 'POST', { username, email, password });
        showToast('Account created successfully! Please login.', 'success');
        
        // Clear form
        document.getElementById('signupForm').reset();
        
        // Navigate to login
        setTimeout(() => {
            navigateToSection('login');
        }, 1500);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========== LOGIN ==========
async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showToast('All fields are required', 'error');
        return;
    }
    
    try {
        const data = await apiCall('/api/login', 'POST', { username, password });
        
        saveAuthData(data.token, data.username);
        showToast(`Welcome back, ${data.username}!`, 'success');
        
        // Clear form
        document.getElementById('loginForm').reset();
        
        // Navigate to scanner
        setTimeout(() => {
            navigateToSection('scanner');
        }, 1000);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========== LOGOUT ==========
function handleLogout() {
    clearAuthData();
    showToast('Logged out successfully', 'success');
    navigateToSection('home');
}

// ========== URL SCANNER ==========
async function handleScan() {
    const urlInput = document.getElementById('urlInput');
    const url = urlInput.value.trim();
    
    if (!url) {
        showToast('Please enter a URL', 'error');
        return;
    }
    
    if (!APP_STATE.token) {
        showToast('Please login to scan URLs', 'warning');
        navigateToSection('login');
        return;
    }
    
    // Show loader
    document.getElementById('loader').style.display = 'block';
    document.getElementById('resultContainer').style.display = 'none';
    
    try {
        const result = await apiCall('/api/scan', 'POST', { url });
        
        // Hide loader
        document.getElementById('loader').style.display = 'none';
        
        // Display result
        displayScanResult(result);
        
        showToast('URL analyzed successfully', 'success');
    } catch (error) {
        document.getElementById('loader').style.display = 'none';
        showToast(error.message, 'error');
    }
}

function displayScanResult(result) {
    const resultContainer = document.getElementById('resultContainer');
    const statusBadge = document.getElementById('statusBadge');
    const riskScore = document.getElementById('riskScore');
    const analyzedUrl = document.getElementById('analyzedUrl');
    const recommendation = document.getElementById('recommendation');
    const issuesList = document.getElementById('issuesList');
    const warningsList = document.getElementById('warningsList');
    const timestamp = document.getElementById('timestamp');
    
    // Set status badge
    statusBadge.textContent = result.status_text;
    statusBadge.className = `status-badge ${result.status}`;
    
    // Set risk score
    riskScore.textContent = result.risk_score;
    
    // Set URL
    analyzedUrl.textContent = result.url;
    
    // Set recommendation
    recommendation.textContent = result.recommendation;
    
    // Set issues
    issuesList.innerHTML = '';
    if (result.issues.length > 0) {
        result.issues.forEach(issue => {
            const li = document.createElement('li');
            li.textContent = issue;
            issuesList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = 'No security issues detected';
        issuesList.appendChild(li);
    }
    
    // Set warnings (positive checks)
    warningsList.innerHTML = '';
    result.warnings.forEach(warning => {
        const li = document.createElement('li');
        li.textContent = warning;
        warningsList.appendChild(li);
    });
    
    // Set timestamp
    timestamp.textContent = `Scanned on ${formatTimestamp(result.timestamp)}`;
    
    // Show result
    resultContainer.style.display = 'block';
    
    // Scroll to result
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ========== DASHBOARD ==========
async function loadDashboard() {
    if (!APP_STATE.token) {
        navigateToSection('login');
        return;
    }
    
    try {
        const data = await apiCall('/api/history', 'GET');
        APP_STATE.scanHistory = data.history;
        
        // Update dashboard welcome
        document.getElementById('dashboardWelcome').textContent = 
            `Welcome back, ${APP_STATE.currentUser}!`;
        
        // Calculate stats
        const stats = {
            safe: 0,
            suspicious: 0,
            unsafe: 0,
            total: data.history.length
        };
        
        data.history.forEach(item => {
            stats[item.status]++;
        });
        
        // Update stat cards
        document.getElementById('safeCount').textContent = stats.safe;
        document.getElementById('suspiciousCount').textContent = stats.suspicious;
        document.getElementById('unsafeCount').textContent = stats.unsafe;
        document.getElementById('totalCount').textContent = stats.total;
        
        // Display history
        displayHistory(data.history);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function displayHistory(history) {
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <p>No scan history yet. Start by scanning a URL!</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = '';
    
    history.forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        historyItem.innerHTML = `
            <div class="history-info">
                <div class="history-url">${item.url}</div>
                <div class="history-meta">
                    <span class="status-badge ${item.status}">${item.status_text}</span>
                    <span>Risk: ${item.risk_score}/100</span>
                    <span>${formatTimestamp(item.timestamp)}</span>
                </div>
            </div>
            <div class="history-actions">
                <button class="delete-btn" onclick="deleteHistoryItem(${index})">Delete</button>
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

async function deleteHistoryItem(index) {
    if (!confirm('Delete this scan from history?')) {
        return;
    }
    
    try {
        await apiCall(`/api/history/${index}`, 'DELETE');
        showToast('History item deleted', 'success');
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function clearAllHistory() {
    if (!confirm('Are you sure you want to clear all scan history? This cannot be undone.')) {
        return;
    }
    
    try {
        await apiCall('/api/history', 'DELETE');
        showToast('History cleared successfully', 'success');
        loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========== EVENT LISTENERS ==========
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication on load
    checkAuth();
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            if (section) {
                navigateToSection(section);
            }
        });
    });
    
    // Mobile menu toggle
    document.getElementById('navToggle').addEventListener('click', function() {
        document.getElementById('navMenu').classList.toggle('active');
    });
    
    // Logo click - go to home
    document.querySelector('.nav-logo').addEventListener('click', function() {
        navigateToSection('home');
    });
    
    // Signup form
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Logout link
    document.getElementById('logoutLink').addEventListener('click', function(e) {
        e.preventDefault();
        handleLogout();
    });
    
    // Scan button
    document.getElementById('scanButton').addEventListener('click', handleScan);
    
    // URL input - Enter key
    document.getElementById('urlInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleScan();
        }
    });
    
    // Clear history button
    document.getElementById('clearHistoryBtn').addEventListener('click', clearAllHistory);
    
    // Handle browser back/forward
    window.addEventListener('popstate', function(e) {
        const hash = window.location.hash.substring(1) || 'home';
        navigateToSection(hash);
    });
    
    // Set initial section based on hash
    const initialHash = window.location.hash.substring(1) || 'home';
    navigateToSection(initialHash);
});

// Make navigateToSection available globally
window.navigateToSection = navigateToSection;
window.deleteHistoryItem = deleteHistoryItem;
