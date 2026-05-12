/**
 * Auth Module
 * Handles login form submission and authentication flow.
 */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const btnLogin = document.getElementById('btnLogin');
    const loginError = document.getElementById('loginError');
    const loginErrorText = document.getElementById('loginErrorText');

    // Check if already authenticated
    checkAuth();

    // Login form handler
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;

            // Validate inputs
            if (!username || !password) {
                showLoginError('Please enter both username and password.');
                return;
            }

            // Show loading state
            btnLogin.classList.add('loading');
            btnLogin.disabled = true;
            hideLoginError();

            try {
                await apiPost('/login', { username, password });
                
                // Success - redirect to dashboard
                window.location.href = '/frontend/dashboard.html';
            } catch (error) {
                showLoginError(error.message || 'Invalid username or password.');
            } finally {
                btnLogin.classList.remove('loading');
                btnLogin.disabled = false;
            }
        });
    }

    /**
     * Check if user is already authenticated and redirect to dashboard.
     */
    async function checkAuth() {
        try {
            await apiGet('/me');
            // Already authenticated, redirect to dashboard
            window.location.href = '/frontend/dashboard.html';
        } catch {
            // Not authenticated, stay on login page
        }
    }

    /**
     * Show error message on login form.
     */
    function showLoginError(message) {
        loginErrorText.textContent = message;
        loginError.classList.add('visible');
    }

    /**
     * Hide error message.
     */
    function hideLoginError() {
        loginError.classList.remove('visible');
    }
});
