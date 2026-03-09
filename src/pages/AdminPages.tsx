import React, { useState, useEffect } from 'react';
import { User, Project, ProjectProof, ProjectMilestone, SiteContent, Report, Settings as SettingsType, Announcement } from '../types';
import { LayoutDashboard, Users, FileText, Settings, LogOut, CheckCircle, Clock, PieChart, Activity, Search, AlertTriangle, Filter, Bell, ChevronDown, MoreVertical, Download, RefreshCw, Shield, Menu, TrendingUp, Calendar, X, FileSpreadsheet, File as FileIcon, Trash2, Edit2, AlertOctagon, Ban, Save, Image as ImageIcon, Plus, PenTool, Upload, ChevronLeft, ChevronRight, Megaphone, Sprout, User as UserIcon, Palette } from 'lucide-react';
import { api } from '../services/apiService';
import { toFileUrl } from '../utils/url';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';

interface AdminProps {
    user: User;
    onLogout: () => void;
}

const mockAnalytics = [
    { name: 'Jan', growth: 4000, active: 2400 },
    { name: 'Feb', growth: 3000, active: 1398 },
    { name: 'Mar', growth: 2000, active: 9800 },
    { name: 'Apr', growth: 2780, active: 3908 },
    { name: 'May', growth: 1890, active: 4800 },
    { name: 'Jun', growth: 2390, active: 3800 },
    { name: 'Jul', growth: 3490, active: 4300 },
];

// Logs are fetched from the backend via /api/logs

// Reusable Modal Component
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    maxWidth?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300" 
                onClick={onClose}
            ></div>
            <div className={`bg-white rounded-3xl shadow-2xl w-full ${maxWidth} relative z-10 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] overflow-hidden`}>
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-bold text-lg text-gray-800 tracking-tight">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X size={20}/>
                    </button>
                </div>
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const AdminDashboard: React.FC<AdminProps> = ({ user, onLogout }) => {
    const [view, setView] = useState('reports');
    const [users, setUsers] = useState<User[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true); // Default open on desktop
    const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
    const [reports, setReports] = useState<Report[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [siteSettings, setSiteSettings] = useState<SettingsType | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [announcementImageFile, setAnnouncementImageFile] = useState<File | null>(null);
    const [announcementVideoFile, setAnnouncementVideoFile] = useState<File | null>(null);
    const [announcementAttachmentFile, setAnnouncementAttachmentFile] = useState<File | null>(null);

    // Logs State & Pagination
    const [logsPage, setLogsPage] = useState(1);
    const logsPerPage = 10;
    const [logs, setLogs] = useState<any[]>([]);
    const [logsTotal, setLogsTotal] = useState(0);

    // Modal State
    const [modalType, setModalType] = useState<string | null>(null);
    const [modalData, setModalData] = useState<any>(null);
    const [actionLoading, setActionLoading] = useState(false);
    
    // UI State for Modals
    const [exportFormat, setExportFormat] = useState<'excel' | 'csv'>('excel');
    const [newProof, setNewProof] = useState<{url: string, desc: string}>({url: '', desc: ''});
    const [newProofFile, setNewProofFile] = useState<File | null>(null);
    const [newProjectFile, setNewProjectFile] = useState<File | null>(null);
    const [reportImageFile, setReportImageFile] = useState<File | null>(null);
    const [reportAdditionalImages, setReportAdditionalImages] = useState<File[]>([]);
    const [reportVideos, setReportVideos] = useState<File[]>([]);
    const [reportMilestones, setReportMilestones] = useState<ProjectMilestone[]>([]);
    const [successModal, setSuccessModal] = useState<{ open: boolean, title: string, message: string }>({ open: false, title: '', message: '' });

    // Filtering State
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');

    const categories = ['All', 'Agriculture', 'Infrastructure', 'Education', 'Technology'];
    const statuses = ['All', 'Active', 'Completed'];

    const formatMoney = (amount: number) => {
        const n = Number(amount || 0);
        return `₱${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    useEffect(() => {
        // Init Sidebar based on width
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setSidebarOpen(false);
            } else {
                setSidebarOpen(true);
            }
        };
        handleResize(); // initial check
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [usersData, projectsData, contentData, settingsData] = await Promise.all([
                    api.getUsers(),
                    api.getProjects(),
                    api.getContent(),
                    api.getSettings()
                ]);
                setUsers(usersData || []);
                setProjects(projectsData || []);
                setSiteContent(contentData);
                setSiteSettings(settingsData);
                const [reportsData, announcementsData] = await Promise.all([
                    api.getReports(),
                    api.getAnnouncements()
                ]);
                setReports(reportsData || []);
                setAnnouncements(announcementsData || []);
            } catch (error) {
                console.error("Failed to fetch admin data", error);
                setUsers([]);
                setProjects([]);
                setReports([]);
                setAnnouncements([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const pendingUsers = users.filter(u => u.status === 'Pending');

    // Filter Logic
    const filteredProjects = projects.filter(project => {
        const matchCategory = categoryFilter === 'All' || project.category === categoryFilter;
        const matchStatus = statusFilter === 'All' || project.status === statusFilter;
        return matchCategory && matchStatus;
    });

    // Fetch logs when viewing 'logs' or when page changes
    useEffect(() => {
        const fetchLogs = async () => {
            if (view !== 'logs') return;
            try {
                const data = await api.getLogs(logsPage, logsPerPage);
                setLogs(data.items || []);
                setLogsTotal(data.total || 0);
            } catch (e) {
                console.error('Failed to fetch logs', e);
                setLogs([]);
                setLogsTotal(0);
            }
        };
        fetchLogs();
    }, [view, logsPage]);

    const totalLogPages = Math.max(1, Math.ceil(logsTotal / logsPerPage));
    const indexOfFirstLog = (logsPage - 1) * logsPerPage;
    const indexOfLastLog = Math.min(indexOfFirstLog + logsPerPage, logsTotal);

    // --- Modal Handlers ---

    const openModal = (type: string, data?: any) => {
        setModalType(type);
        setModalData(data);
        if (type === 'project') {
             setNewProof({url: '', desc: ''});
             setNewProofFile(null);
             // Initialize reportMilestones from project data, ensuring all properties are defined
             setReportMilestones((data?.reportMilestones || []).map((m: ProjectMilestone) => ({
                 ...m,
                 date: m.date || '',
                 description: m.description || ''
             })));
        }
        if (type === 'create-project') {
            setNewProjectFile(null);
            setReportMilestones([]);
        }
        if (type === 'editReport' && data) {
            // Find the project and load its milestones for the dropdown
            const project = projects.find(p => p.id === data.projectId);
            setModalData({ ...data, selectedProjectMilestones: project?.reportMilestones || [] });
        }
        if (type === 'createReport') {
            setModalData({ selectedProjectMilestones: [] });
        }
    };

    const closeModal = () => {
        setModalType(null);
        setModalData(null);
        setActionLoading(false);
        setNewProof({url: '', desc: ''});
        setNewProofFile(null);
        setNewProjectFile(null);
        setReportImageFile(null);
        setReportAdditionalImages([]);
        setReportVideos([]);
        setReportMilestones([]);
        setAnnouncementImageFile(null);
        setAnnouncementVideoFile(null);
        setAnnouncementAttachmentFile(null);
    };

    const handleApproveUser = async () => {
        if (!modalData) return;
        setActionLoading(true);
        try {
            await api.updateUserStatus(modalData.id, 'Active');
            setUsers(users.map(u => u.id === modalData.id ? { ...u, status: 'Active' } : u));
            closeModal();
        } catch (e) {
            console.error(e);
            setActionLoading(false);
        }
    };

    const handleDeclineUser = async () => {
        if (!modalData) return;
        setActionLoading(true);
        try {
            await api.updateUserStatus(modalData.id, 'Inactive');
            setUsers(users.map(u => u.id === modalData.id ? { ...u, status: 'Inactive' } : u));
            closeModal();
        } catch (e) {
            console.error(e);
            setActionLoading(false);
        }
    };

    const handleSaveProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalData) return;
        setActionLoading(true);
        
        const form = e.target as any;

        try {
            // Persist core fields
            const saved = await api.updateProject(modalData.id, {
                title: form.title.value,
                status: form.status.value,
                timelineStart: form.timelineStart ? (form.timelineStart.value || null) : (modalData as any).timelineStart,
                timelineEnd: form.timelineEnd ? (form.timelineEnd.value || null) : (modalData as any).timelineEnd,
                reportMilestones: reportMilestones.length > 0 ? reportMilestones : [],
            } as any);

            // Update UI state optimistically
            const refreshed = await api.getProjects();
            setProjects(refreshed);
            const updated = refreshed.find(p => p.id === modalData.id);
            if (updated) setModalData(updated);
            setSuccessModal({ open: true, title: 'Project Updated', message: 'Changes saved successfully.' });
        } catch (err) {
            console.error('Failed to save project', err);
        } finally {
            setActionLoading(false);
            closeModal();
        }
    };

    const handleDeleteProject = async (projectId: string) => {
        setActionLoading(true);
        try {
            await api.deleteProject(projectId);
            setProjects(projects.filter(p => p.id !== projectId));
            setSuccessModal({ open: true, title: 'Project Deleted', message: 'Project has been deleted successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to delete project', err);
            alert('Failed to delete project');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCreateReport = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        const form = e.target as any;
        const formData = new FormData();
        
        // Basic fields
        formData.append('userId', user.id.toString());
        formData.append('title', form.reportTitle.value);
        formData.append('description', form.reportDescription.value);
        
        // Optional comprehensive fields
        if (form.reportType?.value) formData.append('reportType', form.reportType.value);
        if (form.reportMilestone?.value) formData.append('milestoneId', form.reportMilestone.value);
        if (form.priority?.value) formData.append('priority', form.priority.value);
        if (form.tags?.value) formData.append('tags', form.tags.value);
        
        // Progress & Timeline
        if (form.progressPercentage?.value) formData.append('progressPercentage', form.progressPercentage.value);
        if (form.reportPeriodStart?.value) formData.append('reportPeriodStart', form.reportPeriodStart.value);
        if (form.reportPeriodEnd?.value) formData.append('reportPeriodEnd', form.reportPeriodEnd.value);
        
        // Financial
        if (form.budgetAllocated?.value) formData.append('budgetAllocated', form.budgetAllocated.value);
        if (form.budgetUsed?.value) formData.append('budgetUsed', form.budgetUsed.value);
        if (form.expenditureDetails?.value) formData.append('expenditureDetails', form.expenditureDetails.value);
        
        // Achievements & Milestones
        if (form.achievements?.value) formData.append('achievements', form.achievements.value);
        if (form.milestonesReached?.value) formData.append('milestonesReached', form.milestonesReached.value);
        
        // Challenges & Plans
        if (form.challenges?.value) formData.append('challenges', form.challenges.value);
        if (form.risksIdentified?.value) formData.append('risksIdentified', form.risksIdentified.value);
        if (form.mitigationActions?.value) formData.append('mitigationActions', form.mitigationActions.value);
        if (form.nextSteps?.value) formData.append('nextSteps', form.nextSteps.value);
        if (form.recommendations?.value) formData.append('recommendations', form.recommendations.value);
        
        // Location & Team
        if (form.location?.value) formData.append('location', form.location.value);
        if (form.beneficiaries?.value) formData.append('beneficiaries', form.beneficiaries.value);
        if (form.teamMembers?.value) formData.append('teamMembers', form.teamMembers.value);
        
        // Media - Primary Image
        if (reportImageFile) {
            formData.append('reportImage', reportImageFile);
        }
        
        // Media - Additional Images
        if (reportAdditionalImages.length > 0) {
            reportAdditionalImages.forEach((file) => {
                formData.append('additionalImages', file);
            });
        }
        
        // Media - Videos
        if (reportVideos.length > 0) {
            reportVideos.forEach((file) => {
                formData.append('videos', file);
            });
        }

        try {
            const projectId = form.reportProject.value;
            const newReport = await api.createReport(projectId, formData);
            const refreshedReports = await api.getReports();
            setReports(refreshedReports);
            setSuccessModal({ open: true, title: 'Report Created', message: 'Comprehensive project report has been published successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to create report', err);
            alert('Failed to create report');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteReport = async () => {
        if (!modalData?.id) return;
        setActionLoading(true);
        try {
            await api.deleteReport(modalData.id);
            setReports(reports.filter(r => r.id !== modalData.id));
            setSuccessModal({ open: true, title: 'Report Deleted', message: 'Report has been deleted successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to delete report', err);
            alert('Failed to delete report');
        } finally {
            setActionLoading(false);
        }
    };

    // --- Announcement Handlers ---
    const handleCreateAnnouncement = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        const form = e.target as any;
        const formData = new FormData();
        
        formData.append('userId', user.id.toString());
        formData.append('title', form.announcementTitle.value);
        formData.append('description', form.announcementDescription.value);
        formData.append('isPinned', form.isPinned?.checked || false);
        
        if (announcementImageFile) {
            formData.append('image', announcementImageFile);
        }
        if (announcementVideoFile) {
            formData.append('video', announcementVideoFile);
        }
        if (announcementAttachmentFile) {
            formData.append('file', announcementAttachmentFile);
        }

        try {
            const newAnnouncement = await api.createAnnouncement(formData);
            setAnnouncements([newAnnouncement, ...announcements]);
            setSuccessModal({ open: true, title: 'Announcement Created', message: 'Announcement has been published successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to create announcement', err);
            alert('Failed to create announcement');
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateAnnouncement = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalData?.id) return;
        setActionLoading(true);
        const form = e.target as any;
        const formData = new FormData();
        
        formData.append('title', form.announcementTitle.value);
        formData.append('description', form.announcementDescription.value);
        formData.append('isPinned', form.isPinned?.checked || false);
        
        if (announcementImageFile) {
            formData.append('image', announcementImageFile);
        }
        if (announcementVideoFile) {
            formData.append('video', announcementVideoFile);
        }
        if (announcementAttachmentFile) {
            formData.append('file', announcementAttachmentFile);
        }

        try {
            const updatedAnnouncement = await api.updateAnnouncement(modalData.id, formData);
            setAnnouncements(announcements.map(a => a.id === modalData.id ? updatedAnnouncement : a));
            setSuccessModal({ open: true, title: 'Announcement Updated', message: 'Announcement has been updated successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to update announcement', err);
            alert('Failed to update announcement');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteAnnouncement = async () => {
        if (!modalData?.id) return;
        setActionLoading(true);
        try {
            await api.deleteAnnouncement(modalData.id);
            setAnnouncements(announcements.filter(a => a.id !== modalData.id));
            setSuccessModal({ open: true, title: 'Announcement Deleted', message: 'Announcement has been deleted successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to delete announcement', err);
            alert('Failed to delete announcement');
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateReport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalData?.id) return;
        setActionLoading(true);
        const form = e.target as any;
        const formData = new FormData();
        
        // Basic fields
        formData.append('userId', user.id.toString());
        formData.append('title', form.reportTitle.value);
        formData.append('description', form.reportDescription.value);
        
        // Optional comprehensive fields
        if (form.reportType?.value) formData.append('reportType', form.reportType.value);
        if (form.reportMilestone?.value) formData.append('milestoneId', form.reportMilestone.value);
        if (form.priority?.value) formData.append('priority', form.priority.value);
        if (form.tags?.value) formData.append('tags', form.tags.value);
        
        // Progress & Timeline
        if (form.progressPercentage?.value) formData.append('progressPercentage', form.progressPercentage.value);
        if (form.reportPeriodStart?.value) formData.append('reportPeriodStart', form.reportPeriodStart.value);
        if (form.reportPeriodEnd?.value) formData.append('reportPeriodEnd', form.reportPeriodEnd.value);
        
        // Financial
        if (form.budgetAllocated?.value) formData.append('budgetAllocated', form.budgetAllocated.value);
        if (form.budgetUsed?.value) formData.append('budgetUsed', form.budgetUsed.value);
        if (form.expenditureDetails?.value) formData.append('expenditureDetails', form.expenditureDetails.value);
        
        // Achievements & Milestones
        if (form.achievements?.value) formData.append('achievements', form.achievements.value);
        if (form.milestonesReached?.value) formData.append('milestonesReached', form.milestonesReached.value);
        
        // Challenges & Plans
        if (form.challenges?.value) formData.append('challenges', form.challenges.value);
        if (form.risksIdentified?.value) formData.append('risksIdentified', form.risksIdentified.value);
        if (form.mitigationActions?.value) formData.append('mitigationActions', form.mitigationActions.value);
        if (form.nextSteps?.value) formData.append('nextSteps', form.nextSteps.value);
        if (form.recommendations?.value) formData.append('recommendations', form.recommendations.value);
        
        // Location & Team
        if (form.location?.value) formData.append('location', form.location.value);
        if (form.beneficiaries?.value) formData.append('beneficiaries', form.beneficiaries.value);
        if (form.teamMembers?.value) formData.append('teamMembers', form.teamMembers.value);
        
        // Media - Primary Image
        if (reportImageFile) {
            formData.append('reportImage', reportImageFile);
        }
        
        // Media - Additional Images
        if (reportAdditionalImages.length > 0) {
            reportAdditionalImages.forEach((file) => {
                formData.append('additionalImages', file);
            });
        }
        
        // Media - Videos
        if (reportVideos.length > 0) {
            reportVideos.forEach((file) => {
                formData.append('videos', file);
            });
        }

        try {
            // Project can be changed during edit
            if (form.reportProject?.value) {
                formData.append('projectId', form.reportProject.value);
            }
            
            await api.updateReport(modalData.id, formData);
            const refreshedReports = await api.getReports();
            setReports(refreshedReports);
            setSuccessModal({ open: true, title: 'Report Updated', message: 'Project report has been updated successfully.' });
            closeModal();
        } catch (err) {
            console.error('Failed to update report', err);
            alert('Failed to update report');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);

        const form = e.target as any;
        const formData = new FormData();
        formData.append('title', form.title.value);
        formData.append('description', form.description.value);
        formData.append('category', form.category.value);
        if (form.timelineStart?.value) formData.append('timelineStart', form.timelineStart.value);
        if (form.timelineEnd?.value) formData.append('timelineEnd', form.timelineEnd.value);
        if (reportMilestones.length > 0) formData.append('reportMilestones', JSON.stringify(reportMilestones));

        try {
            const newProject = await api.createProject(formData);
            setProjects([...projects, newProject]);
            setReportMilestones([]); // Reset milestones
            closeModal();
        } catch (e) {
            console.error(e);
            alert('Failed to create project');
        } finally {
            setActionLoading(false);
        }
    };

    // --- CMS Handlers ---
    const handleUpdateContent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!siteContent) return;
        setActionLoading(true);
        try {
            const updated = await api.updateContent(siteContent);
            setSiteContent(updated);
            setSuccessModal({ open: true, title: 'Content Saved', message: 'Site content has been updated successfully.' });
        } catch (error) {
            console.error(error);
            setSuccessModal({ open: true, title: 'Update Failed', message: 'Failed to update content. Please try again.' });
        } finally {
            setActionLoading(false);
        }
    };

    // --- Settings Handlers ---
    const handleUpdateSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!siteSettings) return;
        setActionLoading(true);
        try {
            // First, upload logo if selected
            if (logoFile) {
                const formData = new FormData();
                formData.append('logo', logoFile);
                const { settings } = await api.uploadLogo(formData);
                setSiteSettings(settings);
                setLogoFile(null);
            }
            
            // Then update other settings
            const updated = await api.updateSettings(siteSettings);
            setSiteSettings(updated);
            setSuccessModal({ open: true, title: 'Settings Saved', message: 'Website settings have been updated successfully.' });
        } catch (error) {
            console.error(error);
            setSuccessModal({ open: true, title: 'Update Failed', message: 'Failed to update settings. Please try again.' });
        } finally {
            setActionLoading(false);
        }
    };

    // --- Member Management Handlers ---

    const handleUpdateMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalData) return;
        setActionLoading(true);

        const form = e.target as any;
        const updatedUser = {
            ...modalData,
            name: form.name.value,
            email: form.email.value,
            role: form.role.value,
            capitalShare: parseFloat(form.capitalShare.value) || 0
        };

        try {
            await api.updateUser(modalData.id, updatedUser);
            setUsers(users.map(u => u.id === modalData.id ? updatedUser : u));
            setActionLoading(false);
            closeModal();
        } catch(e) {
             console.error(e);
             setActionLoading(false);
        }
    };

    const handleSuspendMember = async () => {
         if (!modalData) return;
         const newStatus = modalData.status === 'Inactive' ? 'Active' : 'Inactive';
         setActionLoading(true);
         try {
             await api.updateUserStatus(modalData.id, newStatus);
             setUsers(users.map(u => u.id === modalData.id ? { ...u, status: newStatus } : u));
             closeModal();
         } catch(e) {
             console.error(e);
             setActionLoading(false);
         }
    };

    const handleDeleteMember = () => {
        setModalType('delete-confirmation');
    };

    const confirmDeleteMember = async () => {
        if (!modalData) return;
        setActionLoading(true);
        try {
            await api.deleteUser(modalData.id);
            setUsers(users.filter(u => u.id !== modalData.id));
            closeModal();
        } catch(e) {
            console.error(e);
            setActionLoading(false);
        }
    };

    const handleExport = async () => {
        setActionLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1500)); // Fake export delay
        closeModal();
        setSuccessModal({ open: true, title: 'Export Complete', message: `Export successful! ${exportFormat.toUpperCase()} file downloaded.` });
    };

    const SidebarItem = ({ id, icon: Icon, label }: any) => (
        <button 
            onClick={() => {
                setView(id);
                // On mobile, close sidebar after click
                if (window.innerWidth < 768) setSidebarOpen(false);
            }}
            className={`w-full flex items-center space-x-3 px-6 py-4 transition-all duration-200 border-l-4 ${
                view === id 
                ? 'bg-green-800 text-white border-green-400' 
                : 'text-green-100 hover:bg-green-800/50 border-transparent hover:text-white'
            }`}
        >
            <Icon size={20} className={view === id ? "text-green-400" : ""} />
            <span className="font-medium">{label}</span>
        </button>
    );

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center">
                    <RefreshCw className="animate-spin h-10 w-10 text-primary mb-4" />
                    <p className="text-gray-600 font-medium">Initializing Admin Portal...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans relative">
            {/* Sidebar */}
            <aside 
                className={`
                    fixed inset-y-0 left-0 z-40 bg-green-900 flex flex-col shadow-xl transition-all duration-300
                    ${sidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full md:translate-x-0 md:w-20'}
                `}
            >
                <div className="p-6 border-b border-green-800 flex items-center justify-between">
                     {/* On Desktop collapsed, just icon */}
                     {/* On Mobile open, title + close */}
                    {(sidebarOpen) ? (
                        <div className="flex justify-between w-full items-center">
                            <div>
                                {siteSettings?.siteLogo ? (
                                    <>
                                        <img src={toFileUrl(siteSettings.siteLogo)} alt={siteSettings.siteName || 'MICACO'} className="h-10 object-contain mb-2" />
                                        <h2 className="text-lg font-bold text-white">{siteSettings.siteName || 'MICACO'}</h2>
                                        <p className="text-xs text-green-300 mt-1 uppercase tracking-wider">Admin Portal</p>
                                    </>
                                ) : (
                                    <>
                                        <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
                                            <Shield size={20} className="text-green-400"/> {siteSettings?.siteName || 'MICACO'}
                                        </h2>
                                        <p className="text-xs text-green-300 mt-1 uppercase tracking-wider">Admin Portal</p>
                                    </>
                                )}
                            </div>
                            <button className="md:hidden text-green-300" onClick={() => setSidebarOpen(false)}><X /></button>
                        </div>
                    ) : (
                         <div className="mx-auto hidden md:block">
                            {siteSettings?.siteLogo ? (
                                <img src={toFileUrl(siteSettings.siteLogo)} alt={siteSettings.siteName || 'MICACO'} className="h-8 object-contain" />
                            ) : (
                                <Shield size={24} className="text-white"/>
                            )}
                         </div>
                    )}
                </div>
                
                <div className="flex-1 py-6 overflow-y-auto custom-scrollbar">
                    <SidebarItem id="announcements" icon={Bell} label={sidebarOpen ? "Announcements" : ""} />
                    <SidebarItem id="reports" icon={Megaphone} label={sidebarOpen ? "Reports" : ""} />
                    <SidebarItem id="accounts" icon={Users} label={sidebarOpen ? "Users" : ""} />
                    <SidebarItem id="projects" icon={FileText} label={sidebarOpen ? "Projects" : ""} />
                    <SidebarItem id="content" icon={PenTool} label={sidebarOpen ? "CMS Content" : ""} />
                    <SidebarItem id="faqs" icon={FileSpreadsheet} label={sidebarOpen ? "Chatbot FAQs" : ""} />
                    <SidebarItem id="settings" icon={Palette} label={sidebarOpen ? "Settings" : ""} />
                    <SidebarItem id="logs" icon={Activity} label={sidebarOpen ? "Logs" : ""} />
                </div>

                <div className="p-4 border-t border-green-800">
                    <button onClick={() => openModal('logout')} className="flex items-center space-x-2 text-red-200 hover:text-white transition-colors w-full px-4 py-2 rounded-lg hover:bg-white/10 group">
                        <LogOut size={20} className="group-hover:text-red-400 transition-colors" />
                        {sidebarOpen && <span>Sign Out</span>}
                    </button>
                </div>
            </aside>
            
            {/* Overlay for mobile */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className={`flex-1 flex flex-col h-full overflow-hidden bg-gray-50 transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-20'}`}>
                {/* Top Header */}
                <header className="bg-white border-b border-gray-200 h-16 px-4 md:px-8 flex justify-between items-center shadow-sm z-20">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors">
                            <Menu size={20} />
                        </button>
                        <h1 className="text-xl font-bold text-gray-800">
                            {view === 'reports' ? 'Reports' : view === 'announcements' ? 'Announcements' : view.charAt(0).toUpperCase() + view.slice(1)}
                        </h1>
                    </div>
                    <div className="flex items-center space-x-4 md:space-x-6">
                         <div className="relative cursor-pointer">
                            <Bell size={20} className="text-gray-500 hover:text-primary transition-colors" />
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                         </div>
                        <div className="h-8 w-px bg-gray-200 hidden md:block"></div>
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-semibold text-gray-800">Administrator</p>
                                <p className="text-xs text-green-600 font-medium">Super Admin</p>
                            </div>
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold shadow-md ring-2 ring-white">
                                A
                            </div>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    {view === 'announcements' && (
                        <div className="max-w-7xl mx-auto space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="font-bold text-2xl text-gray-800">Announcements</h3>
                                        <p className="text-sm text-gray-500 mt-1">Create and manage important announcements for all members</p>
                                    </div>
                                    <button 
                                        onClick={() => openModal('createAnnouncement')} 
                                        className="bg-primary hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm transition-colors flex items-center gap-2"
                                    >
                                        <Plus size={16} /> New Announcement
                                    </button>
                                </div>
                                
                                <div className="space-y-4">
                                    {announcements.length > 0 ? announcements.map(announcement => (
                                        <div key={announcement.id} className={`p-6 rounded-xl border-2 hover:shadow-md transition-all group cursor-pointer ${announcement.isPinned ? 'bg-yellow-50 border-yellow-300' : 'bg-gray-50 border-gray-200'}`} onClick={() => openModal('viewAnnouncement', announcement)}>
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        {announcement.isPinned && (
                                                            <Bell size={18} className="text-yellow-600" />
                                                        )}
                                                        <h4 className="font-bold text-lg text-gray-900">{announcement.title}</h4>
                                                        {announcement.isPinned && (
                                                            <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full font-medium">
                                                                Pinned
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{announcement.description}</p>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <div className="flex items-center gap-1">
                                                            <UserIcon size={14} />
                                                            <span>By {announcement.User?.name || 'Admin'}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Calendar size={14} />
                                                            <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                                                        </div>
                                                        {announcement.fileUrl && (
                                                            <div className="flex items-center gap-1">
                                                                <FileIcon size={14} />
                                                                <span>Attachment</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); openModal('editAnnouncement', announcement); }}
                                                        className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); openModal('deleteAnnouncement', announcement); }}
                                                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-12">
                                            <Bell size={48} className="mx-auto text-gray-300 mb-3" />
                                            <p className="text-gray-500 font-medium">No announcements yet</p>
                                            <p className="text-sm text-gray-400 mt-1">Create your first announcement to notify members</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {view === 'reports' && (
                        <div className="max-w-7xl mx-auto space-y-6">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="font-bold text-2xl text-gray-800">Project Reports</h3>
                                        <p className="text-sm text-gray-500 mt-1">Announcements and progress updates from ongoing projects</p>
                                    </div>
                                    <button 
                                        onClick={() => openModal('createReport')} 
                                        className="bg-primary hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm transition-colors flex items-center gap-2"
                                    >
                                        <Plus size={16} /> New Report
                                    </button>
                                </div>
                                
                                <div className="space-y-4">
                                    {reports.length > 0 ? reports.map(report => (
                                        <div key={report.id} className="p-6 rounded-xl bg-gray-50 border border-gray-200 hover:border-green-200 hover:shadow-md transition-all group cursor-pointer" onClick={() => openModal('viewReport', report)}>
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h4 className="font-bold text-lg text-gray-900">{report.title}</h4>
                                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                                                            {report.Project?.title || 'Project'}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-3">{report.description}</p>
                                                    {report.imageUrl && (
                                                        <img 
                                                            src={toFileUrl(report.imageUrl)} 
                                                            alt="Report" 
                                                            className="rounded-lg max-w-md w-full h-48 object-contain mb-3"
                                                        />
                                                    )}
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <Users size={14} />
                                                            By {report.User?.name || 'Unknown'}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Calendar size={14} />
                                                            {new Date(report.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); openModal('editReport', report); }}
                                                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); openModal('deleteReport', report); }}
                                                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-16">
                                            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <Megaphone className="text-gray-400" size={32} />
                                            </div>
                                            <h4 className="font-semibold text-gray-700 mb-2">No Reports Yet</h4>
                                            <p className="text-gray-500 text-sm mb-4">Create your first project report to share updates with members.</p>
                                            <button 
                                                onClick={() => openModal('createReport')}
                                                className="bg-primary hover:bg-green-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium shadow-sm transition-colors inline-flex items-center gap-2"
                                            >
                                                <Plus size={16} /> Create Report
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {view === 'accounts' && (
                         <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
                            <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between md:items-center gap-4 bg-gray-50/50">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800">Users Directory</h3>
                                    <p className="text-sm text-gray-500">Manage all user accounts and permissions.</p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input 
                                            type="text" 
                                            placeholder="Search members..." 
                                            className="pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-full sm:w-64 shadow-sm" 
                                        />
                                    </div>
                                    <button onClick={() => openModal('export')} className="bg-primary hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm transition-colors flex items-center justify-center gap-2">
                                        <Download size={16} /> Export
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50/80 border-b border-gray-200">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Join Date</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {users.map(u => (
                                            <tr key={u.id} className="hover:bg-gray-50 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-700 shadow-inner">
                                                            {u.name?.charAt(0) || '?'}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-sm text-gray-900">{u.name}</div>
                                                            <div className="text-xs text-gray-500">{u.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                                                        u.status === 'Active' 
                                                            ? 'bg-green-50 text-green-700 border-green-200' 
                                                            : u.status === 'Pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-red-50 text-red-700 border-red-200'
                                                    }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'Active' ? 'bg-green-500' : u.status === 'Pending' ? 'bg-yellow-500' : 'bg-red-500'}`}></span>
                                                        {u.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded border border-gray-200">{u.role}</span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                                                    {u.joinedDate}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button onClick={() => openModal('member-actions', u)} className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                                                        <MoreVertical size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="bg-white border-t border-gray-200 p-4 flex items-center justify-between">
                                <span className="text-sm text-gray-500">Showing {users.length} users</span>
                                <div className="flex gap-2">
                                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled>Previous</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled>Next</button>
                                </div>
                            </div>
                         </div>
                    )}
                    
                    {/* Projects View */}
                    {view === 'projects' && (
                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">Project Initiatives</h2>
                                    <p className="text-gray-500">Manage cooperative projects, proposals, and updates.</p>
                                </div>
                                <button 
                                    onClick={() => openModal('create-project')} 
                                    className="bg-primary hover:bg-green-700 text-white px-4 py-2.5 rounded-xl font-bold shadow-md transition-all flex items-center gap-2"
                                >
                                    <Plus size={20} /> New Project
                                </button>
                            </div>

                            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-wrap gap-4 items-center">
                                <div className="flex items-center gap-2">
                                    <Filter size={20} className="text-gray-400" />
                                    <span className="text-sm font-semibold text-gray-700">Filters:</span>
                                </div>
                                
                                <div className="relative">
                                    <select 
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-primary focus:border-primary block w-40 p-2.5 outline-none font-medium cursor-pointer"
                                    >
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>

                                <div className="relative">
                                    <select 
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="appearance-none bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-primary focus:border-primary block w-40 p-2.5 outline-none font-medium cursor-pointer"
                                    >
                                        {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredProjects.map(project => (
                                    <div 
                                        key={project.id} 
                                        onClick={() => openModal('project', project)}
                                        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col group hover:shadow-md transition-all cursor-pointer"
                                    >
                                        <div className="p-6 flex-1">
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="text-xs font-bold text-primary bg-green-50 px-2 py-1 rounded uppercase tracking-wide">{project.category}</span>
                                                <span className={`text-xs px-2 py-1 rounded font-medium ${
                                                    project.status === 'Active' ? 'bg-green-100 text-green-700' :
                                                    project.status === 'Completed' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-orange-100 text-orange-700'
                                                }`}>
                                                    {project.status}
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1">{project.title}</h3>
                                            <p className="text-gray-500 text-sm line-clamp-3 mb-4">{project.description}</p>
                                            
                                            <div className="space-y-3">
                                                {/* Report Milestones */}
                                                {project.reportMilestones && project.reportMilestones.length > 0 && (
                                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <Calendar size={14} className="text-blue-600" />
                                                            <span className="text-xs font-semibold text-blue-900">Report Deadlines</span>
                                                        </div>
                                                        <div className="space-y-2">
                                                            {project.reportMilestones.slice(0, 3).map((milestone, idx) => {
                                                                const milestoneDate = new Date(milestone.date);
                                                                const today = new Date();
                                                                const isPast = milestoneDate < today;
                                                                const isUpcoming = !isPast && (milestoneDate.getTime() - today.getTime()) < 7 * 24 * 60 * 60 * 1000; // Within 7 days
                                                                
                                                                return (
                                                                    <div key={milestone.id || idx} className={`text-xs ${isPast ? 'text-gray-400' : isUpcoming ? 'text-orange-600' : 'text-blue-700'}`}>
                                                                        <div className={`flex items-center gap-2 font-semibold ${isPast ? 'line-through' : ''}`}>
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                                            {new Date(milestone.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                            {isUpcoming && <span className="text-orange-600">(Soon!)</span>}
                                                                        </div>
                                                                        {milestone.description && (
                                                                            <div className="ml-4 mt-0.5 text-gray-600">{milestone.description}</div>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                            {project.reportMilestones.length > 3 && (
                                                                <div className="text-xs text-blue-600 font-medium ml-4">
                                                                    +{project.reportMilestones.length - 3} more
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                                            <div className="flex items-center gap-1 text-sm text-gray-500">
                                                {project.status}
                                            </div>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openModal('project', project);
                                                }}
                                                className="text-primary hover:text-green-700 text-sm font-semibold flex items-center gap-1 hover:underline"
                                            >
                                                <Settings size={16} /> Manage
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {/* Content CMS */}
                    {view === 'content' && siteContent && (
                        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                             <div className="mb-6 pb-6 border-b border-gray-100">
                                <h2 className="text-xl font-bold text-gray-800">Edit Site Content</h2>
                                <p className="text-gray-500">Update the text that appears on the public facing pages.</p>
                             </div>
                             
                             <form onSubmit={handleUpdateContent} className="space-y-6">
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider">Home Page</h3>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Hero Title</label>
                                            <input 
                                                type="text" 
                                                value={siteContent.heroTitle} 
                                                onChange={(e) => setSiteContent({...siteContent, heroTitle: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Hero Subtitle</label>
                                            <textarea 
                                                rows={3}
                                                value={siteContent.heroSubtitle} 
                                                onChange={(e) => setSiteContent({...siteContent, heroSubtitle: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider">About Page</h3>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Mission</label>
                                            <textarea 
                                                rows={2}
                                                value={siteContent.aboutMission} 
                                                onChange={(e) => setSiteContent({...siteContent, aboutMission: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Vision</label>
                                            <textarea 
                                                rows={2}
                                                value={siteContent.aboutVision} 
                                                onChange={(e) => setSiteContent({...siteContent, aboutVision: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                         <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">History</label>
                                            <textarea 
                                                rows={5}
                                                value={siteContent.aboutHistory} 
                                                onChange={(e) => setSiteContent({...siteContent, aboutHistory: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider">Contact Info</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                            <input 
                                                type="text" 
                                                value={siteContent.contactAddress} 
                                                onChange={(e) => setSiteContent({...siteContent, contactAddress: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                            <input 
                                                type="text" 
                                                value={siteContent.contactPhone} 
                                                onChange={(e) => setSiteContent({...siteContent, contactPhone: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input 
                                                type="email" 
                                                value={siteContent.contactEmail} 
                                                onChange={(e) => setSiteContent({...siteContent, contactEmail: e.target.value})}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Chatbot Settings */}
                                <div className="space-y-4 pt-6 mt-2 border-t border-gray-100">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider">Chatbot</h3>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Chatbot Knowledge (Text)</label>
                                            <textarea
                                                rows={6}
                                                placeholder="Add knowledge text the chatbot can use (e.g., mission, membership steps, hosting, etc.)"
                                                value={(siteContent as any).chatbotKnowledge || ''}
                                                onChange={(e) => setSiteContent({ ...(siteContent as any), chatbotKnowledge: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">If empty, we synthesize from your site fields above.</p>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="block text-sm font-medium text-gray-700">Chatbot FAQs</label>
                                            {(((siteContent as any).chatbotFaqs as any[]) || []).map((faq: any, idx: number) => (
                                                <div key={idx} className="p-3 rounded-lg border border-gray-200 bg-gray-50 flex flex-col gap-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Question"
                                                        value={faq.question || ''}
                                                        onChange={(e) => {
                                                            const next = [ ...(((siteContent as any).chatbotFaqs as any[]) || []) ];
                                                            next[idx] = { ...next[idx], question: e.target.value };
                                                            setSiteContent({ ...(siteContent as any), chatbotFaqs: next });
                                                        }}
                                                        className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-primary bg-white"
                                                    />
                                                    <textarea
                                                        placeholder="Answer"
                                                        rows={2}
                                                        value={faq.answer || ''}
                                                        onChange={(e) => {
                                                            const next = [ ...(((siteContent as any).chatbotFaqs as any[]) || []) ];
                                                            next[idx] = { ...next[idx], answer: e.target.value };
                                                            setSiteContent({ ...(siteContent as any), chatbotFaqs: next });
                                                        }}
                                                        className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-primary bg-white"
                                                    />
                                                    <div className="flex justify-end">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const next = [ ...(((siteContent as any).chatbotFaqs as any[]) || []) ];
                                                                next.splice(idx, 1);
                                                                setSiteContent({ ...(siteContent as any), chatbotFaqs: next });
                                                            }}
                                                            className="text-red-600 text-sm hover:underline flex items-center gap-1"
                                                        >
                                                            <Trash2 size={14} /> Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const next = [ ...(((siteContent as any).chatbotFaqs as any[]) || []) , { question: '', answer: '' }];
                                                    setSiteContent({ ...(siteContent as any), chatbotFaqs: next });
                                                }}
                                                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                <Plus size={16}/> Add FAQ
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 flex justify-end">
                                    <button 
                                        type="submit" 
                                        disabled={actionLoading}
                                        className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors shadow-md disabled:opacity-70 flex items-center gap-2"
                                    >
                                        {actionLoading && <RefreshCw className="animate-spin" size={20}/>}
                                        Save Changes
                                    </button>
                                </div>
                             </form>
                        </div>
                    )}

                    {/* Website Settings */}
                    {view === 'settings' && siteSettings && (
                        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                            <div className="mb-6 pb-6 border-b border-gray-100">
                                <h2 className="text-xl font-bold text-gray-800">Website Settings</h2>
                                <p className="text-gray-500">Customize your website logo, colors, and branding.</p>
                            </div>
                            
                            <form onSubmit={handleUpdateSettings} className="space-y-6">
                                {/* Logo Upload */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider">Branding</h3>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Site Name</label>
                                        <input 
                                            type="text" 
                                            value={siteSettings.siteName} 
                                            onChange={(e) => setSiteSettings({...siteSettings, siteName: e.target.value})}
                                            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-primary focus:ring-1 focus:ring-primary bg-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Website Logo</label>
                                        
                                        {siteSettings.siteLogo && !logoFile && (
                                            <div className="mb-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                                <p className="text-sm text-gray-600 mb-2">Current logo:</p>
                                                <img 
                                                    src={toFileUrl(siteSettings.siteLogo)} 
                                                    alt="Current logo" 
                                                    className="h-16 object-contain"
                                                />
                                            </div>
                                        )}

                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                            <input 
                                                type="file" 
                                                accept="image/*"
                                                onChange={(e) => setLogoFile(e.target.files ? e.target.files[0] : null)}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <div className="flex flex-col items-center">
                                                {logoFile ? (
                                                    <>
                                                        <ImageIcon className="text-primary mb-2" size={32} />
                                                        <span className="text-sm font-medium text-gray-900">{logoFile.name}</span>
                                                        <span className="text-xs text-gray-500 mt-1">{(logoFile.size / 1024).toFixed(1)} KB</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Upload className="text-gray-400 mb-2" size={32} />
                                                        <span className="text-sm text-gray-600 font-medium">Click to upload new logo</span>
                                                        <span className="text-xs text-gray-400 mt-1">PNG, JPG, SVG (Recommended: 200x60px)</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Color Scheme */}
                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider flex items-center gap-2">
                                        <Palette size={16} /> Color Scheme
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                                            <div className="flex items-center gap-3">
                                                <input 
                                                    type="color" 
                                                    value={siteSettings.primaryColor} 
                                                    onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})}
                                                    className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer"
                                                />
                                                <div className="flex-1">
                                                    <input 
                                                        type="text" 
                                                        value={siteSettings.primaryColor} 
                                                        onChange={(e) => setSiteSettings({...siteSettings, primaryColor: e.target.value})}
                                                        className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:border-primary font-mono text-sm bg-white"
                                                        placeholder="#16a34a"
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">Main brand color (buttons, links, etc.)</p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
                                            <div className="flex items-center gap-3">
                                                <input 
                                                    type="color" 
                                                    value={siteSettings.secondaryColor || '#22c55e'} 
                                                    onChange={(e) => setSiteSettings({...siteSettings, secondaryColor: e.target.value})}
                                                    className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer"
                                                />
                                                <div className="flex-1">
                                                    <input 
                                                        type="text" 
                                                        value={siteSettings.secondaryColor || '#22c55e'} 
                                                        onChange={(e) => setSiteSettings({...siteSettings, secondaryColor: e.target.value})}
                                                        className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:border-primary font-mono text-sm bg-white"
                                                        placeholder="#22c55e"
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">Supporting brand color</p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
                                            <div className="flex items-center gap-3">
                                                <input 
                                                    type="color" 
                                                    value={siteSettings.accentColor || '#4ade80'} 
                                                    onChange={(e) => setSiteSettings({...siteSettings, accentColor: e.target.value})}
                                                    className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer"
                                                />
                                                <div className="flex-1">
                                                    <input 
                                                        type="text" 
                                                        value={siteSettings.accentColor || '#4ade80'} 
                                                        onChange={(e) => setSiteSettings({...siteSettings, accentColor: e.target.value})}
                                                        className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:border-primary font-mono text-sm bg-white"
                                                        placeholder="#4ade80"
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">Highlights and accents</p>
                                        </div>
                                    </div>

                                    {/* Color Preview */}
                                    <div className="p-6 rounded-xl border-2 border-gray-200 bg-gray-50 mt-4">
                                        <p className="text-sm font-semibold text-gray-700 mb-3">Preview:</p>
                                        <div className="flex gap-3 flex-wrap">
                                            <button 
                                                type="button"
                                                style={{ backgroundColor: siteSettings.primaryColor }}
                                                className="px-6 py-2 rounded-lg text-white font-medium shadow-sm"
                                            >
                                                Primary Button
                                            </button>
                                            <button 
                                                type="button"
                                                style={{ backgroundColor: siteSettings.secondaryColor || '#22c55e' }}
                                                className="px-6 py-2 rounded-lg text-white font-medium shadow-sm"
                                            >
                                                Secondary Button
                                            </button>
                                            <div 
                                                style={{ backgroundColor: siteSettings.accentColor || '#4ade80' }}
                                                className="px-6 py-2 rounded-lg text-white font-medium shadow-sm"
                                            >
                                                Accent Element
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Advanced Settings */}
                                <div className="space-y-4 pt-4 border-t border-gray-100">
                                    <h3 className="font-semibold text-primary uppercase text-xs tracking-wider">Advanced</h3>
                                    
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                                        <div>
                                            <p className="font-medium text-gray-800">Maintenance Mode</p>
                                            <p className="text-sm text-gray-500">Temporarily disable public access to the website</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={siteSettings.maintenanceMode} 
                                                onChange={(e) => setSiteSettings({...siteSettings, maintenanceMode: e.target.checked})}
                                                className="sr-only peer"
                                            />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                </div>

                                <div className="pt-6 flex justify-end">
                                    <button 
                                        type="submit" 
                                        disabled={actionLoading}
                                        className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-colors shadow-md disabled:opacity-70 flex items-center gap-2"
                                    >
                                        {actionLoading && <RefreshCw className="animate-spin" size={20}/>}
                                        Save Settings
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* FAQs Management */}
                    {view === 'faqs' && (
                        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                            <div className="mb-6 pb-6 border-b border-gray-100 flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800">Chatbot FAQs</h2>
                                    <p className="text-gray-500">Manage frequently asked questions and keywords used by the chatbot.</p>
                                </div>
                                <button
                                    onClick={() => { setModalData(null); setModalType('faq-new'); }}
                                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-white hover:bg-green-700"
                                >
                                    <Plus size={16}/> New FAQ
                                </button>
                            </div>

                            <FaqManager onEdit={(f: any) => { setModalData(f); setModalType('faq-edit'); }} />
                        </div>
                    )}
                    
                    {/* Logs View logic remains same, just rendering below */}
                    {view === 'logs' && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-6 border-b border-gray-200 bg-gray-50/50 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800">System Activity Logs</h3>
                                    <p className="text-sm text-gray-500">Monitor system access and administrative actions.</p>
                                </div>
                                <button className="text-gray-500 hover:text-gray-700 p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-gray-200">
                                    <Filter size={20} />
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50/80 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                                        <tr>
                                            <th className="px-6 py-4">Action</th>
                                            <th className="px-6 py-4">User</th>
                                            <th className="px-6 py-4">Details</th>
                                            <th className="px-6 py-4">Time</th>
                                            <th className="px-6 py-4 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {logs.map(row => {
                                            const level = (row.level || '').toLowerCase();
                                            const status = level === 'warning' ? 'Warning' : level === 'error' ? 'Error' : level === 'success' ? 'Success' : 'Info';
                                            let metaObj: any = {};
                                            try { metaObj = row.meta ? JSON.parse(row.meta) : {}; } catch {}
                                            const user = metaObj.user || metaObj.userEmail || metaObj.email || 'system';
                                            const details = metaObj.details || metaObj.note || metaObj.action || row.message || '';
                                            const time = row.createdAt ? new Date(row.createdAt).toLocaleString() : '';
                                            return (
                                                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <span className="font-semibold text-gray-700 text-sm">{row.message || 'Log'}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">{user}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">{details}</td>
                                                    <td className="px-6 py-4 text-sm text-gray-400">{time}</td>
                                                    <td className="px-6 py-4 text-right">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                            status === 'Success' ? 'bg-green-100 text-green-800' :
                                                            status === 'Warning' ? 'bg-yellow-100 text-yellow-800' :
                                                            status === 'Info' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <div className="bg-gray-50 p-4 border-t border-gray-200 flex items-center justify-between">
                                <span className="text-sm text-gray-500">
                                    Showing <span className="font-bold">{logsTotal === 0 ? 0 : indexOfFirstLog + 1}</span> to <span className="font-bold">{indexOfLastLog}</span> of <span className="font-bold">{logsTotal}</span> entries
                                </span>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => setLogsPage(prev => Math.max(prev - 1, 1))}
                                        disabled={logsPage === 1}
                                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-white bg-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 shadow-sm"
                                    >
                                        <ChevronLeft size={16} /> Previous
                                    </button>
                                    <button 
                                        onClick={() => setLogsPage(prev => Math.min(prev + 1, totalLogPages))}
                                        disabled={logsPage === totalLogPages}
                                        className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-white bg-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 shadow-sm"
                                    >
                                        Next <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                                {/* Logout Modal */}
                                {modalType === 'logout' && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                                        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => { setModalType(null); }}></div>
                                        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
                                            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                                <h3 className="font-bold text-lg text-gray-800">Confirm Logout</h3>
                                                <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full">
                                                    <X size={20}/>
                                                </button>
                                            </div>
                                            <div className="p-6">
                                                <p className="text-gray-700 mb-4">Are you sure you want to log out?</p>
                                                <div className="flex justify-end gap-3">
                                                    <button onClick={() => setModalType(null)} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50">Cancel</button>
                                                    <button
                                                        onClick={async () => {
                                                            try { await api.logout(); } catch {}
                                                            onLogout();
                                                            setModalType(null);
                                                        }}
                                                        className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                                                    >
                                                        Logout
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
            </main>

                        {/* Create Announcement Modal */}
                        <Modal isOpen={modalType === 'createAnnouncement'} onClose={closeModal} title="Create New Announcement" maxWidth="max-w-2xl">
                            <form onSubmit={handleCreateAnnouncement} className="space-y-6">
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-gray-700">Title <span className="text-red-500">*</span></label>
                                        <input 
                                            name="announcementTitle" 
                                            required
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                            placeholder="Enter announcement title"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-gray-700">Description <span className="text-red-500">*</span></label>
                                        <textarea 
                                            name="announcementDescription"
                                            rows={5} 
                                            required
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                            placeholder="Enter detailed announcement content..."
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input 
                                            type="checkbox"
                                            name="isPinned"
                                            id="isPinned"
                                            className="w-4 h-4 text-primary rounded focus:ring-primary"
                                        />
                                        <label htmlFor="isPinned" className="text-sm font-semibold text-gray-700 cursor-pointer">
                                            📌 Pin this announcement (appears at top)
                                        </label>
                                    </div>

                                    {/* Media Upload */}
                                    <div className="space-y-4">
                                        {/* Image */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                <ImageIcon size={16} className="text-gray-500" /> Image (Optional)
                                            </label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    onChange={(e) => setAnnouncementImageFile(e.target.files ? e.target.files[0] : null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    {announcementImageFile ? (
                                                        <>
                                                            <ImageIcon className="text-primary mb-2" size={32} />
                                                            <span className="text-sm font-medium text-gray-900">{announcementImageFile.name}</span>
                                                            <span className="text-xs text-gray-500 mt-1">{(announcementImageFile.size / 1024).toFixed(1)} KB</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Upload className="text-gray-400 mb-2" size={32} />
                                                            <span className="text-sm text-gray-600 font-medium">Click to upload image</span>
                                                            <span className="text-xs text-gray-400 mt-1">JPG, PNG (Max 5MB)</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Video */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                <Upload size={16} className="text-gray-500" /> Video (Optional)
                                            </label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                <input 
                                                    type="file" 
                                                    accept="video/*"
                                                    onChange={(e) => setAnnouncementVideoFile(e.target.files ? e.target.files[0] : null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    {announcementVideoFile ? (
                                                        <>
                                                            <Upload className="text-primary mb-2" size={32} />
                                                            <span className="text-sm font-medium text-gray-900">{announcementVideoFile.name}</span>
                                                            <span className="text-xs text-gray-500 mt-1">{(announcementVideoFile.size / 1024 / 1024).toFixed(1)} MB</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Upload className="text-gray-400 mb-2" size={32} />
                                                            <span className="text-sm text-gray-600 font-medium">Click to upload video</span>
                                                            <span className="text-xs text-gray-400 mt-1">MP4, MOV (Max 50MB)</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* File Attachment */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                <FileIcon size={16} className="text-gray-500" /> File Attachment (Optional)
                                            </label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                <input 
                                                    type="file" 
                                                    onChange={(e) => setAnnouncementAttachmentFile(e.target.files ? e.target.files[0] : null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    {announcementAttachmentFile ? (
                                                        <>
                                                            <FileIcon className="text-primary mb-2" size={32} />
                                                            <span className="text-sm font-medium text-gray-900">{announcementAttachmentFile.name}</span>
                                                            <span className="text-xs text-gray-500 mt-1">{(announcementAttachmentFile.size / 1024).toFixed(1)} KB</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Upload className="text-gray-400 mb-2" size={32} />
                                                            <span className="text-sm text-gray-600 font-medium">Click to upload file</span>
                                                            <span className="text-xs text-gray-400 mt-1">PDF, DOCX, XLSX (Max 10MB)</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 flex gap-3 border-t">
                                    <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                                    <button 
                                        type="submit" 
                                        disabled={actionLoading}
                                        className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2"
                                    >
                                        {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                                        Publish Announcement
                                    </button>
                                </div>
                            </form>
                        </Modal>

                        {/* Edit Announcement Modal */}
                        <Modal isOpen={modalType === 'editAnnouncement'} onClose={closeModal} title="Edit Announcement" maxWidth="max-w-2xl">
                            <form onSubmit={handleUpdateAnnouncement} className="space-y-6">
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-gray-700">Title <span className="text-red-500">*</span></label>
                                        <input 
                                            name="announcementTitle" 
                                            required
                                            defaultValue={modalData?.title || ''}
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                            placeholder="Enter announcement title"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-gray-700">Description <span className="text-red-500">*</span></label>
                                        <textarea 
                                            name="announcementDescription"
                                            rows={5} 
                                            required
                                            defaultValue={modalData?.description || ''}
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                            placeholder="Enter detailed announcement content..."
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input 
                                            type="checkbox"
                                            name="isPinned"
                                            id="isPinnedEdit"
                                            defaultChecked={modalData?.isPinned}
                                            className="w-4 h-4 text-primary rounded focus:ring-primary"
                                        />
                                        <label htmlFor="isPinnedEdit" className="text-sm font-semibold text-gray-700 cursor-pointer">
                                            📌 Pin this announcement (appears at top)
                                        </label>
                                    </div>

                                    {/* Continue with media upload similar to create */}
                                    <div className="space-y-4">
                                        {/* Show current media if exists */}
                                        {modalData?.imageUrl && (
                                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                <p className="text-xs text-gray-600">Current Image: {modalData.imageUrl}</p>
                                            </div>
                                        )}
                                        
                                        {/* Image */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                <ImageIcon size={16} className="text-gray-500" /> Update Image (Optional)
                                            </label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    onChange={(e) => setAnnouncementImageFile(e.target.files ? e.target.files[0] : null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    {announcementImageFile ? (
                                                        <><ImageIcon className="text-primary mb-2" size={24} /><span className="text-xs">{announcementImageFile.name}</span></>
                                                    ) : (
                                                        <span className="text-xs text-gray-600">Click to replace image</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {modalData?.videoUrl && (
                                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                <p className="text-xs text-gray-600">Current Video: {modalData.videoUrl}</p>
                                            </div>
                                        )}

                                        {/* Video */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                <Upload size={16} className="text-gray-500" /> Update Video (Optional)
                                            </label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                <input 
                                                    type="file" 
                                                    accept="video/*"
                                                    onChange={(e) => setAnnouncementVideoFile(e.target.files ? e.target.files[0] : null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    {announcementVideoFile ? (
                                                        <><Upload className="text-primary mb-2" size={24} /><span className="text-xs">{announcementVideoFile.name}</span></>
                                                    ) : (
                                                        <span className="text-xs text-gray-600">Click to replace video</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {modalData?.fileUrl && (
                                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                <p className="text-xs text-gray-600">Current File: {modalData.fileName}</p>
                                            </div>
                                        )}

                                        {/* File */}
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                                <FileIcon size={16} className="text-gray-500" /> Update File (Optional)
                                            </label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                                <input 
                                                    type="file" 
                                                    onChange={(e) => setAnnouncementAttachmentFile(e.target.files ? e.target.files[0] : null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                                <div className="flex flex-col items-center">
                                                    {announcementAttachmentFile ? (
                                                        <><FileIcon className="text-primary mb-2" size={24} /><span className="text-xs">{announcementAttachmentFile.name}</span></>
                                                    ) : (
                                                        <span className="text-xs text-gray-600">Click to replace file</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 flex gap-3 border-t">
                                    <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                                    <button 
                                        type="submit" 
                                        disabled={actionLoading}
                                        className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2"
                                    >
                                        {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                                        Update Announcement
                                    </button>
                                </div>
                            </form>
                        </Modal>

                        {/* View Announcement Modal */}
                        <Modal isOpen={modalType === 'viewAnnouncement'} onClose={closeModal} title="Announcement Details" maxWidth="max-w-2xl">
                            {modalData && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 mb-4">
                                        {modalData.isPinned && (
                                            <span className="text-xs bg-yellow-200 text-yellow-800 px-3 py-1 rounded-full font-medium">
                                                📌 Pinned
                                            </span>
                                        )}
                                    </div>
                                    
                                    <h2 className="font-bold text-2xl text-gray-900">{modalData.title}</h2>
                                    
                                    <div className="flex items-center gap-3 text-sm text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <UserIcon size={14} />
                                            <span>By {modalData.User?.name || 'Admin'}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar size={14} />
                                            <span>{new Date(modalData.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                        </div>
                                    </div>

                                    <div className="border-t pt-4">
                                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{modalData.description}</p>
                                    </div>

                                    {modalData.imageUrl && (
                                        <div className="rounded-xl overflow-hidden border border-gray-200">
                                            <img 
                                                src={toFileUrl(modalData.imageUrl)} 
                                                alt="Announcement" 
                                                className="w-full h-auto object-contain"
                                            />
                                        </div>
                                    )}

                                    {modalData.videoUrl && (
                                        <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-900">
                                            <video 
                                                controls 
                                                className="w-full h-auto"
                                                src={toFileUrl(modalData.videoUrl)}
                                            >
                                                Your browser does not support the video tag.
                                            </video>
                                        </div>
                                    )}

                                    {modalData.fileUrl && (
                                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <FileIcon size={24} className="text-blue-600" />
                                                    <div>
                                                        <p className="font-semibold text-gray-900 text-sm">{modalData.fileName}</p>
                                                        <p className="text-xs text-gray-500">Attached document</p>
                                                    </div>
                                                </div>
                                                <a 
                                                    href={toFileUrl(modalData.fileUrl)} 
                                                    download={modalData.fileName}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                                                >
                                                    <Download size={16} />
                                                    Download
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-4 flex gap-2 border-t">
                                        <button 
                                            onClick={() => { closeModal(); openModal('editAnnouncement', modalData); }}
                                            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Edit2 size={16} /> Edit
                                        </button>
                                        <button 
                                            onClick={() => { closeModal(); openModal('deleteAnnouncement', modalData); }}
                                            className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Trash2 size={16} /> Delete
                                        </button>
                                    </div>
                                </div>
                            )}
                        </Modal>

                        {/* Delete Announcement Confirmation Modal */}
                        <Modal isOpen={modalType === 'deleteAnnouncement'} onClose={closeModal} title="Delete Announcement" maxWidth="max-w-md">
                            <div className="space-y-4">
                                <p className="text-gray-600">Are you sure you want to delete this announcement? This action cannot be undone.</p>
                                {modalData && (
                                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                        <p className="font-semibold text-gray-900">{modalData.title}</p>
                                    </div>
                                )}
                                <div className="flex gap-3 pt-2">
                                    <button 
                                        onClick={closeModal} 
                                        className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleDeleteAnnouncement}
                                        disabled={actionLoading}
                                        className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                                    >
                                        {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </Modal>

                        {/* Success/Info Modal */}
                        {successModal.open && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                                <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setSuccessModal({ ...successModal, open: false })}></div>
                                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
                                    <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                        <h3 className="font-bold text-lg text-gray-800">{successModal.title}</h3>
                                        <button onClick={() => setSuccessModal({ ...successModal, open: false })} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full">
                                            <X size={20}/>
                                        </button>
                                    </div>
                                    <div className="p-6">
                                        <p className="text-gray-700">{successModal.message}</p>
                                        <div className="flex justify-end mt-6">
                                            <button onClick={() => setSuccessModal({ ...successModal, open: false })} className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-green-700">OK</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
            {/* Existing Modals remain unchanged in logic but need to ensure correct closing tags */}
            {/* Logout Modal */}
            <Modal isOpen={modalType === 'logout'} onClose={closeModal} title="Confirm Sign Out" maxWidth="max-w-sm">
                <div className="text-center pt-2">
                    <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <LogOut className="text-red-500" size={36} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Leave?</h3>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        You are about to sign out of the admin portal. Your session will be terminated securely.
                    </p>
                    <div className="flex gap-3">
                        <button onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all hover:shadow-sm">Cancel</button>
                        <button onClick={onLogout} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all shadow-lg shadow-red-200 hover:shadow-red-300 transform active:scale-[0.98]">Sign Out</button>
                    </div>
                </div>
            </Modal>
            
            {/* Create Project Modal */}
            <Modal isOpen={modalType === 'create-project'} onClose={closeModal} title="Create New Project" maxWidth="max-w-lg">
                <form onSubmit={handleCreateProject} className="space-y-5">
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Project Title</label>
                        <input name="title" required className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" placeholder="e.g. Community Center Renovation" />
                    </div>
                    
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Category</label>
                        <select name="category" className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white">
                            {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Planned Start Date</label>
                            <input name="timelineStart" type="date" className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Planned End Date</label>
                            <input name="timelineEnd" type="date" className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" />
                        </div>
                    </div>

                    {/* Report Milestones Section */}
                    <div className="space-y-2 p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-gray-700">Report Submission Milestones</label>
                            <button
                                type="button"
                                onClick={() => setReportMilestones([...reportMilestones, { id: `ms-${Date.now()}`, date: '', description: '' }])}
                                className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-all"
                            >
                                <Plus size={14} /> Add Milestone
                            </button>
                        </div>
                        <p className="text-xs text-gray-600">Set deadlines and requirements for project reports</p>
                        {reportMilestones.length > 0 && (
                            <div className="space-y-3 mt-2">
                                {reportMilestones.map((milestone, index) => (
                                    <div key={milestone.id || index} className="bg-white p-3 rounded-lg border border-blue-200 space-y-2">
                                        <div className="flex gap-2 items-start">
                                            <div className="flex-1 space-y-2">
                                                <input
                                                    type="date"
                                                    value={milestone.date || ''}
                                                    onChange={(e) => {
                                                        const updated = [...reportMilestones];
                                                        updated[index] = { ...updated[index], date: e.target.value };
                                                        setReportMilestones(updated);
                                                    }}
                                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white text-sm"
                                                    placeholder="Select date"
                                                />
                                                <input
                                                    type="text"
                                                    value={milestone.description || ''}
                                                    onChange={(e) => {
                                                        const updated = [...reportMilestones];
                                                        updated[index] = { ...updated[index], description: e.target.value };
                                                        setReportMilestones(updated);
                                                    }}
                                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white text-sm"
                                                    placeholder="e.g., Initial Progress Report, Mid-term Review..."
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setReportMilestones(reportMilestones.filter((_, i) => i !== index))}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Project Description</label>
                        <textarea name="description" required rows={4} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" placeholder="Describe the project objectives, expected deliverables, and community impact..." />
                    </div>

                    <div className="pt-2 flex gap-3">
                        <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                            Create Project
                        </button>
                    </div>
                </form>
            </Modal>
             {/* Edit Project Modal */}
            <Modal isOpen={modalType === 'project'} onClose={closeModal} title="Manage Project" maxWidth="max-w-2xl">
                 <form onSubmit={handleSaveProject} className="space-y-6">
                    <div className="flex justify-between items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Project Status</label>
                            <select 
                                name="status" 
                                defaultValue={modalData?.status}
                                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2.5 outline-none font-medium"
                            >
                                {statuses.filter(s => s !== 'All').map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Title</label>
                        <input name="title" defaultValue={modalData?.title} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Planned Start Date</label>
                            <input
                                name="timelineStart"
                                type="date"
                                defaultValue={(modalData as any)?.timelineStart || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Planned End Date</label>
                            <input
                                name="timelineEnd"
                                type="date"
                                defaultValue={(modalData as any)?.timelineEnd || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                            />
                        </div>
                    </div>

                    {/* Report Milestones Section */}
                    <div className="space-y-2 p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-gray-700">Report Submission Milestones</label>
                            <button
                                type="button"
                                onClick={() => setReportMilestones([...reportMilestones, { id: `ms-${Date.now()}`, date: '', description: '' }])}
                                className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-all"
                            >
                                <Plus size={14} /> Add Milestone
                            </button>
                        </div>
                        <p className="text-xs text-gray-600">Set deadlines and requirements for project reports</p>
                        {reportMilestones.length > 0 && (
                            <div className="space-y-3 mt-2">
                                {reportMilestones.map((milestone, index) => (
                                    <div key={milestone.id || index} className="bg-white p-3 rounded-lg border border-blue-200 space-y-2">
                                        <div className="flex gap-2 items-start">
                                            <div className="flex-1 space-y-2">
                                                <input
                                                    type="date"
                                                    value={milestone.date || ''}
                                                    onChange={(e) => {
                                                        const updated = [...reportMilestones];
                                                        updated[index] = { ...updated[index], date: e.target.value };
                                                        setReportMilestones(updated);
                                                    }}
                                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white text-sm"
                                                    placeholder="Select date"
                                                />
                                                <input
                                                    type="text"
                                                    value={milestone.description || ''}
                                                    onChange={(e) => {
                                                        const updated = [...reportMilestones];
                                                        updated[index] = { ...updated[index], description: e.target.value };
                                                        setReportMilestones(updated);
                                                    }}
                                                    className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white text-sm"
                                                    placeholder="e.g., Initial Progress Report, Mid-term Review..."
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setReportMilestones(reportMilestones.filter((_, i) => i !== index))}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-gray-100">
                        <button 
                            type="button" 
                            onClick={() => {
                                if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
                                    handleDeleteProject(modalData?.id);
                                }
                            }}
                            className="px-6 py-3 border border-red-200 rounded-xl text-red-600 font-semibold hover:bg-red-50 transition-all flex items-center gap-2"
                        >
                            <Trash2 size={18} /> Delete
                        </button>
                        <button type="button" onClick={closeModal} className="px-6 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                            Save Changes
                        </button>
                    </div>
                 </form>
            </Modal>

            {/* Create Report Modal */}
            <Modal isOpen={modalType === 'createReport'} onClose={closeModal} title="Create New Report" maxWidth="max-w-4xl">
                <form onSubmit={handleCreateReport} className="space-y-6">
                    {/* Basic Information Section */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Basic Information</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Select Project *</label>
                                <select 
                                    name="reportProject" 
                                    required 
                                    onChange={(e) => {
                                        const selectedProject = projects.find(p => String(p.id) === e.target.value);
                                        console.log('Selected project:', selectedProject, 'Milestones:', selectedProject?.reportMilestones);
                                        setModalData({ ...(modalData || {}), selectedProjectMilestones: selectedProject?.reportMilestones || [] });
                                    }}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                >
                                    <option value="">Choose a project...</option>
                                    {projects.filter(p => p.status === 'Active').map(project => (
                                        <option key={project.id} value={project.id}>{project.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">
                                    📅 Report Milestone <span className="text-xs text-gray-500">(Optional)</span>
                                </label>
                                <select 
                                    name="reportMilestone" 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                    disabled={!modalData?.selectedProjectMilestones || modalData.selectedProjectMilestones.length === 0}
                                >
                                    <option value="">No specific milestone</option>
                                    {modalData?.selectedProjectMilestones?.map((milestone: ProjectMilestone) => (
                                        <option key={milestone.id} value={milestone.id}>
                                            {new Date(milestone.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            {milestone.description && ` - ${milestone.description}`}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-1">Link this report to a project milestone</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Report Type</label>
                                <select 
                                    name="reportType" 
                                    defaultValue="General"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                >
                                    <option value="General">General</option>
                                    <option value="Progress Update">Progress Update</option>
                                    <option value="Milestone">Milestone</option>
                                    <option value="Financial">Financial</option>
                                    <option value="Issue/Risk">Issue/Risk</option>
                                    <option value="Completion">Completion</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Report Title *</label>
                            <input 
                                name="reportTitle" 
                                required 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="e.g. Phase 1 Completion Update" 
                            />
                        </div>
                        
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Description *</label>
                            <textarea 
                                name="reportDescription" 
                                required 
                                rows={4} 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Describe the project update or announcement..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Priority</label>
                                <select 
                                    name="priority" 
                                    defaultValue="Medium"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Tags</label>
                                <input 
                                    name="tags" 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="e.g. infrastructure, milestone, urgent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Progress & Timeline Section */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Progress & Timeline</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Progress %</label>
                                <input 
                                    name="progressPercentage" 
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="0"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Period Start</label>
                                <input 
                                    name="reportPeriodStart" 
                                    type="date"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Period End</label>
                                <input 
                                    name="reportPeriodEnd" 
                                    type="date"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Financial Information Section */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Financial Information</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Budget Allocated (₱)</label>
                                <input 
                                    name="budgetAllocated" 
                                    type="number"
                                    step="0.01"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Budget Used (₱)</label>
                                <input 
                                    name="budgetUsed" 
                                    type="number"
                                    step="0.01"
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Expenditure Details</label>
                            <textarea 
                                name="expenditureDetails" 
                                rows={3} 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Detailed breakdown of expenses..."
                            />
                        </div>
                    </div>

                    {/* Achievements & Milestones */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Achievements & Milestones</h4>
                        
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Achievements</label>
                            <textarea 
                                name="achievements" 
                                rows={3} 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Key accomplishments during this period..."
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Milestones Reached</label>
                            <textarea 
                                name="milestonesReached" 
                                rows={2} 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Specific milestones completed..."
                            />
                        </div>
                    </div>

                    {/* Challenges & Plans */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Challenges & Future Plans</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Challenges</label>
                                <textarea 
                                    name="challenges" 
                                    rows={3} 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Problems encountered..."
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Risks Identified</label>
                                <textarea 
                                    name="risksIdentified" 
                                    rows={3} 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Potential risks..."
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Mitigation Actions</label>
                            <textarea 
                                name="mitigationActions" 
                                rows={2} 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Actions taken to address issues..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Next Steps</label>
                                <textarea 
                                    name="nextSteps" 
                                    rows={3} 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Planned activities..."
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Recommendations</label>
                                <textarea 
                                    name="recommendations" 
                                    rows={3} 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Suggestions for improvement..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location & Team */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Location & Team</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Location</label>
                                <input 
                                    name="location" 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="e.g. Barangay San Juan, Calapan City"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Beneficiaries</label>
                                <input 
                                    name="beneficiaries" 
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="e.g. 150 families"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Team Members</label>
                            <input 
                                name="teamMembers" 
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="e.g. Juan Dela Cruz, Maria Santos, Pedro Reyes"
                            />
                        </div>
                    </div>

                    {/* Media */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Media</h4>
                        
                        {/* Primary Image */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <ImageIcon size={16} className="text-gray-500" /> Primary Report Image (Optional)
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={(e) => setReportImageFile(e.target.files ? e.target.files[0] : null)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center">
                                    {reportImageFile ? (
                                        <>
                                            <ImageIcon className="text-primary mb-2" size={32} />
                                            <span className="text-sm font-medium text-gray-900">{reportImageFile.name}</span>
                                            <span className="text-xs text-gray-500 mt-1">{(reportImageFile.size / 1024).toFixed(1)} KB</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-sm text-gray-600 font-medium">Click to upload primary image</span>
                                            <span className="text-xs text-gray-400 mt-1">JPG, PNG (Max 5MB)</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Additional Images */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <ImageIcon size={16} className="text-gray-500" /> Additional Images (Optional, max 10)
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => {
                                        if (e.target.files) {
                                            const filesArray = Array.from(e.target.files).slice(0, 10);
                                            setReportAdditionalImages(filesArray);
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center">
                                    {reportAdditionalImages.length > 0 ? (
                                        <>
                                            <ImageIcon className="text-primary mb-2" size={32} />
                                            <span className="text-sm font-medium text-gray-900">{reportAdditionalImages.length} image(s) selected</span>
                                            <div className="text-xs text-gray-500 mt-2 max-w-md">
                                                {reportAdditionalImages.map((f, i) => (
                                                    <div key={i}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-sm text-gray-600 font-medium">Click to upload additional images</span>
                                            <span className="text-xs text-gray-400 mt-1">JPG, PNG (Max 10 files, 5MB each)</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Videos */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <Upload size={16} className="text-gray-500" /> Videos (Optional, max 5)
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input 
                                    type="file" 
                                    accept="video/*"
                                    multiple
                                    onChange={(e) => {
                                        if (e.target.files) {
                                            const filesArray = Array.from(e.target.files).slice(0, 5);
                                            setReportVideos(filesArray);
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center">
                                    {reportVideos.length > 0 ? (
                                        <>
                                            <Upload className="text-primary mb-2" size={32} />
                                            <span className="text-sm font-medium text-gray-900">{reportVideos.length} video(s) selected</span>
                                            <div className="text-xs text-gray-500 mt-2 max-w-md">
                                                {reportVideos.map((f, i) => (
                                                    <div key={i}>{f.name} ({(f.size / 1024 / 1024).toFixed(1)} MB)</div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-sm text-gray-600 font-medium">Click to upload videos</span>
                                            <span className="text-xs text-gray-400 mt-1">MP4, MOV, AVI (Max 5 files, 50MB each)</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 flex gap-3 border-t">
                        <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                            Create Report
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Edit Report Modal */}
            <Modal isOpen={modalType === 'editReport'} onClose={closeModal} title="Edit Report" maxWidth="max-w-4xl">
                <form onSubmit={handleUpdateReport} className="space-y-6">
                    {/* Basic Information Section */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Basic Information</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Select Project *</label>
                                <select 
                                    name="reportProject" 
                                    required 
                                    defaultValue={modalData?.projectId || ''}
                                    onChange={(e) => {
                                        const selectedProject = projects.find(p => String(p.id) === e.target.value);
                                        console.log('Selected project:', selectedProject, 'Milestones:', selectedProject?.reportMilestones);
                                        setModalData({ ...(modalData || {}), projectId: e.target.value, selectedProjectMilestones: selectedProject?.reportMilestones || [] });
                                    }}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                >
                                    <option value="">Choose a project...</option>
                                    {projects.filter(p => p.status === 'Active').map(project => (
                                        <option key={project.id} value={project.id}>{project.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">
                                    📅 Report Milestone <span className="text-xs text-gray-500">(Optional)</span>
                                </label>
                                <select 
                                    name="reportMilestone" 
                                    defaultValue={modalData?.milestoneId || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                    disabled={!modalData?.selectedProjectMilestones || modalData.selectedProjectMilestones.length === 0}
                                >
                                    <option value="">No specific milestone</option>
                                    {modalData?.selectedProjectMilestones?.map((milestone: ProjectMilestone) => (
                                        <option key={milestone.id} value={milestone.id}>
                                            {new Date(milestone.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            {milestone.description && ` - ${milestone.description}`}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-1">Link this report to a project milestone</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Report Type</label>
                                <select 
                                    name="reportType" 
                                    defaultValue={modalData?.reportType || 'General'}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                >
                                    <option value="General">General</option>
                                    <option value="Progress Update">Progress Update</option>
                                    <option value="Milestone">Milestone</option>
                                    <option value="Financial">Financial</option>
                                    <option value="Issue/Risk">Issue/Risk</option>
                                    <option value="Completion">Completion</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Report Title *</label>
                            <input 
                                name="reportTitle" 
                                required 
                                defaultValue={modalData?.title || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="e.g. Phase 1 Completion Update" 
                            />
                        </div>
                        
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Description *</label>
                            <textarea 
                                name="reportDescription" 
                                required 
                                rows={4} 
                                defaultValue={modalData?.description || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Describe the project update or announcement..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Priority</label>
                                <select 
                                    name="priority" 
                                    defaultValue={modalData?.priority || 'Medium'}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Tags</label>
                                <input 
                                    name="tags" 
                                    defaultValue={modalData?.tags || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="e.g. infrastructure, milestone, urgent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Progress & Timeline Section */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Progress & Timeline</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Progress %</label>
                                <input 
                                    name="progressPercentage" 
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    defaultValue={modalData?.progressPercentage || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="0"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Period Start</label>
                                <input 
                                    name="reportPeriodStart" 
                                    type="date"
                                    defaultValue={modalData?.reportPeriodStart ? new Date(modalData.reportPeriodStart).toISOString().split('T')[0] : ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Period End</label>
                                <input 
                                    name="reportPeriodEnd" 
                                    type="date"
                                    defaultValue={modalData?.reportPeriodEnd ? new Date(modalData.reportPeriodEnd).toISOString().split('T')[0] : ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Financial Information Section */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Financial Information</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Budget Allocated (₱)</label>
                                <input 
                                    name="budgetAllocated" 
                                    type="number"
                                    step="0.01"
                                    defaultValue={modalData?.budgetAllocated || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Budget Used (₱)</label>
                                <input 
                                    name="budgetUsed" 
                                    type="number"
                                    step="0.01"
                                    defaultValue={modalData?.budgetUsed || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Expenditure Details</label>
                            <textarea 
                                name="expenditureDetails" 
                                rows={3} 
                                defaultValue={modalData?.expenditureDetails || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Detailed breakdown of expenses..."
                            />
                        </div>
                    </div>

                    {/* Achievements & Milestones */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Achievements & Milestones</h4>
                        
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Achievements</label>
                            <textarea 
                                name="achievements" 
                                rows={3} 
                                defaultValue={modalData?.achievements || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Key accomplishments during this period..."
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Milestones Reached</label>
                            <textarea 
                                name="milestonesReached" 
                                rows={2} 
                                defaultValue={modalData?.milestonesReached || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Specific milestones completed..."
                            />
                        </div>
                    </div>

                    {/* Challenges & Plans */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Challenges & Future Plans</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Challenges</label>
                                <textarea 
                                    name="challenges" 
                                    rows={3} 
                                    defaultValue={modalData?.challenges || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Problems encountered..."
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Risks Identified</label>
                                <textarea 
                                    name="risksIdentified" 
                                    rows={3} 
                                    defaultValue={modalData?.risksIdentified || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Potential risks..."
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Mitigation Actions</label>
                            <textarea 
                                name="mitigationActions" 
                                rows={2} 
                                defaultValue={modalData?.mitigationActions || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="Actions taken to address issues..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Next Steps</label>
                                <textarea 
                                    name="nextSteps" 
                                    rows={3} 
                                    defaultValue={modalData?.nextSteps || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Planned activities..."
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Recommendations</label>
                                <textarea 
                                    name="recommendations" 
                                    rows={3} 
                                    defaultValue={modalData?.recommendations || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="Suggestions for improvement..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location & Team */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Location & Team</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Location</label>
                                <input 
                                    name="location" 
                                    defaultValue={modalData?.location || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="e.g. Barangay San Juan, Calapan City"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-700">Beneficiaries</label>
                                <input 
                                    name="beneficiaries" 
                                    defaultValue={modalData?.beneficiaries || ''}
                                    className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                    placeholder="e.g. 150 families"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Team Members</label>
                            <input 
                                name="teamMembers" 
                                defaultValue={modalData?.teamMembers || ''}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" 
                                placeholder="e.g. Juan Dela Cruz, Maria Santos, Pedro Reyes"
                            />
                        </div>
                    </div>

                    {/* Media */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 border-b pb-2">Media</h4>
                        
                        {/* Primary Image */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <ImageIcon size={16} className="text-gray-500" /> Primary Report Image {modalData?.imageUrl && '(Change to update)'}
                            </label>
                            {modalData?.imageUrl && (
                                <div className="mb-2 p-2 bg-gray-50 rounded border border-gray-200">
                                    <p className="text-xs text-gray-600">Current: <span className="font-medium">{modalData.imageUrl}</span></p>
                                </div>
                            )}
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={(e) => setReportImageFile(e.target.files ? e.target.files[0] : null)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center">
                                    {reportImageFile ? (
                                        <>
                                            <ImageIcon className="text-primary mb-2" size={32} />
                                            <span className="text-sm font-medium text-gray-900">{reportImageFile.name}</span>
                                            <span className="text-xs text-gray-500 mt-1">{(reportImageFile.size / 1024).toFixed(1)} KB</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-sm text-gray-600 font-medium">Click to upload new primary image</span>
                                            <span className="text-xs text-gray-400 mt-1">JPG, PNG (Max 5MB)</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Additional Images */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <ImageIcon size={16} className="text-gray-500" /> Additional Images (Optional, max 10)
                            </label>
                            {modalData?.additionalImages && (
                                <div className="mb-2 p-2 bg-gray-50 rounded border border-gray-200">
                                    <p className="text-xs text-gray-600">Current images: {JSON.parse(modalData.additionalImages || '[]').length}</p>
                                </div>
                            )}
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input 
                                    type="file" 
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => {
                                        if (e.target.files) {
                                            const filesArray = Array.from(e.target.files).slice(0, 10);
                                            setReportAdditionalImages(filesArray);
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center">
                                    {reportAdditionalImages.length > 0 ? (
                                        <>
                                            <ImageIcon className="text-primary mb-2" size={32} />
                                            <span className="text-sm font-medium text-gray-900">{reportAdditionalImages.length} new image(s) selected</span>
                                            <div className="text-xs text-gray-500 mt-2 max-w-md">
                                                {reportAdditionalImages.map((f, i) => (
                                                    <div key={i}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-sm text-gray-600 font-medium">Click to add more images</span>
                                            <span className="text-xs text-gray-400 mt-1">JPG, PNG (Max 10 files, 5MB each)</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Videos */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                <Upload size={16} className="text-gray-500" /> Videos (Optional, max 5)
                            </label>
                            {modalData?.videos && (
                                <div className="mb-2 p-2 bg-gray-50 rounded border border-gray-200">
                                    <p className="text-xs text-gray-600">Current videos: {JSON.parse(modalData.videos || '[]').length}</p>
                                </div>
                            )}
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                                <input 
                                    type="file" 
                                    accept="video/*"
                                    multiple
                                    onChange={(e) => {
                                        if (e.target.files) {
                                            const filesArray = Array.from(e.target.files).slice(0, 5);
                                            setReportVideos(filesArray);
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="flex flex-col items-center">
                                    {reportVideos.length > 0 ? (
                                        <>
                                            <Upload className="text-primary mb-2" size={32} />
                                            <span className="text-sm font-medium text-gray-900">{reportVideos.length} new video(s) selected</span>
                                            <div className="text-xs text-gray-500 mt-2 max-w-md">
                                                {reportVideos.map((f, i) => (
                                                    <div key={i}>{f.name} ({(f.size / 1024 / 1024).toFixed(1)} MB)</div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-sm text-gray-600 font-medium">Click to add videos</span>
                                            <span className="text-xs text-gray-400 mt-1">MP4, MOV, AVI (Max 5 files, 50MB each)</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 flex gap-3 border-t">
                        <button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                        <button 
                            type="submit" 
                            disabled={actionLoading}
                            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                            Update Report
                        </button>
                    </div>
                </form>
            </Modal>

            {/* View Report Modal */}
            <Modal isOpen={modalType === 'viewReport'} onClose={closeModal} title="Report Details" maxWidth="max-w-2xl">
                {modalData && (
                    <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                    {modalData.reportType && (
                                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                                            {modalData.reportType}
                                        </span>
                                    )}
                                    {modalData.priority && modalData.priority !== 'Medium' && (
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                            modalData.priority === 'Critical' ? 'bg-red-100 text-red-700' :
                                            modalData.priority === 'High' ? 'bg-orange-100 text-orange-700' :
                                            'bg-gray-100 text-gray-700'
                                        }`}>
                                            {modalData.priority} Priority
                                        </span>
                                    )}
                                </div>
                                <h2 className="font-bold text-2xl text-gray-900 mb-2">{modalData.title}</h2>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium inline-flex items-center gap-1">
                                        <Sprout size={14} />
                                        {modalData.Project?.title || 'Project'}
                                    </span>
                                    <span className="text-sm text-gray-500 flex items-center gap-1">
                                        <UserIcon size={14} />
                                        By {modalData.User?.name || 'Unknown'}
                                    </span>
                                    <span className="text-sm text-gray-500 flex items-center gap-1">
                                        <Calendar size={14} />
                                        {new Date(modalData.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Image */}
                        {modalData.imageUrl && (
                            <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center">
                                <img 
                                    src={toFileUrl(modalData.imageUrl)} 
                                    alt="Report Image" 
                                    className="w-full h-80 object-contain"
                                />
                            </div>
                        )}

                        {/* Additional Images */}
                        {modalData.additionalImages && JSON.parse(modalData.additionalImages).length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900 text-sm">Additional Images</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {JSON.parse(modalData.additionalImages).map((imageUrl: string, i: number) => (
                                        <div key={i} className="rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center h-40">
                                            <img 
                                                src={toFileUrl(imageUrl)} 
                                                alt={`Additional Image ${i + 1}`} 
                                                className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                                                onClick={() => window.open(toFileUrl(imageUrl), '_blank')}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Videos */}
                        {modalData.videos && JSON.parse(modalData.videos).length > 0 && (
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900 text-sm">Videos</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {JSON.parse(modalData.videos).map((videoUrl: string, i: number) => (
                                        <div key={i} className="rounded-lg overflow-hidden border border-gray-200 bg-gray-900">
                                            <video 
                                                controls 
                                                className="w-full h-60 object-contain"
                                                src={toFileUrl(videoUrl)}
                                            >
                                                Your browser does not support the video tag.
                                            </video>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        <div className="space-y-2">
                            <h3 className="font-semibold text-gray-900 text-lg">Description</h3>
                            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{modalData.description}</p>
                        </div>

                        {/* Single Column Layout for Main Content */}
                        <div className="grid grid-cols-1 gap-4">
                            {/* Left Column */}
                            <div className="space-y-4">
                                {/* Progress & Timeline */}
                                {(modalData.progressPercentage || modalData.reportPeriodStart || modalData.reportPeriodEnd) && (
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-900 border-b pb-1 text-sm">Progress & Timeline</h3>
                                        <div className="grid grid-cols-3 gap-2">
                                            {modalData.progressPercentage && (
                                                <div className="bg-gray-50 p-3 rounded-lg">
                                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Progress</p>
                                                    <p className="text-xl font-bold text-primary">{modalData.progressPercentage}%</p>
                                                </div>
                                            )}
                                            {modalData.reportPeriodStart && (
                                                <div className="bg-gray-50 p-3 rounded-lg">
                                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Start</p>
                                                    <p className="text-xs font-semibold text-gray-900">{new Date(modalData.reportPeriodStart).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}</p>
                                                </div>
                                            )}
                                            {modalData.reportPeriodEnd && (
                                                <div className="bg-gray-50 p-3 rounded-lg">
                                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">End</p>
                                                    <p className="text-xs font-semibold text-gray-900">{new Date(modalData.reportPeriodEnd).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Financial Information */}
                                {(modalData.budgetAllocated || modalData.budgetUsed || modalData.expenditureDetails) && (
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-900 border-b pb-1 text-sm">Financial</h3>
                                        <div className="grid grid-cols-2 gap-2">
                                            {modalData.budgetAllocated && (
                                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                                    <p className="text-xs text-blue-600 uppercase font-semibold mb-1">Allocated</p>
                                                    <p className="text-sm font-bold text-blue-900">₱{Number(modalData.budgetAllocated).toLocaleString()}</p>
                                                </div>
                                            )}
                                            {modalData.budgetUsed && (
                                                <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                                                    <p className="text-xs text-green-600 uppercase font-semibold mb-1">Used</p>
                                                    <p className="text-sm font-bold text-green-900">₱{Number(modalData.budgetUsed).toLocaleString()}</p>
                                                </div>
                                            )}
                                        </div>
                                        {modalData.expenditureDetails && (
                                            <div className="bg-gray-50 p-2 rounded-lg mt-2">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">Details</p>
                                                <p className="text-xs text-gray-600 line-clamp-3">{modalData.expenditureDetails}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Achievements & Milestones */}
                                {(modalData.achievements || modalData.milestonesReached) && (
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-900 border-b pb-1 text-sm">Achievements</h3>
                                        {modalData.achievements && (
                                            <div className="bg-green-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">✨ Completed</p>
                                                <p className="text-xs text-gray-600 line-clamp-3">{modalData.achievements}</p>
                                            </div>
                                        )}
                                        {modalData.milestonesReached && (
                                            <div className="bg-blue-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">🎯 Milestones</p>
                                                <p className="text-xs text-gray-600 line-clamp-2">{modalData.milestonesReached}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Location & Team */}
                                {(modalData.location || modalData.beneficiaries || modalData.teamMembers) && (
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-900 border-b pb-1 text-sm">Location & Team</h3>
                                        <div className="space-y-2">
                                            {modalData.location && (
                                                <div className="bg-gray-50 p-2 rounded-lg">
                                                    <p className="text-xs text-gray-500 font-semibold mb-1">📍 Location</p>
                                                    <p className="text-xs font-semibold text-gray-900">{modalData.location}</p>
                                                </div>
                                            )}
                                            {modalData.beneficiaries && (
                                                <div className="bg-gray-50 p-2 rounded-lg">
                                                    <p className="text-xs text-gray-500 font-semibold mb-1">👥 Beneficiaries</p>
                                                    <p className="text-xs font-semibold text-gray-900">{modalData.beneficiaries}</p>
                                                </div>
                                            )}
                                            {modalData.teamMembers && (
                                                <div className="bg-gray-50 p-2 rounded-lg">
                                                    <p className="text-xs text-gray-500 font-semibold mb-1">👷 Team</p>
                                                    <p className="text-xs font-semibold text-gray-900 line-clamp-2">{modalData.teamMembers}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">

                                {/* Challenges & Risks */}
                                {(modalData.challenges || modalData.risksIdentified || modalData.mitigationActions) && (
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-900 border-b pb-1 text-sm">Challenges & Risks</h3>
                                        {modalData.challenges && (
                                            <div className="bg-yellow-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">⚠️ Challenges</p>
                                                <p className="text-xs text-gray-600 line-clamp-3">{modalData.challenges}</p>
                                            </div>
                                        )}
                                        {modalData.risksIdentified && (
                                            <div className="bg-red-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">🚨 Risks</p>
                                                <p className="text-xs text-gray-600 line-clamp-2">{modalData.risksIdentified}</p>
                                            </div>
                                        )}
                                        {modalData.mitigationActions && (
                                            <div className="bg-gray-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">🛡️ Mitigation</p>
                                                <p className="text-xs text-gray-600 line-clamp-2">{modalData.mitigationActions}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Future Plans */}
                                {(modalData.nextSteps || modalData.recommendations) && (
                                    <div className="space-y-2">
                                        <h3 className="font-semibold text-gray-900 border-b pb-1 text-sm">Future Plans</h3>
                                        {modalData.nextSteps && (
                                            <div className="bg-blue-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">📋 Next Steps</p>
                                                <p className="text-xs text-gray-600 line-clamp-3">{modalData.nextSteps}</p>
                                            </div>
                                        )}
                                        {modalData.recommendations && (
                                            <div className="bg-purple-50 p-2 rounded-lg">
                                                <p className="text-xs font-semibold text-gray-700 mb-1">💡 Recommendations</p>
                                                <p className="text-xs text-gray-600 line-clamp-3">{modalData.recommendations}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Tags */}
                        {modalData.tags && (
                            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-gray-100">
                                <span className="text-xs text-gray-500 font-semibold">Tags:</span>
                                {modalData.tags.split(',').map((tag: string, i: number) => (
                                    <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                                        {tag.trim()}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-3 border-t border-gray-200">
                            <button 
                                onClick={() => { closeModal(); openModal('editReport', modalData); }}
                                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                            >
                                <Edit2 size={16} /> Edit
                            </button>
                            <button 
                                onClick={() => { closeModal(); openModal('deleteReport', modalData); }}
                                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                            >
                                <Trash2 size={16} /> Delete
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Delete Report Confirmation Modal */}
            <Modal isOpen={modalType === 'deleteReport'} onClose={closeModal} title="Delete Report" maxWidth="max-w-md">
                <div className="space-y-4">
                    <p className="text-gray-600">Are you sure you want to delete this report? This action cannot be undone.</p>
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <h4 className="font-semibold text-gray-900">{modalData?.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{modalData?.description?.substring(0, 100)}...</p>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button 
                            type="button" 
                            onClick={closeModal} 
                            className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleDeleteReport}
                            disabled={actionLoading}
                            className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {actionLoading && <RefreshCw className="animate-spin" size={18} />}
                            <Trash2 size={18} /> Delete Report
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Member Actions Modal */}
             <Modal isOpen={modalType === 'member-actions'} onClose={closeModal} title="Manage Member" maxWidth="max-w-md">
                 <div className="space-y-6">
                     <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                         <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center text-lg font-bold text-gray-600 shadow-sm">
                             {modalData?.name?.charAt(0)}
                         </div>
                         <div>
                             <h4 className="font-bold text-gray-900">{modalData?.name}</h4>
                             <p className="text-sm text-gray-500">{modalData?.email}</p>
                         </div>
                     </div>

                     <form id="edit-member-form" onSubmit={handleUpdateMember} className="space-y-4">
                         <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Full Name</label>
                             <input name="name" defaultValue={modalData?.name} className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:border-primary outline-none bg-white" />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
                             <input name="email" defaultValue={modalData?.email} className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:border-primary outline-none bg-white" />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Role</label>
                             <select name="role" defaultValue={modalData?.role || 'MEMBER'} className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:border-primary outline-none bg-white">
                                 <option value="MEMBER">Member</option>
                                 <option value="ADMIN">Admin</option>
                                 <option value="MODERATOR">Moderator</option>
                             </select>
                         </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Capital Share</label>
                            <input 
                                name="capitalShare" 
                                type="number" 
                                step="0.01" 
                                min="0" 
                                defaultValue={modalData?.capitalShare || 0} 
                                className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:border-primary outline-none bg-white" 
                                placeholder="0.00"
                            />
                        </div>
                    </form>

                     <div className="grid grid-cols-2 gap-3 pt-2">
                         <button 
                            type="submit" 
                            form="edit-member-form"
                            disabled={actionLoading}
                            className="col-span-2 bg-primary text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-md flex justify-center items-center gap-2"
                         >
                            <Save size={18} /> Save Changes
                         </button>
                         <button 
                            onClick={handleSuspendMember}
                            disabled={actionLoading}
                            className={`py-3 rounded-xl font-semibold border transition-all flex justify-center items-center gap-2 ${
                                modalData?.status === 'Inactive' 
                                ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100' 
                                : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                            }`}
                         >
                            <Ban size={18} /> {modalData?.status === 'Inactive' ? 'Activate' : 'Suspend'}
                         </button>
                         <button 
                            onClick={handleDeleteMember}
                            disabled={actionLoading}
                            className="py-3 rounded-xl font-semibold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-all flex justify-center items-center gap-2"
                         >
                            <Trash2 size={18} /> Delete
                         </button>
                     </div>
                 </div>
            </Modal>
            
            {/* Delete Confirmation Modal */}
            <Modal isOpen={modalType === 'delete-confirmation'} onClose={closeModal} title="Confirm Deletion" maxWidth="max-w-sm">
                <div className="text-center pt-2">
                    <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-red-100">
                        <AlertOctagon className="text-red-600" size={36} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Member Account?</h3>
                    <p className="text-gray-500 mb-8 leading-relaxed text-sm">
                        Are you sure you want to permanently delete <span className="font-bold text-gray-800">{modalData?.name}</span>? This action cannot be undone and all associated data will be removed.
                    </p>
                    <div className="flex gap-3">
                        <button onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all hover:shadow-sm">Cancel</button>
                        <button 
                            onClick={confirmDeleteMember} 
                            disabled={actionLoading}
                            className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all shadow-lg shadow-red-200 hover:shadow-red-300 transform active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            {actionLoading && <RefreshCw className="animate-spin" size={16} />}
                            Delete
                        </button>
                    </div>
                </div>
            </Modal>

            {/* New/Edit FAQ Modal */}
            <Modal isOpen={modalType === 'faq-new' || modalType === 'faq-edit'} onClose={closeModal} title={modalType === 'faq-edit' ? 'Edit FAQ' : 'New FAQ'} maxWidth="max-w-lg">
                <FaqEditor
                    initial={modalData}
                    onClose={closeModal}
                    onSaved={() => {
                        setModalType(null);
                    }}
                />
            </Modal>
        </div>
    );
};

// --- FAQs Components ---
const FaqManager: React.FC<{ onEdit: (f: any) => void }> = ({ onEdit }) => {
    const [items, setItems] = React.useState<Array<{ id: number; question: string; answer: string; keywords: string[] }>>([]);
    const [loading, setLoading] = React.useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const rows = await api.getFaqs();
            setItems(rows || []);
        } catch (e) {
            console.error('Failed to load FAQs', e);
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => { load(); }, []);

    const onDelete = async (id: number) => {
        if (!confirm('Delete this FAQ?')) return;
        try { await api.deleteFaq(id); await load(); } catch (e) { console.error(e); }
    };

    return (
        <div>
            {loading ? (
                <div className="text-gray-500">Loading FAQs...</div>
            ) : items.length === 0 ? (
                <div className="text-gray-500">No FAQs yet. Click "New FAQ" to add one.</div>
            ) : (
                <div className="space-y-3">
                    {items.map(f => (
                        <div key={f.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50 flex flex-col gap-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-semibold text-gray-900">{f.question}</h4>
                                    <p className="text-sm text-gray-600">{f.answer}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        className="px-3 py-1 text-sm rounded-lg border border-gray-300 hover:bg-gray-100"
                                        onClick={() => onEdit(f)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        className="px-3 py-1 text-sm rounded-lg border border-red-300 text-red-700 hover:bg-red-50"
                                        onClick={() => onDelete(f.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {(f.keywords || []).map((k, idx) => (
                                    <span key={idx} className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-200">{k}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const FaqEditor: React.FC<{ initial?: any; onSaved: () => void; onClose: () => void; }> = ({ initial, onSaved, onClose }) => {
    const [question, setQuestion] = React.useState<string>(initial?.question || '');
    const [answer, setAnswer] = React.useState<string>(initial?.answer || '');
    const [keywords, setKeywords] = React.useState<string[]>(initial?.keywords || []);
    const [newKeyword, setNewKeyword] = React.useState('');

    React.useEffect(() => {
        setQuestion(initial?.question || '');
        setAnswer(initial?.answer || '');
        setKeywords(initial?.keywords || []);
    }, [initial]);

    const addKeyword = () => {
        const k = newKeyword.trim();
        if (!k) return;
        setKeywords([...keywords, k]);
        setNewKeyword('');
    };

    const removeKeyword = (idx: number) => {
        const next = [...keywords];
        next.splice(idx, 1);
        setKeywords(next);
    };

    const save = async () => {
        try {
            const id = initial?.id;
            if (id != null) {
                await api.updateFaq(id, { question, answer, keywords });
            } else {
                await api.createFaq({ question, answer, keywords });
            }
            onSaved();
            onClose();
        } catch (e) {
            console.error(e);
            alert('Failed to save FAQ');
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                <input value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="FAQ question" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                <textarea rows={4} value={answer} onChange={(e) => setAnswer(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg" placeholder="FAQ answer" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Keywords</label>
                <div className="flex gap-2">
                    <input value={newKeyword} onChange={(e) => setNewKeyword(e.target.value)} className="flex-1 p-2 border border-gray-300 rounded-lg" placeholder="Add keyword" />
                    <button type="button" onClick={addKeyword} className="px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-100">Add</button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                    {keywords.map((k, idx) => (
                        <span key={idx} className="inline-flex items-center gap-2 text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-200">
                            {k}
                            <button type="button" onClick={() => removeKeyword(idx)} className="text-blue-700">×</button>
                        </span>
                    ))}
                </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-300">Cancel</button>
                <button type="button" onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white">Save</button>
            </div>
        </div>
    );
};