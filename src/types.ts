export type UserRole = 'Owner' | 'ChiefEngineer' | 'SiteEngineer' | 'Accountant';

export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  assignedProjectIds?: string[]; // For Site Engineers
}

export type WorkerCraft = 
  | 'محارة' 
  | 'سباكة' 
  | 'كهرباء' 
  | 'نجارة' 
  | 'نقاشة وتكسية' 
  | 'سيراميك وبورسلين' 
  | 'جبس بورد' 
  | 'تكييف وتبريد' 
  | 'ألوميتال وحدايد' 
  | 'رخام وجرانيت' 
  | 'أخرى';

export interface Worker {
  id: string;
  name: string;
  craft: WorkerCraft;
  phone: string;
  walletNumber: string; // Vodafone Cash / InstaPay
  walletType: 'Vodafone Cash' | 'InstaPay' | 'Etisalat Cash' | 'Orange Cash' | 'Bank Transfer';
  dailyRateEgp?: number;
  notes?: string;
  createdAt: string;
}

export interface WeeklyScheduleItem {
  id: string;
  projectId: string;
  weekNumber: number;
  title: string;
  targetDescription: string;
  startDate: string;
  endDate: string;
  status: 'on_track' | 'completed' | 'delayed';
  delayedReason?: string;
}

export interface ProjectStage {
  id: string;
  name: string; // e.g. 'تأسيس السباكة', 'تأسيس الكهرباء', 'المحارة', 'البلاط والسيراميك', 'التشطيب النهائي'
  completionPercentage: number; // 0 to 100
  notes?: string;
  inspectionPhotos?: string[];
  updatedAt?: string;
}

export interface Project {
  id: string;
  name: string;
  location: string;
  clientName: string;
  type: 'شقة سكنية' | 'فيلا' | 'مبنى إداري' | 'شاليه ساحلي' | 'محل تجاري';
  status: 'نشط' | 'قيد التخطيط' | 'مكتمل';
  siteEngineerId?: string; // Assigned Site Engineer
  siteEngineerName?: string;
  budgetEgp: number;
  spentEgp: number;
  startDate: string;
  completionPercentage: number;
  stages?: ProjectStage[];
  weeklySchedules: WeeklyScheduleItem[];
}

export type PaymentCategory = 
  | 'دفعة تحت الحساب / سلفة'
  | 'مشتريات ومواد جابها الصنايعي'
  | 'تصفية / تسوية حساب'
  | 'أخرى';

export type PaymentStatus = 
  | 'pending_chief'            // Needs Chief Engineer review
  | 'pending_owner'            // Needs Owner approval (> 50,000 EGP)
  | 'pending_owner_approval'   // Needs Owner approval (> 50,000 EGP)
  | 'approved_for_payment'     // Ready for Accountant execution
  | 'approved_for_accountant'  // Ready for Accountant execution
  | 'completed'                // Disbursed with receipt attached
  | 'rejected';                // Rejected

export interface PaymentRequest {
  id: string;
  projectId: string;
  projectName: string;
  engineerId: string;
  engineerName: string;
  workerId: string;
  workerName: string;
  workerPhone: string;
  workerWalletNumber: string;
  workerWalletType: string;
  category: PaymentCategory;
  amountEgp: number;
  notes: string;
  status: PaymentStatus;
  createdAt: string;
  approvedByChiefAt?: string;
  approvedByOwnerAt?: string;
  disbursedAt?: string;
  receiptImage?: string; // Vodafone Cash / InstaPay screenshot
  rejectionReason?: string;
  requiresOwnerApproval: boolean; // true if > 50,000 EGP
}

export interface MaterialInvoice {
  id: string;
  projectId: string;
  projectName: string;
  supplierName: string;
  materialType: 'إسمنت وحديد' | 'كابلات ولوحات كهرباء' | 'مواسير ومستلزمات سباكة' | 'سيراميك ولاصق' | 'دهانات ومعجون' | 'رخام وخشب' | 'معدات وأدوات';
  invoiceNumber: string;
  amountEgp: number;
  date: string;
  status: 'مدفوع' | 'قيد الانتظار' | 'مستحق';
  notes?: string;
  receiptUrl?: string;
}

export interface SiteProgressReport {
  id: string;
  projectId: string;
  projectName: string;
  engineerId: string;
  engineerName: string;
  weekNumber: number;
  progressPercentage: number;
  summary: string;
  technicalNotes: string;
  photos: string[];
  createdAt: string;
}

export interface UrgentDispatch {
  id: string;
  senderRole: 'Owner' | 'ChiefEngineer';
  senderName: string;
  projectId: string;
  projectName: string;
  recipientEngineerId: string;
  recipientEngineerName: string;
  message: string;
  priority: 'عالي جداً' | 'طارئ' | 'هام';
  createdAt: string;
  isRead: boolean;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  targetRole?: UserRole | 'ALL';
  title: string;
  message: string;
  type: 'payment_created' | 'payment_approved' | 'payment_rejected' | 'dispatch' | 'progress_updated' | 'project_added';
  projectId?: string;
  createdAt: string;
  isRead: boolean;
}
