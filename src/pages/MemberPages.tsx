import React, { useState, useEffect } from 'react';
import { toFileUrl } from '../utils/url';
import { User, Project, Report, Settings, Announcement } from '../types';
import { LayoutDashboard, Sprout, User as UserIcon, LogOut, Upload, Activity, Timer, Construction, Image as ImageIcon, X, Plus, FileText, RefreshCw, CheckCircle, AlertTriangle, Mail, Calendar, Edit2, Save, Camera, Megaphone, ExternalLink, Wallet, Download, Bell, File as FileIcon } from 'lucide-react';
import { api } from '../services/apiService';

interface MemberProps {
    user: User;
    onLogout: () => void;
}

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

export const MemberDashboard: React.FC<MemberProps> = ({ user: initialUser, onLogout }) => {
    const [user, setUser] = useState(initialUser); // Local state to handle profile updates
    const [view, setView] = useState('announcements');
    const [projects, setProjects] = useState<Project[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<Settings | null>(null);

    // Modal State
    const [modalType, setModalType] = useState<string | null>(null);
    const [modalData, setModalData] = useState<any>(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Profile Edit State
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editForm, setEditForm] = useState({ name: user.name, email: user.email });
    const [profilePicFile, setProfilePicFile] = useState<File | null>(null);

    // Transaction State
    const [transactions, setTransactions] = useState<any[]>([]);
    const [transactionSuccess, setTransactionSuccess] = useState(false);
    const [amount, setAmount] = useState('');
    const [txTypeFilter, setTxTypeFilter] = useState<'All' | 'Deposit' | 'Withdrawal'>('All');
    const [txStatusFilter, setTxStatusFilter] = useState<'All' | 'Pending' | 'Completed' | 'Rejected'>('All');
    const [txSearch, setTxSearch] = useState('');

    // Proposal State
    const [proposalData, setProposalData] = useState({
        title: '',
        category: 'Agriculture',
        description: '',
        requiredFunding: '',
        timelineStart: '',
        timelineEnd: '',
        timelineNotes: ''
    });
    const [proposalFile, setProposalFile] = useState<File | null>(null);

    const categories = ['Agriculture', 'Infrastructure', 'Education', 'Technology'];

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [projectsData, reportsData, latestUser, settingsData, announcementsData] = await Promise.all([
                    api.getProjects(),
                    api.getReports(),
                    api.getUser(user.id.toString()),
                    api.getSettings(),
                    api.getAnnouncements()
                ]);
                setProjects(projectsData);
                setReports(reportsData);
                if (latestUser) setUser(latestUser);
                setSettings(settingsData);
                setAnnouncements(announcementsData || []);
            } catch (error) {
                console.error("Failed to fetch member data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user.id, view]);

    // Load transactions when capital view is active
    useEffect(() => {
        const fetchTransactions = async () => {
            if (view === 'capital') {
                try {
                    // TODO: Implement getUserTransactions API endpoint
                    // const data = await api.getUserTransactions(user.id);
                    // setTransactions(data);
                    
                    // For now, use empty array
                    setTransactions([]);
                } catch (error) {
                    console.error("Failed to fetch transactions", error);
                    setTransactions([]);
                }
            }
        };
        fetchTransactions();
    }, [view, user.id]);

    const handleOpenProject = (project: Project) => {
        setModalData(project);
        setModalType('project-details');
    };

    const openModal = (type: string, data?: any) => {
        setModalType(type);
        setModalData(data);
    };

    const closeModal = () => {
        setModalType(null);
        setModalData(null);
        setActionLoading(false);
        setTransactionSuccess(false);
        setAmount('');
        setProposalData({
            title: '',
            category: 'Agriculture',
            description: '',
            requiredFunding: '',
            timelineStart: '',
            timelineEnd: '',
            timelineNotes: ''
        });
        setProposalFile(null);
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            await api.updateUser(user.id, { name: editForm.name, email: editForm.email });
            
            if (profilePicFile) {
                const formData = new FormData();
                formData.append('profilePic', profilePicFile);
                const { url } = await api.uploadProfilePic(user.id, formData);
                setUser({ ...user, name: editForm.name, email: editForm.email, profilePic: url });
            } else {
                setUser({ ...user, name: editForm.name, email: editForm.email });
            }
            
            setIsEditingProfile(false);
        } catch (e) {
            console.error(e);
            alert("Failed to update profile");
        } finally {
            setActionLoading(false);
        }
    };

    const handleTransaction = async (type: 'Deposit' | 'Withdrawal') => {
        if (!amount || parseFloat(amount) <= 0) {
            alert('Please enter a valid amount');
            return;
        }
        
        setActionLoading(true);
        try {
            // TODO: Call API to create transaction when backend endpoint is ready
            // await api.createTransaction({ userId: user.id, type, amount: parseFloat(amount) });
            
            // For now, simulate success
            console.log(`${type} request for ₱${amount} submitted`);
            setTransactionSuccess(true);
            
            // Refresh transactions list if API exists
            // const data = await api.getUserTransactions(user.id);
            // setTransactions(data);
        } catch (error) {
            console.error(`Failed to submit ${type} request`, error);
            alert(`Failed to submit ${type} request. Please try again.`);
        } finally {
            setActionLoading(false);
        }
    };

    const handleSubmitProposal = async (e: React.FormEvent) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            // TODO: Call API to create project proposal when backend endpoint is ready
            // If file is attached, upload it first, then create proposal with file URL
            // let proposalUrl = null;
            // if (proposalFile) {
            //     const formData = new FormData();
            //     formData.append('proposalDoc', proposalFile);
            //     const { url } = await api.uploadProposalDocument(formData);
            //     proposalUrl = url;
            // }
            // await api.createProjectProposal({ 
            //     userId: user.id,
            //     title: proposalData.title,
            //     category: proposalData.category,
            //     description: proposalData.description,
            //     budget: proposalData.requiredFunding ? parseFloat(proposalData.requiredFunding) : null,
            //     timelineStart: proposalData.timelineStart || null,
            //     timelineEnd: proposalData.timelineEnd || null,
            //     timelineNotes: proposalData.timelineNotes || null,
            //     proposalUrl: proposalUrl
            // });
            
            // For now, simulate success
            console.log('Project proposal submitted:', proposalData, proposalFile ? `with file: ${proposalFile.name}` : 'no file');
            alert('Proposal submitted successfully! It will be reviewed by the board.');
            
            // Reset form
            setProposalData({
                title: '',
                category: 'Agriculture',
                description: '',
                requiredFunding: '',
                timelineStart: '',
                timelineEnd: '',
                timelineNotes: ''
            });
            setProposalFile(null);
            
            closeModal();
            
            // Refresh projects list
            const projectsData = await api.getProjects();
            setProjects(projectsData);
        } catch (error) {
            console.error('Failed to submit proposal', error);
            alert('Failed to submit proposal. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const activeProjects = projects.filter(p => p.status === 'Active');
    const votingProjects: Project[] = []; // TODO: Implement voting system and filter projects with 'Voting' status

    const SidebarItem = ({ id, icon: Icon, label }: any) => (
        <button 
            onClick={() => setView(id)}
            className={`w-full flex items-center space-x-3 px-6 py-4 transition-colors ${view === id ? 'bg-white/10 text-white border-r-4 border-white' : 'text-green-100 hover:bg-white/5'}`}
        >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </button>
    );

    if (loading) {
         return <div className="flex h-screen items-center justify-center bg-gray-100 text-green-800">
             <div className="flex flex-col items-center">
                <RefreshCw className="animate-spin h-8 w-8 text-primary mb-2" />
                <span>Loading Member Portal...</span>
             </div>
         </div>;
    }

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden font-sans relative">
            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-green-900 text-white z-30 flex items-center justify-center px-4 shadow-md">
                 <div className="flex items-center gap-2 font-bold text-lg">
                    {settings?.siteLogo ? (
                        <>
                            <img src={toFileUrl(settings.siteLogo)} alt={settings.siteName || 'MICACO'} className="h-8 object-contain" />
                            <span className="text-white">{settings.siteName || 'MICACO'}</span>
                        </>
                    ) : (
                        <><Sprout className="text-green-400"/> <span className="text-white">{settings?.siteName || 'MICACO'}</span></>
                    )}
                 </div>
            </div>

            {/* Sidebar - Desktop Only */}
            <aside className="hidden md:flex fixed inset-y-0 left-0 z-40 w-64 bg-green-900 flex-col shadow-xl md:relative">
                <div className="p-6 hidden md:block">
                    {settings?.siteLogo ? (
                        <div>
                            <img src={toFileUrl(settings.siteLogo)} alt={settings.siteName || 'MICACO'} className="h-10 object-contain mb-2" />
                            <h2 className="text-lg font-bold text-white">{settings.siteName || 'MICACO'}</h2>
                            <p className="text-xs text-green-300 mt-1">Member Portal</p>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
                                <Sprout className="text-green-400" size={24}/> {settings?.siteName || 'MICACO'}
                            </h2>
                            <p className="text-xs text-green-300 mt-1 pl-8">Member Portal</p>
                        </>
                    )}
                </div>

                {/* User Mini Profile in Sidebar */}
                <div className="px-6 mb-6">
                    <div className="bg-green-800/50 p-4 rounded-xl border border-green-700">
                        <div className="flex items-center gap-3 mb-2">
                                      {user.profilePic ? (
                                          <img src={toFileUrl(user.profilePic)} alt="Profile" className="w-10 h-10 rounded-full object-contain border-2 border-green-600" />
                             ) : (
                                <div className="w-10 h-10 rounded-full bg-white text-green-800 flex items-center justify-center font-bold text-lg">
                                    {user.name?.charAt(0) || '?'}
                                </div>
                             )}
                             <div className="overflow-hidden">
                                 <p className="text-white text-sm font-bold truncate">{user.name}</p>
                             </div>
                        </div>
                        <div className="text-xs text-green-200 bg-green-900/50 py-1 px-2 rounded">
                            Status: <span className="text-green-400 font-bold">{user.status}</span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 py-2 overflow-y-auto">
                    <SidebarItem id="announcements" icon={Bell} label="Announcements" />
                    <SidebarItem id="reports" icon={Megaphone} label="Reports" />
                    <SidebarItem id="profile" icon={UserIcon} label="Profile" />
                </div>
                <div className="p-4 border-t border-green-800">
                    <button onClick={() => setModalType('logout')} className="flex items-center space-x-2 text-green-200 hover:text-white transition-colors w-full px-4 py-2 rounded-lg hover:bg-red-900/20 group">
                        <LogOut size={18} className="group-hover:text-red-300" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-8 pt-20 md:pt-8 pb-20 md:pb-8">
                {view === 'announcements' && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-800">Announcements</h1>
                                    <p className="text-sm text-gray-500 mt-1">Important updates and announcements from the cooperative</p>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                {announcements.length > 0 ? announcements.map(announcement => (
                                    <div key={announcement.id} className={`p-6 rounded-xl border-2 hover:shadow-md transition-all cursor-pointer ${announcement.isPinned ? 'bg-yellow-50 border-yellow-300' : 'bg-gray-50 border-gray-200'}`} onClick={() => openModal('viewAnnouncement', announcement)}>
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
                                                {announcement.imageUrl && (
                                                    <img 
                                                        src={toFileUrl(announcement.imageUrl)} 
                                                        alt="Announcement" 
                                                        className="rounded-lg max-w-md w-full h-48 object-cover mb-3"
                                                    />
                                                )}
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
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-12">
                                        <Bell size={48} className="mx-auto text-gray-300 mb-3" />
                                        <p className="text-gray-500 font-medium">No announcements yet</p>
                                        <p className="text-sm text-gray-400 mt-1">Check back later for updates</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {view === 'reports' && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-800">Project Reports</h1>
                                    <p className="text-sm text-gray-500 mt-1">Latest updates and announcements from ongoing projects</p>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                {reports.length > 0 ? reports.map(report => (
                                    <div key={report.id} className="p-6 rounded-xl bg-gray-50 border border-gray-200 hover:border-green-200 hover:shadow-md transition-all cursor-pointer" onClick={() => openModal('viewReport', report)}>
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
                                                        <UserIcon size={14} />
                                                        By {report.User?.name || 'Unknown'}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar size={14} />
                                                        {new Date(report.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-16">
                                        <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Megaphone className="text-gray-400" size={32} />
                                        </div>
                                        <h4 className="font-semibold text-gray-700 mb-2">No Reports Yet</h4>
                                        <p className="text-gray-500 text-sm">Check back later for project updates and announcements.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* --- PROFILE PAGE --- */}
                {view === 'profile' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            {/* Header / Banner - Changed gradient to solid */}
                            <div className="h-32 bg-green-800 relative">
                                <button 
                                    onClick={() => isEditingProfile ? setIsEditingProfile(false) : setIsEditingProfile(true)}
                                    className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium backdrop-blur-sm transition-colors flex items-center gap-2"
                                >
                                    {isEditingProfile ? <X size={16} /> : <Edit2 size={16} />}
                                    {isEditingProfile ? 'Cancel Editing' : 'Edit Profile'}
                                </button>
                            </div>
                            
                            <div className="px-8 pb-8">
                                <div className="relative flex justify-between items-end -mt-12 mb-6">
                                    <div className="relative group">
                                         <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
                                             {user.profilePic || profilePicFile ? (
                                                 <img 
                                                    src={profilePicFile ? URL.createObjectURL(profilePicFile) : toFileUrl(user.profilePic)} 
                                                    className="w-full h-full object-contain rounded-xl bg-gray-100" 
                                                    alt="Profile"
                                                 />
                                             ) : (
                                                <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                                                    <UserIcon size={40} />
                                                </div>
                                             )}
                                         </div>
                                         {isEditingProfile && (
                                             <label className="absolute bottom-[-10px] right-[-10px] bg-primary text-white p-2 rounded-full cursor-pointer shadow-md hover:bg-green-700 transition-colors">
                                                 <Camera size={16} />
                                                 <input type="file" accept="image/*" className="hidden" onChange={(e) => setProfilePicFile(e.target.files ? e.target.files[0] : null)} />
                                             </label>
                                         )}
                                    </div>
                                </div>

                                {isEditingProfile ? (
                                    <form onSubmit={handleUpdateProfile} className="space-y-6 animate-in fade-in duration-300">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">Full Name</label>
                                                <input 
                                                    value={editForm.name} 
                                                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                                    className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-semibold text-gray-700">Email Address</label>
                                                <input 
                                                    value={editForm.email} 
                                                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                                    className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none" 
                                                />
                                            </div>
                                        </div>
                                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                                            <button 
                                                type="submit" 
                                                disabled={actionLoading}
                                                className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-md flex items-center gap-2"
                                            >
                                                {actionLoading ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
                                                Save Changes
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.name}</h2>
                                            <p className="text-gray-500 flex items-center gap-2 text-sm"><Mail size={14}/> {user.email}</p>
                                            
                                            <div className="mt-6 space-y-4">
                                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Membership Status</p>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                                                        <span className="font-semibold text-green-700">{user.status}</span>
                                                    </div>
                                                </div>
                                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Joined Date</p>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={16} className="text-gray-400" />
                                                        <span className="font-semibold text-gray-700">{user.joinedDate}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="bg-white p-2 rounded-lg shadow-sm">
                                                    <Wallet className="text-primary" size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-green-900">Total Capital Share</h3>
                                                    <p className="text-xs text-green-700">Your Investment Value</p>
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="text-sm text-green-700 mb-1">Total Capital Share</p>
                                                    <p className="text-3xl font-bold text-green-900 font-mono">₱{(user.capitalShare || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
            
            {/* ... Modals (code remains unchanged, just ensuring structure is closed) ... */}
            <Modal isOpen={modalType === 'deposit'} onClose={closeModal} title={transactionSuccess ? "Request Submitted" : "Request Deposit"} maxWidth="max-w-sm">
                 {/* Content from original file... omitted for brevity as it's just repeating logic */}
                 {transactionSuccess ? (
                    <div className="text-center py-2">
                        <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="text-green-600" size={32} />
                        </div>
                        <h4 className="text-lg font-bold text-gray-900 mb-2">Request Pending Approval</h4>
                        <p className="text-gray-500 text-sm mb-6">
                            Your deposit request for <span className="font-bold text-gray-800">₱{amount ? parseFloat(amount).toLocaleString() : '0'}</span> has been submitted. It is now pending admin approval.
                        </p>
                        <button onClick={closeModal} className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-md">Understood</button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-green-50 p-4 rounded-xl flex items-center gap-3 border border-green-100">
                             <Wallet className="text-green-600" size={24} />
                             <div><p className="text-sm font-bold text-gray-900">Current Share</p><p className="text-xs text-gray-500">₱{user.capitalShare?.toLocaleString()}</p></div>
                        </div>
                        <div>
                             <label className="block text-sm font-semibold text-gray-700 mb-1">Deposit Amount (₱)</label>
                             <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white font-mono" placeholder="0.00" min="100"/>
                             <p className="text-xs text-gray-500 mt-1">Minimum deposit: ₱100.00</p>
                        </div>
                        <div className="flex gap-3 pt-2">
                             <button onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button>
                             <button onClick={() => handleTransaction('Deposit')} disabled={actionLoading || !amount} className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex justify-center items-center gap-2">{actionLoading && <RefreshCw className="animate-spin" size={18} />}Confirm</button>
                        </div>
                    </div>
                )}
            </Modal>
            <Modal isOpen={modalType === 'withdraw'} onClose={closeModal} title={transactionSuccess ? "Request Submitted" : "Request Withdrawal"} maxWidth="max-w-sm">
                 {/* Content from original file... omitted for brevity */}
                 {transactionSuccess ? (
                    <div className="text-center py-2">
                         <div className="bg-yellow-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle className="text-yellow-600" size={32} /></div>
                         <h4 className="text-lg font-bold text-gray-900 mb-2">Request Pending Approval</h4>
                         <p className="text-gray-500 text-sm mb-6">Your withdrawal request for <span className="font-bold text-gray-800">₱{amount ? parseFloat(amount).toLocaleString() : '0'}</span> has been submitted.</p>
                         <button onClick={closeModal} className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-md">Understood</button>
                    </div>
                 ) : (
                    <div className="space-y-4">
                         <div className="bg-green-50 p-4 rounded-xl flex items-center gap-3 border border-green-100"><Wallet className="text-green-600" size={24} /><div><p className="text-sm font-bold text-gray-900">Available Balance</p><p className="text-xs text-gray-500">₱{user.capitalShare?.toLocaleString()}</p></div></div>
                         <div><label className="block text-sm font-semibold text-gray-700 mb-1">Withdraw Amount (₱)</label><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white font-mono" placeholder="0.00"/><p className="text-xs text-gray-500 mt-1">Processing time: 1-3 banking days</p></div>
                         <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 flex items-start gap-2"><AlertTriangle className="text-yellow-600 shrink-0 mt-0.5" size={16} /><p className="text-xs text-yellow-700">Withdrawals may affect your dividend eligibility.</p></div>
                         <div className="flex gap-3 pt-2"><button onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button><button onClick={() => handleTransaction('Withdrawal')} disabled={actionLoading || !amount} className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex justify-center items-center gap-2">{actionLoading && <RefreshCw className="animate-spin" size={18} />}Confirm</button></div>
                    </div>
                 )}
            </Modal>
            
            {/* View Report Modal */}
            <Modal isOpen={modalType === 'viewReport'} onClose={closeModal} title="Report Details" maxWidth="max-w-6xl">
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
                            <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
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
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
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

                        {/* Two Column Layout for Main Content */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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

                        {/* Close Button */}
                        <div className="flex gap-3 pt-3 border-t border-gray-200">
                            <button 
                                onClick={closeModal}
                                className="flex-1 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
            
            {/* Other modals logic remains the same (Project Details, Proposal, Logout) */}
             {/* Project Details Modal */}
             {modalType === 'project-details' && modalData && (
                <Modal isOpen={true} onClose={closeModal} title="Project Details" maxWidth="max-w-2xl">
                     {/* ... details content ... */}
                     <div className="space-y-6">
                        <div className="flex justify-between items-start">
                            <div><span className="text-xs font-bold text-primary bg-green-50 px-2 py-1 rounded uppercase mb-2 inline-block">{modalData.category}</span><h2 className="text-2xl font-bold text-gray-900">{modalData.title}</h2><p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Calendar size={14}/> Posted on {modalData.datePosted}</p></div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${modalData.status === 'Active' ? 'bg-green-100 text-green-700' : modalData.status === 'Completed' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>{modalData.status}</div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100"><h4 className="font-bold text-gray-800 mb-2">Description</h4><p className="text-gray-600 text-sm leading-relaxed">{modalData.description}</p></div>
                        <div className="p-4 border border-gray-100 rounded-xl">
                            <p className="text-xs text-gray-500 uppercase font-bold">Planned Timeline</p>
                            <p className="text-sm font-semibold text-gray-900">
                                {(modalData.timelineStart || '—')} → {(modalData.timelineEnd || '—')}
                            </p>
                        </div>
                     </div>
                </Modal>
            )}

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

                        <div className="pt-4 border-t">
                            <button 
                                onClick={closeModal}
                                className="w-full py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-all"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
             </Modal>

             <Modal isOpen={modalType === 'logout'} onClose={closeModal} title="Confirm Sign Out" maxWidth="max-w-sm">
                <div className="text-center pt-2">
                    <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm"><LogOut className="text-red-500" size={36} /></div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Ready to Leave?</h3>
                    <p className="text-gray-500 mb-8 leading-relaxed">You are about to sign out of the member portal. Your session will be terminated securely.</p>
                    <div className="flex gap-3"><button onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all hover:shadow-sm">Cancel</button><button onClick={onLogout} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all shadow-lg shadow-red-200 hover:shadow-red-300 transform active:scale-[0.98]">Sign Out</button></div>
                </div>
            </Modal>
            <Modal isOpen={modalType === 'proposal'} onClose={closeModal} title="Submit Project Proposal" maxWidth="max-w-lg">
                <form onSubmit={handleSubmitProposal} className="space-y-5">
                    <div className="bg-blue-50 p-4 rounded-xl text-sm text-blue-700 border border-blue-100 mb-4">Proposals are reviewed by the board. If approved, they proceed to the Voting Phase.</div>
                    <div className="space-y-1"><label className="text-sm font-semibold text-gray-700">Project Title</label><input required className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" placeholder="e.g. New Irrigation System" value={proposalData.title} onChange={(e) => setProposalData({...proposalData, title: e.target.value})}/></div>
                    <div className="space-y-1"><label className="text-sm font-semibold text-gray-700">Category</label><select className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" value={proposalData.category} onChange={(e) => setProposalData({...proposalData, category: e.target.value})}>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Estimated Budget (₱)</label>
                        <input
                            type="number"
                            min="0"
                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white font-mono"
                            placeholder="0.00"
                            value={proposalData.requiredFunding}
                            onChange={(e) => setProposalData({ ...proposalData, requiredFunding: e.target.value })}
                        />
                        <p className="text-xs text-gray-500">This becomes the project’s required funding / budget target.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Planned Start Date</label>
                            <input
                                type="date"
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                value={proposalData.timelineStart}
                                onChange={(e) => setProposalData({ ...proposalData, timelineStart: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-semibold text-gray-700">Planned End Date</label>
                            <input
                                type="date"
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                                value={proposalData.timelineEnd}
                                onChange={(e) => setProposalData({ ...proposalData, timelineEnd: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Timeline Notes (Optional)</label>
                        <textarea
                            rows={2}
                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white"
                            placeholder="e.g., 3 phases: procurement, implementation, training"
                            value={proposalData.timelineNotes}
                            onChange={(e) => setProposalData({ ...proposalData, timelineNotes: e.target.value })}
                        />
                    </div>
                    <div className="space-y-1"><label className="text-sm font-semibold text-gray-700">Description</label><textarea required rows={4} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none bg-white" placeholder="Describe the project goals and benefits..." value={proposalData.description} onChange={(e) => setProposalData({...proposalData, description: e.target.value})}/></div>
                    <div className="space-y-2"><label className="text-sm font-semibold text-gray-700 flex items-center gap-2"><FileText size={16} className="text-gray-500" /> Supporting Document (Optional)</label><div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative bg-white"><input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setProposalFile(e.target.files ? e.target.files[0] : null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/><div className="flex flex-col items-center">{proposalFile ? (<><FileText className="text-primary mb-2" size={32} /><span className="text-sm font-medium text-gray-900">{proposalFile.name}</span><span className="text-xs text-gray-500 mt-1">{(proposalFile.size / 1024 / 1024).toFixed(2)} MB</span></>) : (<><Upload className="text-gray-400 mb-2" size={32} /><span className="text-sm text-gray-600 font-medium">Click to upload proposal</span><span className="text-xs text-gray-400 mt-1">PDF or DOCX (Max 10MB)</span></>)}</div></div></div>
                    <div className="pt-2 flex gap-3"><button type="button" onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all">Cancel</button><button type="submit" disabled={actionLoading} className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md flex items-center justify-center gap-2">{actionLoading && <RefreshCw className="animate-spin" size={18} />}Submit Proposal</button></div>
                </form>
            </Modal>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg">
                <div className="flex items-center justify-around h-16">
                    <button
                        onClick={() => setView('announcements')}
                        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                            view === 'announcements' 
                                ? 'text-primary bg-green-50' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Bell size={20} />
                        <span className="text-xs mt-1 font-medium">News</span>
                    </button>
                    <button
                        onClick={() => setView('reports')}
                        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                            view === 'reports' 
                                ? 'text-primary bg-green-50' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <Megaphone size={20} />
                        <span className="text-xs mt-1 font-medium">Reports</span>
                    </button>
                    <button
                        onClick={() => setView('profile')}
                        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                            view === 'profile' 
                                ? 'text-primary bg-green-50' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <UserIcon size={20} />
                        <span className="text-xs mt-1 font-medium">Profile</span>
                    </button>
                    <button
                        onClick={() => setModalType('logout')}
                        className="flex flex-col items-center justify-center flex-1 h-full text-red-500 hover:text-red-700 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="text-xs mt-1 font-medium">Logout</span>
                    </button>
                </div>
            </nav>
        </div>
    );
};