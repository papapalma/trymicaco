

import axios from 'axios';
import { User, Project, Report, ProjectProof, SiteContent, Settings, Announcement } from '../types';

// Backend URL - prefer environment variable exposed by Vite, fallback to localhost
// Read Vite env via `import.meta.env` (cast to any for TS); avoid using non-existent runtime `importMeta` variable.
const API_BASE_URL = ((import.meta as any)?.env?.VITE_API_BASE_URL) || 'http://127.0.0.1:3000/api';

// Always use backend; mock mode removed

// Debug logging
console.log('[apiService] Environment debug:', {
    VITE_API_BASE_URL: ((import.meta as any)?.env?.VITE_API_BASE_URL),
    API_BASE_URL,
    'import.meta.env': (import.meta as any)?.env
});

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mocks removed

export const api = {
    // --- Auth ---
    login: async (email: string, password: string): Promise<User | null> => {
        const response = await axios.post(`${API_BASE_URL}/login`, { email, password });
        return response.data;
    },

    register: async (userData: any): Promise<any> => {
        console.log('[api] register -> calling backend', { API_BASE_URL, userData });
        try {
            const response = await axios.post(`${API_BASE_URL}/register`, userData);
            console.log('[api] register <- response', { status: response.status, data: response.data });
            return response.data;
        } catch (err) {
            console.error('[api] register error', err);
            throw err;
        }
    },

    // --- Content (CMS) ---
    getContent: async (): Promise<SiteContent> => {
        try {
            const response = await axios.get(`${API_BASE_URL}/content`);
            return response.data;
        } catch (error) {
            console.error('Error fetching content:', error);
            return {
                heroTitle: 'Welcome to MICACO',
                heroSubtitle: 'Empowering communities through cooperative excellence.',
                aboutMission: 'To empower coconut farmers through cooperative principles, sustainable practices, and innovative agricultural solutions.',
                aboutVision: 'To be the leading agricultural cooperative in the Philippines, recognized for excellence in coconut farming and member welfare.',
                aboutHistory: 'Founded in 2015 as the Mindoro Island Coconut Agriculture Cooperative (MICO).',
                contactAddress: 'Mindoro Island, Philippines',
                contactPhone: '+63 123 456 7890',
                contactEmail: 'info@micaco.ph'
            } as SiteContent;
        }
    },

    updateContent: async (content: SiteContent): Promise<SiteContent> => {
        const response = await axios.put(`${API_BASE_URL}/content`, content);
        return response.data;
    },

    // --- Users ---
    getUsers: async (): Promise<User[]> => {
        const response = await axios.get(`${API_BASE_URL}/users`);
        return response.data;
    },

    getUser: async (userId: string): Promise<User> => {
        const response = await axios.get(`${API_BASE_URL}/users/${userId}`);
        return response.data;
    },

    updateUserStatus: async (userId: string, status: string): Promise<void> => {
        await axios.put(`${API_BASE_URL}/users/${userId}/status`, { status });
    },

    updateUser: async (userId: string, data: Partial<User>): Promise<void> => {
           await axios.put(`${API_BASE_URL}/users/${userId}`, data);
    },

    deleteUser: async (userId: string): Promise<void> => {
        await axios.delete(`${API_BASE_URL}/users/${userId}`);
    },

    uploadProfilePic: async (userId: string, formData: FormData): Promise<{url: string}> => {
        const response = await axios.post(`${API_BASE_URL}/users/${userId}/upload-profile`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // --- Projects ---
    getProjects: async (): Promise<Project[]> => {
        const response = await axios.get(`${API_BASE_URL}/projects`);
        return response.data;
    },

    updateProject: async (projectId: string, data: Partial<Project> & { budget?: number; completionRate?: number }): Promise<Project> => {
        const response = await axios.put(`${API_BASE_URL}/projects/${projectId}`, data);
        return response.data;
    },

    createProject: async (formData: FormData): Promise<Project> => {
        const response = await axios.post(`${API_BASE_URL}/projects`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    deleteProject: async (projectId: string): Promise<void> => {
        await axios.delete(`${API_BASE_URL}/projects/${projectId}`);
    },

    uploadProof: async (projectId: string, formData: FormData): Promise<ProjectProof> => {
        const response = await axios.post(`${API_BASE_URL}/projects/${projectId}/proof`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // --- Reports ---
    getReports: async (): Promise<Report[]> => {
        const response = await axios.get(`${API_BASE_URL}/reports`);
        return response.data;
    },

    getProjectReports: async (projectId: string): Promise<Report[]> => {
        const response = await axios.get(`${API_BASE_URL}/projects/${projectId}/reports`);
        return response.data;
    },

    createReport: async (projectId: string, formData: FormData): Promise<Report> => {
        const response = await axios.post(`${API_BASE_URL}/projects/${projectId}/reports`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    updateReport: async (reportId: string, formData: FormData): Promise<Report> => {
        const response = await axios.put(`${API_BASE_URL}/reports/${reportId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    deleteReport: async (reportId: string): Promise<void> => {
        await axios.delete(`${API_BASE_URL}/reports/${reportId}`);
    },

    logout: async (user?: Pick<User, 'id' | 'email' | 'name'>): Promise<{ ok: boolean }> => {
        const payload = user ? { userId: user.id, email: user.email, name: user.name } : {};
        const response = await axios.post(`${API_BASE_URL}/logout`, payload);
        return response.data;
    },

    // --- Logs ---
    getLogs: async (page = 1, limit = 10): Promise<{ items: any[]; total: number; page: number; totalPages: number; }> => {
        const response = await axios.get(`${API_BASE_URL}/logs`, { params: { page, limit } });
        return response.data;
    },

    // --- FAQs ---
    getFaqs: async (): Promise<Array<{ id: number; question: string; answer: string; keywords: string[] }>> => {
        const response = await axios.get(`${API_BASE_URL}/faqs`);
        return response.data;
    },
    createFaq: async (payload: { question: string; answer: string; keywords: string[] }): Promise<any> => {
        const response = await axios.post(`${API_BASE_URL}/faqs`, payload);
        return response.data;
    },
    updateFaq: async (id: number, payload: Partial<{ question: string; answer: string; keywords: string[] }>): Promise<any> => {
        const response = await axios.put(`${API_BASE_URL}/faqs/${id}`, payload);
        return response.data;
    },
    deleteFaq: async (id: number): Promise<void> => {
        await axios.delete(`${API_BASE_URL}/faqs/${id}`);
    },

    // --- Settings ---
    getSettings: async (): Promise<Settings> => {
        const response = await axios.get(`${API_BASE_URL}/settings`);
        return response.data;
    },

    updateSettings: async (settings: Partial<Settings>): Promise<Settings> => {
        const response = await axios.put(`${API_BASE_URL}/settings`, settings);
        return response.data;
    },

    uploadLogo: async (formData: FormData): Promise<{ url: string; settings: Settings }> => {
        const response = await axios.post(`${API_BASE_URL}/settings/upload-logo`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // --- Announcements ---
    getAnnouncements: async (): Promise<Announcement[]> => {
        const response = await axios.get(`${API_BASE_URL}/announcements`);
        return response.data;
    },

    createAnnouncement: async (formData: FormData): Promise<Announcement> => {
        const response = await axios.post(`${API_BASE_URL}/announcements`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    updateAnnouncement: async (id: string, formData: FormData): Promise<Announcement> => {
        const response = await axios.put(`${API_BASE_URL}/announcements/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    deleteAnnouncement: async (id: string): Promise<void> => {
        await axios.delete(`${API_BASE_URL}/announcements/${id}`);
    }
};