/**
 * API Helper Module
 * Centralized fetch wrapper with credentials and error handling.
 */

// Automatically point to localhost:8000/api if opened via file:// or VS Code Live Server (port != 8000)
const IS_LOCAL_DEV = window.location.protocol === 'file:' || 
    (window.location.protocol === 'http:' && window.location.port !== '8000' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));

const API_BASE = IS_LOCAL_DEV ? 'http://localhost:8000/api' : '/api';

/**
 * Generic API request wrapper.
 * @param {string} url - API endpoint (relative to /api)
 * @param {object} options - Fetch options
 * @returns {Promise<object>} Parsed JSON response
 */
async function apiRequest(url, options = {}) {
    const config = {
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    try {
        const response = await fetch(`${API_BASE}${url}`, config);

        // Handle 401 — redirect to login
        if (response.status === 401) {
            // Only redirect if not already on login page
            if (!window.location.pathname.includes('login')) {
                window.location.href = window.location.protocol === 'file:' ? 'login.html' : '/frontend/login.html';
            }
            throw new Error('Not authenticated');
        }

        // Handle non-OK responses
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Request failed (${response.status})`);
        }

        // Handle no-content responses
        if (response.status === 204) return null;

        return await response.json();
    } catch (error) {
        if (error.message === 'Not authenticated') throw error;
        console.error(`API Error [${url}]:`, error);
        throw error;
    }
}

/**
 * GET request
 */
async function apiGet(url) {
    return apiRequest(url, { method: 'GET' });
}

/**
 * POST request
 */
async function apiPost(url, body) {
    return apiRequest(url, {
        method: 'POST',
        body: JSON.stringify(body),
    });
}

/**
 * PATCH request
 */
async function apiPatch(url, body = null) {
    const options = { method: 'PATCH' };
    if (body) options.body = JSON.stringify(body);
    return apiRequest(url, options);
}

/**
 * ─── Applications & Messages Endpoints ────────────────────────
 */

async function apiGetApplications(page = 1, perPage = 20, status = '') {
    let url = `/applications/?page=${page}&per_page=${perPage}`;
    if (status) url += `&status_filter=${status}`;
    return apiGet(url);
}

async function apiUpdateApplicationStatus(id, newStatus) {
    return apiPatch(`/applications/${id}/status`, { status: newStatus });
}

async function apiGetMessages(page = 1, perPage = 20) {
    return apiGet(`/contact/?page=${page}&per_page=${perPage}`);
}
