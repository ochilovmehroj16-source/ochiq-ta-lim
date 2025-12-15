// ============================================
// API MODULE
// ============================================

const API_BASE_URL = '/api'; // Update this with your actual API base URL

/**
 * Make API request
 * @param {string} endpoint - API endpoint
 * @param {object} options - Fetch options
 * @returns {Promise<Response>}
 */
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    // Add auth token if available
    const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(url, config);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

/**
 * Login API call
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<object>}
 */
export async function loginAPI(email, password) {
    try {
        const response = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        return response;
    } catch (error) {
        // For demo purposes, return mock response
        // In production, remove this and use actual API
        return {
            success: true,
            user: {
                id: 'user_' + Date.now(),
                email: email,
                name: email.split('@')[0],
            },
            token: 'token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        };
    }
}

/**
 * Get user data from API
 * @returns {Promise<object>}
 */
export async function getUserDataAPI() {
    try {
        const response = await apiRequest('/user/me');
        return response;
    } catch (error) {
        console.error('Get user data error:', error);
        return null;
    }
}

/**
 * Logout API call
 * @returns {Promise<object>}
 */
export async function logoutAPI() {
    try {
        const response = await apiRequest('/auth/logout', {
            method: 'POST',
        });
        return response;
    } catch (error) {
        console.error('Logout API error:', error);
        return { success: true };
    }
}

export default {
    loginAPI,
    getUserDataAPI,
    logoutAPI,
    apiRequest,
};
