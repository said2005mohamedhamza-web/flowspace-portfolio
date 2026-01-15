import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to add the auth token to headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add a response interceptor to handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            // Optional: Redirect to login page if not already there
            if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/auth')) {
                window.location.href = '/auth/login';
            }
        }
        return Promise.reject(error);
    }
);

export const getDashboardStats = async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
};

export const getProjects = async () => {
    const response = await api.get('/projects');
    return response.data;
};

export const createProject = async (data: any) => {
    const response = await api.post('/projects', data);
    return response.data;
};

export const getTasks = async (params?: any) => {
    const response = await api.get('/tasks', { params });
    return response.data;
};

export const createTask = async (data: any) => {
    const response = await api.post('/tasks', data);
    return response.data;
};

export const getWorkspaces = async () => {
    const response = await api.get('/workspaces');
    return response.data;
};

export const seedDemoData = async () => {
    const response = await api.post('/debug/seed');
    return response.data;
};

export default api;
