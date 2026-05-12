/**
 * Utility Functions
 * Toast notifications, loaders, formatters, and helpers.
 */

/* ═══════════════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
   ═══════════════════════════════════════════════════════════════ */

/**
 * Show a toast notification.
 * @param {string} message - Toast message
 * @param {'success'|'error'|'info'|'warning'} type - Toast type
 * @param {number} duration - Auto-dismiss in ms (default 4000)
 */
function showToast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️',
    };

    toast.innerHTML = `
        <span>${icons[type] || 'ℹ️'}</span>
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    // Auto-dismiss
    setTimeout(() => {
        toast.style.animation = 'toastSlideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/* ═══════════════════════════════════════════════════════════════
   PAGE LOADER
   ═══════════════════════════════════════════════════════════════ */

function showLoader() {
    const loader = document.getElementById('pageLoader');
    if (loader) loader.classList.remove('hidden');
}

function hideLoader() {
    const loader = document.getElementById('pageLoader');
    if (loader) loader.classList.add('hidden');
}

/* ═══════════════════════════════════════════════════════════════
   DATE FORMATTING
   ═══════════════════════════════════════════════════════════════ */

/**
 * Format an ISO date string to a readable format.
 * @param {string} dateStr - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

/**
 * Format a date with time.
 */
function formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/* ═══════════════════════════════════════════════════════════════
   ANIMATED COUNTER
   ═══════════════════════════════════════════════════════════════ */

/**
 * Animate a number from 0 to target value.
 * @param {HTMLElement} element - Target element
 * @param {number} target - Final number
 * @param {number} duration - Animation duration in ms
 */
function animateCounter(element, target, duration = 800) {
    if (!element) return;
    const start = parseInt(element.textContent) || 0;
    const increment = (target - start) / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (
            (increment > 0 && current >= target) ||
            (increment < 0 && current <= target) ||
            increment === 0
        ) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.round(current);
        }
    }, 16);
}

/* ═══════════════════════════════════════════════════════════════
   USER INITIALS
   ═══════════════════════════════════════════════════════════════ */

/**
 * Get initials from a name.
 * @param {string} name - Full name
 * @returns {string} Initials (max 2 chars)
 */
function getInitials(name) {
    if (!name) return '?';
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
}

/* ═══════════════════════════════════════════════════════════════
   DEBOUNCE
   ═══════════════════════════════════════════════════════════════ */

/**
 * Create a debounced function.
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
function createDebounce(func, wait = 300) {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

/* ═══════════════════════════════════════════════════════════════
   LOG ACTION CLASSIFIER
   ═══════════════════════════════════════════════════════════════ */

/**
 * Determine the log action type for styling.
 * @param {string} action - Log action text
 * @returns {string} Type: login, logout, accept, reject, create, system
 */
function getLogActionType(action) {
    const lower = action.toLowerCase();
    if (lower.includes('logged in') || lower.includes('login')) return 'login';
    if (lower.includes('logged out') || lower.includes('logout')) return 'logout';
    if (lower.includes('accepted') || lower.includes('accept')) return 'accept';
    if (lower.includes('rejected') || lower.includes('reject')) return 'reject';
    if (lower.includes('created') || lower.includes('create')) return 'create';
    return 'system';
}
