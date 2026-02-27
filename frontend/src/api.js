import axios from 'axios';

function getCsrfToken() {
    const match = document.cookie.match(new RegExp('(^| )CSRF-TOKEN=([^;]+)'));
    if (match) return decodeURIComponent(match[2]);
    return null;
}

const configObj = {
    baseURL: 'http://localhost:3000/api/v1',
    withCredentials: true,
    xsrfCookieName: 'CSRF-TOKEN',
    xsrfHeaderName: 'X-CSRF-Token',
};

const api = axios.create(configObj);

// Separate non-namespaced instance for auth routes
export const authApi = axios.create({
    ...configObj,
    baseURL: 'http://localhost:3000/users',
});

// We can export a basic axios instance to hit the root /csrf endpoint
export const baseApi = axios.create({
    ...configObj,
    baseURL: 'http://localhost:3000',
});

const csrfInterceptor = (config) => {
    const token = getCsrfToken();
    if (token) {
        config.headers['X-CSRF-Token'] = token;
    }
    return config;
};

api.interceptors.request.use(csrfInterceptor);
authApi.interceptors.request.use(csrfInterceptor);
baseApi.interceptors.request.use(csrfInterceptor);

export default api;
