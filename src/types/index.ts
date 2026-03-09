

export enum UserRole {
  ADMIN = 'ADMIN',
  SECRETARY = 'SECRETARY',
  MEMBER = 'MEMBER',
  GUEST = 'GUEST'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Pending' | 'Inactive';
  joinedDate: string;
  profilePic?: string;
  capitalShare?: number;
}

export interface ProjectProof {
  id: string;
  imageUrl: string;
  description: string;
  date: string;
}

export interface ProjectMilestone {
  id?: string;
  date: string;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: 'Agriculture' | 'Infrastructure' | 'Education' | 'Technology';
  budget?: number | null;
  timelineStart?: string | null;
  timelineEnd?: string | null;
  timelineNotes?: string | null;
  reportMilestones?: ProjectMilestone[]; // Array of milestone objects with dates and descriptions
  status: 'Active' | 'Completed';
  datePosted: string;
  completionRate?: number;
  progressProof?: ProjectProof[];
  proposalUrl?: string;
}

export interface Report {
  id: string;
  projectId: string;
  userId: string;
  milestoneId?: string; // Link to specific project milestone
  
  // Basic Information
  title: string;
  description: string;
  reportType?: 'Progress Update' | 'Milestone' | 'Financial' | 'Issue/Risk' | 'Completion' | 'General';
  status?: 'Draft' | 'Published' | 'Archived';
  
  // Progress & Timeline
  progressPercentage?: number;
  reportPeriodStart?: string;
  reportPeriodEnd?: string;
  
  // Financial Information
  budgetAllocated?: number;
  budgetUsed?: number;
  expenditureDetails?: string;
  
  // Achievements & Milestones
  achievements?: string;
  milestonesReached?: string;
  
  // Challenges & Issues
  challenges?: string;
  risksIdentified?: string;
  mitigationActions?: string;
  
  // Future Plans
  nextSteps?: string;
  recommendations?: string;
  
  // Location & Team
  location?: string;
  teamMembers?: string;
  beneficiaries?: string;
  
  // Media & Attachments
  imageUrl?: string;
  additionalImages?: string;
  videos?: string;
  attachments?: string;
  
  // Metrics & KPIs
  metricsData?: string;
  
  // Approval & Review
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected' | 'Under Review';
  reviewedBy?: string;
  reviewNotes?: string;
  
  // Metadata
  tags?: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  isPublic?: boolean;
  
  // Timestamps
  createdAt: string;
  updatedAt?: string;
  
  // Relations
  Project?: {
    id: string;
    title: string;
  };
  User?: {
    id: string;
    name: string;
    role: string;
  };
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  aboutMission: string;
  aboutVision: string;
  aboutHistory: string;
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  // Optional chatbot config stored in the Content table
  chatbotKnowledge?: string;
  chatbotFaqs?: { question: string; answer: string }[];
}

export interface Settings {
  id?: string;
  siteLogo?: string;
  siteName: string;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  maintenanceMode: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Announcement {
  id: string;
  title: string;
  description: string;
  userId: string;
  imageUrl?: string;
  videoUrl?: string;
  fileUrl?: string;
  fileName?: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt?: string;
  User?: {
    id: string;
    name: string;
    role: string;
  };
}