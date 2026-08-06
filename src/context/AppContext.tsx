import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  UserRole,
  UserStatus,
  Worker,
  Project,
  ProjectStage,
  WeeklyScheduleItem,
  PaymentRequest,
  PaymentCategory,
  MaterialInvoice,
  SiteProgressReport,
  UrgentDispatch,
  NotificationItem,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_WORKERS,
  INITIAL_PROJECTS,
  INITIAL_PAYMENT_REQUESTS,
  INITIAL_MATERIAL_INVOICES,
  INITIAL_REPORTS,
  INITIAL_DISPATCHES,
} from '../data/initialData';
import { supabase } from '../lib/supabase';

export const DEFAULT_PROJECT_STAGES: ProjectStage[] = [
  { id: 'stg_plumbing', name: 'تأسيس السباكة (Plumbing Rough-in)', completionPercentage: 0 },
  { id: 'stg_electrical', name: 'تأسيس الكهرباء (Electrical Rough-in)', completionPercentage: 0 },
  { id: 'stg_plastering', name: 'المحارة (Plastering)', completionPercentage: 0 },
  { id: 'stg_tiling', name: 'البلاط والسيراميك (Tiling/Flooring)', completionPercentage: 0 },
  { id: 'stg_finishes', name: 'التشطيب النهائي (Final Finishes)', completionPercentage: 0 },
];

interface AppContextType {
  // Current Auth State
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  users: User[];
  loginAsRole: (role: UserRole) => Promise<void>;
  loginUser: (emailOrPhone: string, password?: string) => Promise<boolean>;
  registerUser: (name: string, email: string, phone: string, role: UserRole, password?: string) => Promise<User>;
  approveUser: (userId: string, newRole?: UserRole) => Promise<void>;
  rejectUser: (userId: string) => Promise<void>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  logout: () => Promise<void>;

  // View mode
  isMobileFrame: boolean;
  toggleMobileFrame: () => void;

  // Offline support
  isOffline: boolean;
  syncOfflineDrafts: () => Promise<void>;

  // Worker Directory
  workers: Worker[];
  addWorker: (worker: Omit<Worker, 'id' | 'createdAt'>) => Promise<Worker>;
  updateWorker: (id: string, worker: Partial<Worker>) => Promise<void>;
  deleteWorker: (id: string) => Promise<void>;

  // Projects & Schedules & Stages
  projects: Project[];
  accessibleProjects: Project[]; // Filtered by assignment for Site Engineers
  addProject: (
    project: Omit<Project, 'id' | 'weeklySchedules' | 'spentEgp' | 'completionPercentage' | 'stages'> & {
      weeklySchedules?: Omit<WeeklyScheduleItem, 'id' | 'projectId'>[];
      stages?: ProjectStage[];
    }
  ) => Promise<void>;
  assignEngineerToProject: (projectId: string, engineerId: string, engineerName: string) => Promise<void>;
  addWeeklySchedule: (projectId: string, schedule: Omit<WeeklyScheduleItem, 'id' | 'projectId'>) => Promise<void>;
  updateScheduleStatus: (
    projectId: string,
    scheduleId: string,
    status: 'on_track' | 'completed' | 'delayed',
    delayedReason?: string
  ) => Promise<void>;
  updateProjectStage: (
    projectId: string,
    stageId: string,
    completionPercentage: number,
    notes?: string,
    inspectionPhotos?: string[]
  ) => Promise<void>;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  // Payment Requests
  paymentRequests: PaymentRequest[];
  createPaymentRequest: (
    projectId: string,
    workerId: string,
    category: PaymentCategory,
    amountEgp: number,
    notes: string
  ) => Promise<PaymentRequest>;
  approvePaymentByChief: (requestId: string) => Promise<void>;
  approvePaymentByOwner: (requestId: string) => Promise<void>;
  rejectPayment: (requestId: string, reason: string) => Promise<void>;
  completePaymentWithReceipt: (requestId: string, receiptImage: string) => Promise<void>;

  // Material Invoices
  materialInvoices: MaterialInvoice[];
  addMaterialInvoice: (invoice: Omit<MaterialInvoice, 'id'>) => Promise<void>;

  // Reports
  reports: SiteProgressReport[];
  addProgressReport: (report: Omit<SiteProgressReport, 'id' | 'createdAt'>) => Promise<void>;

  // Urgent Dispatches
  dispatches: UrgentDispatch[];
  sendUrgentDispatch: (
    projectId: string,
    recipientEngineerId: string,
    message: string,
    priority: UrgentDispatch['priority']
  ) => Promise<void>;
  markDispatchAsRead: (dispatchId: string) => Promise<void>;

  // Stats & Delays
  delayedSchedulesCount: number;
  pendingOwnerApprovalsCount: number;
  pendingChiefApprovalsCount: number;
  pendingAccountantDisbursalsCount: number;

  // Loading state
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// DB Mappers
const mapProfileFromDb = (row: any): User => {
  const role = (row.role || 'SiteEngineer') as UserRole;
  const isOwner = String(role).toLowerCase() === 'owner';
  const status = isOwner ? 'approved' : ((row.status || 'pending') as UserStatus);

  return {
    id: row.id,
    name: row.name || row.full_name || row.displayName || 'مستخدم',
    email: row.email || '',
    phone: row.phone || '',
    role: isOwner ? 'Owner' : role,
    status: status,
    avatarUrl: row.avatar_url || row.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    assignedProjectIds: row.assigned_project_ids || row.assignedProjectIds || [],
  };
};

const mapProfileToDb = (u: User) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  status: u.status,
  avatar_url: u.avatarUrl,
  assigned_project_ids: u.assignedProjectIds || [],
});

const mapWorkerFromDb = (row: any): Worker => ({
  id: row.id,
  name: row.name,
  craft: row.craft,
  phone: row.phone,
  walletNumber: row.wallet_number || row.walletNumber || '',
  walletType: row.wallet_type || row.walletType || 'Vodafone Cash',
  dailyRateEgp: Number(row.daily_rate_egp || row.dailyRateEgp || 0),
  notes: row.notes || '',
  createdAt: row.created_at || row.createdAt || new Date().toISOString().split('T')[0],
});

const mapWorkerToDb = (w: Worker) => ({
  id: w.id,
  name: w.name,
  craft: w.craft,
  phone: w.phone,
  wallet_number: w.walletNumber,
  wallet_type: w.walletType,
  daily_rate_egp: w.dailyRateEgp,
  notes: w.notes,
  created_at: w.createdAt,
});

const mapProjectFromDb = (row: any): Project => {
  const rawStages = row.stages || row.project_stages;
  const stages: ProjectStage[] =
    rawStages && Array.isArray(rawStages) && rawStages.length > 0
      ? rawStages
      : DEFAULT_PROJECT_STAGES;

  const avgStageProgress =
    stages.length > 0
      ? Math.round(stages.reduce((sum: number, s: ProjectStage) => sum + (s.completionPercentage || 0), 0) / stages.length)
      : Number(row.completion_percentage || row.completionPercentage || 0);

  return {
    id: row.id,
    name: row.name,
    location: row.location,
    clientName: row.client_name || row.clientName || '',
    type: row.type,
    status: row.status || 'نشط',
    siteEngineerId: row.site_engineer_id || row.siteEngineerId || undefined,
    siteEngineerName: row.site_engineer_name || row.siteEngineerName || undefined,
    budgetEgp: Number(row.budget_egp || row.budgetEgp || 0),
    spentEgp: Number(row.spent_egp || row.spentEgp || 0),
    startDate: row.start_date || row.startDate || new Date().toISOString().split('T')[0],
    completionPercentage: avgStageProgress,
    stages,
    weeklySchedules: row.weekly_schedules || row.weeklySchedules || [],
  };
};

const mapProjectToDb = (p: Project) => ({
  id: p.id,
  name: p.name,
  location: p.location,
  client_name: p.clientName,
  type: p.type,
  status: p.status,
  site_engineer_id: p.siteEngineerId,
  site_engineer_name: p.siteEngineerName,
  budget_egp: p.budgetEgp,
  spent_egp: p.spentEgp,
  start_date: p.startDate,
  completion_percentage: p.completionPercentage,
  stages: p.stages || DEFAULT_PROJECT_STAGES,
  weekly_schedules: p.weeklySchedules,
});

const mapPaymentRequestFromDb = (row: any): PaymentRequest => ({
  id: row.id,
  projectId: row.project_id || row.projectId,
  projectName: row.project_name || row.projectName,
  engineerId: row.engineer_id || row.engineerId,
  engineerName: row.engineer_name || row.engineerName,
  workerId: row.worker_id || row.workerId,
  workerName: row.worker_name || row.workerName,
  workerPhone: row.worker_phone || row.workerPhone || '',
  workerWalletNumber: row.worker_wallet_number || row.workerWalletNumber || '',
  workerWalletType: row.worker_wallet_type || row.workerWalletType || 'Vodafone Cash',
  category: row.category,
  amountEgp: Number(row.amount_egp || row.amountEgp || 0),
  notes: row.notes || '',
  status: row.status,
  createdAt: row.created_at || row.createdAt || new Date().toISOString(),
  approvedByChiefAt: row.approved_by_chief_at || row.approvedByChiefAt || undefined,
  approvedByOwnerAt: row.approved_by_owner_at || row.approvedByOwnerAt || undefined,
  disbursedAt: row.disbursed_at || row.disbursedAt || undefined,
  receiptImage: row.receipt_image || row.receiptImage || undefined,
  rejectionReason: row.rejection_reason || row.rejectionReason || undefined,
  requiresOwnerApproval: row.requires_owner_approval ?? row.requiresOwnerApproval ?? (row.amount_egp > 50000),
});

const mapPaymentRequestToDb = (r: PaymentRequest) => ({
  id: r.id,
  project_id: r.projectId,
  project_name: r.projectName,
  engineer_id: r.engineerId,
  engineer_name: r.engineerName,
  worker_id: r.workerId,
  worker_name: r.workerName,
  worker_phone: r.workerPhone,
  worker_wallet_number: r.workerWalletNumber,
  worker_wallet_type: r.workerWalletType,
  category: r.category,
  amount_egp: r.amountEgp,
  notes: r.notes,
  status: r.status,
  created_at: r.createdAt,
  approved_by_chief_at: r.approvedByChiefAt,
  approved_by_owner_at: r.approvedByOwnerAt,
  disbursed_at: r.disbursedAt,
  receipt_image: r.receiptImage,
  rejection_reason: r.rejectionReason,
  requires_owner_approval: r.requiresOwnerApproval,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);

  // States
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(false);
  const [workers, setWorkers] = useState<Worker[]>(INITIAL_WORKERS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>(INITIAL_PAYMENT_REQUESTS);
  const [materialInvoices, setMaterialInvoices] = useState<MaterialInvoice[]>(INITIAL_MATERIAL_INVOICES);
  const [reports, setReports] = useState<SiteProgressReport[]>(INITIAL_REPORTS);
  const [dispatches, setDispatches] = useState<UrgentDispatch[]>(INITIAL_DISPATCHES);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // Handle Online/Offline Listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      syncOfflineDrafts();
    };
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncOfflineDrafts = async () => {
    try {
      const rawDrafts = localStorage.getItem('tashteeb_offline_drafts');
      if (!rawDrafts) return;
      const drafts = JSON.parse(rawDrafts);
      if (Array.isArray(drafts) && drafts.length > 0) {
        for (const draft of drafts) {
          if (draft.type === 'payment') {
            await createPaymentRequest(
              draft.projectId,
              draft.workerId,
              draft.category,
              draft.amountEgp,
              draft.notes
            );
          } else if (draft.type === 'stage') {
            await updateProjectStage(
              draft.projectId,
              draft.stageId,
              draft.completionPercentage,
              draft.notes,
              draft.inspectionPhotos
            );
          }
        }
        localStorage.removeItem('tashteeb_offline_drafts');
      }
    } catch (err) {
      console.error('Failed to sync offline drafts:', err);
    }
  };

  // Notification Helpers
  const addNotification = (notifData: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) => {
    const newNotif: NotificationItem = {
      ...notifData,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadNotificationsCount = notifications.filter((n) => {
    if (n.isRead) return false;
    if (currentUser) {
      if (n.userId && n.userId === currentUser.id) return true;
      if (n.targetRole && (n.targetRole === currentUser.role || n.targetRole === 'ALL')) return true;
    }
    return false;
  }).length;

  // Fetch functions from Supabase
  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('*');
      if (!error && data) {
        setUsers(data.map(mapProfileFromDb));
      } else {
        setUsers([]);
      }
    } catch {
      setUsers([]);
    }
  };

  const fetchWorkers = async () => {
    try {
      const { data, error } = await supabase.from('workers').select('*');
      if (!error && data) {
        setWorkers(data.map(mapWorkerFromDb));
      }
    } catch {
      // fallback
    }
  };

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (!error && data) {
        setProjects(data.map(mapProjectFromDb));
      }
    } catch {
      // fallback
    }
  };

  const fetchPaymentRequests = async () => {
    try {
      const { data, error } = await supabase.from('payment_requests').select('*').order('created_at', { ascending: false });
      if (!error && data) {
        setPaymentRequests(data.map(mapPaymentRequestFromDb));
      }
    } catch {
      // fallback
    }
  };

  const fetchAllData = async () => {
    setIsLoading(true);
    await Promise.all([fetchUsers(), fetchWorkers(), fetchProjects(), fetchPaymentRequests()]);
    setIsLoading(false);
  };

  // Restore session from Supabase Auth & public.profiles
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            const mapped = mapProfileFromDb(profile);
            setCurrentUser(mapped);
            try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
            return;
          } else if (session.user.email) {
            const { data: fallbackList } = await supabase
              .from('profiles')
              .select('*')
              .eq('email', session.user.email);
            if (fallbackList && fallbackList.length > 0) {
              const mapped = mapProfileFromDb(fallbackList[0]);
              setCurrentUser(mapped);
              try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
              return;
            }
          }
        }

        // Fallback to local storage if no active Supabase session
        const savedUserStr = localStorage.getItem('tashteeb_current_user');
        if (savedUserStr) {
          const parsed = JSON.parse(savedUserStr);
          if (parsed && parsed.id) {
            setCurrentUser(parsed);
          }
        }
      } catch (err) {
        console.error('Error initializing auth session:', err);
      }
    };

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const mapped = mapProfileFromDb(profile);
          setCurrentUser(mapped);
          try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
        }
      } else if (_event === 'SIGNED_OUT') {
        setCurrentUser(null);
        try { localStorage.removeItem('tashteeb_current_user'); } catch {}
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    fetchAllData();

    // Setup Supabase Realtime channel
    const channel = supabase
      .channel('tashteeb-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchUsers())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workers' }, () => fetchWorkers())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => fetchProjects())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_requests' }, () => fetchPaymentRequests())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Sync currentUser with users state if updated (e.g. status changed from pending to approved)
  useEffect(() => {
    if (currentUser) {
      const updated = users.find((u) => u.id === currentUser.id || u.email === currentUser.email);
      if (updated && (updated.status !== currentUser.status || updated.role !== currentUser.role)) {
        setCurrentUser(updated);
        try { localStorage.setItem('tashteeb_current_user', JSON.stringify(updated)); } catch {}
      }
    }
  }, [users]);

  // Auth Helpers
  const loginAsRole = async (role: UserRole) => {
    const isOwnerRole = role && String(role).toLowerCase() === 'owner';
    const found = users.find((u) => u.role === role && (u.status === 'approved' || isOwnerRole));
    if (found) {
      setCurrentUser(found);
      try { localStorage.setItem('tashteeb_current_user', JSON.stringify(found)); } catch {}
    } else {
      const { data } = await supabase.from('profiles').select('*').eq('role', role);
      if (data && data.length > 0) {
        const mapped = mapProfileFromDb(data[0]);
        setCurrentUser(mapped);
        try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
      } else {
        const defaultProfile = {
          id: `usr_${role.toLowerCase()}_${Date.now()}`,
          name: `م. ${role}`,
          email: `${role.toLowerCase()}@tashteeb.eg`,
          phone: '01000000000',
          role: role,
          status: 'approved' as UserStatus,
          avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        };
        await supabase.from('profiles').upsert([defaultProfile]);
        const mapped = mapProfileFromDb(defaultProfile);
        setCurrentUser(mapped);
        try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
        fetchUsers();
      }
    }
  };

  const loginUser = async (emailOrPhone: string, password?: string): Promise<boolean> => {
    const searchVal = emailOrPhone.trim().toLowerCase();

    // 1. Attempt Supabase Auth login if password provided
    if (password && searchVal.includes('@')) {
      try {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: searchVal,
          password: password,
        });

        if (!authError && authData.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .single();

          if (profile) {
            const mapped = mapProfileFromDb(profile);
            setCurrentUser(mapped);
            try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
            return true;
          }
        }
      } catch (err) {
        console.log('Supabase auth signin error:', err);
      }
    }

    // 2. Query public.profiles directly by email or phone
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .or(`email.eq.${searchVal},phone.eq.${emailOrPhone.trim()}`);

    if (data && data.length > 0) {
      const mapped = mapProfileFromDb(data[0]);
      setCurrentUser(mapped);
      try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mapped)); } catch {}
      return true;
    }

    return false;
  };

  const registerUser = async (
    name: string,
    email: string,
    phone: string,
    role: UserRole,
    password?: string
  ): Promise<User> => {
    const isRequestedOwner = role && String(role).toLowerCase() === 'owner';
    const finalRole: UserRole = isRequestedOwner ? 'Owner' : role;
    const finalStatus: UserStatus = isRequestedOwner ? 'approved' : 'pending';

    let authUserId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    if (password) {
      try {
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, phone, role: finalRole },
          },
        });

        if (!signUpError && authData?.user) {
          authUserId = authData.user.id;
        }
      } catch (err) {
        console.log('Supabase signup error:', err);
      }
    }

    const newProfile = {
      id: authUserId,
      name,
      email,
      phone,
      role: finalRole,
      status: finalStatus,
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      assigned_project_ids: [],
    };

    // Insert directly into public.profiles with the ID from Supabase Auth
    await supabase.from('profiles').upsert([newProfile]);

    const mappedUser = mapProfileFromDb(newProfile);
    setUsers((prev) => [...prev.filter((u) => u.id !== mappedUser.id), mappedUser]);
    setCurrentUser(mappedUser);
    try { localStorage.setItem('tashteeb_current_user', JSON.stringify(mappedUser)); } catch {}
    return mappedUser;
  };

  const approveUser = async (userId: string, newRole?: UserRole) => {
    const targetUser = users.find((u) => u.id === userId);
    const finalRole = newRole || targetUser?.role || 'SiteEngineer';

    await supabase.from('profiles').update({ status: 'approved', role: finalRole }).eq('id', userId);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: 'approved', role: finalRole } : u))
    );
    if (currentUser && currentUser.id === userId) {
      const updated = { ...currentUser, status: 'approved' as UserStatus, role: finalRole };
      setCurrentUser(updated);
      try { localStorage.setItem('tashteeb_current_user', JSON.stringify(updated)); } catch {}
    }
  };

  const rejectUser = async (userId: string) => {
    await supabase.from('profiles').update({ status: 'rejected' }).eq('id', userId);
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: 'rejected' } : u)));
    if (currentUser && currentUser.id === userId) {
      const updated = { ...currentUser, status: 'rejected' as UserStatus };
      setCurrentUser(updated);
      try { localStorage.setItem('tashteeb_current_user', JSON.stringify(updated)); } catch {}
    }
  };

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    const isOwner = newRole && String(newRole).toLowerCase() === 'owner';
    const updatePayload: any = { role: newRole };
    if (isOwner) updatePayload.status = 'approved';

    await supabase.from('profiles').update(updatePayload).eq('id', userId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, role: newRole, status: isOwner ? 'approved' : u.status }
          : u
      )
    );
    if (currentUser && currentUser.id === userId) {
      const updated = { ...currentUser, role: newRole, status: (isOwner ? 'approved' : currentUser.status) as UserStatus };
      setCurrentUser(updated);
      try { localStorage.setItem('tashteeb_current_user', JSON.stringify(updated)); } catch {}
    }
  };

  const logout = async () => {
    await supabase.auth.signOut().catch(() => {});
    try {
      localStorage.removeItem('tashteeb_current_user');
      sessionStorage.clear();
    } catch {
      // ignore
    }
    setCurrentUser(null);
  };

  const toggleMobileFrame = () => {
    setIsMobileFrame((prev) => !prev);
  };

  // Workers CRUD
  const addWorker = async (workerData: Omit<Worker, 'id' | 'createdAt'>): Promise<Worker> => {
    const newWorker: Worker = {
      ...workerData,
      id: `wrk_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };

    await supabase.from('workers').insert([mapWorkerToDb(newWorker)]);
    setWorkers((prev) => [newWorker, ...prev]);
    return newWorker;
  };

  const updateWorker = async (id: string, updated: Partial<Worker>) => {
    const existing = workers.find((w) => w.id === id);
    if (existing) {
      const merged = { ...existing, ...updated };
      await supabase.from('workers').update(mapWorkerToDb(merged)).eq('id', id);
      setWorkers((prev) => prev.map((w) => (w.id === id ? merged : w)));
    }
  };

  const deleteWorker = async (id: string) => {
    await supabase.from('workers').delete().eq('id', id);
    setWorkers((prev) => prev.filter((w) => w.id !== id));
  };

  // Projects & Schedules
  const addProject = async (
    projectData: Omit<Project, 'id' | 'weeklySchedules' | 'spentEgp' | 'completionPercentage'> & {
      weeklySchedules?: Omit<WeeklyScheduleItem, 'id' | 'projectId'>[];
    }
  ) => {
    const projId = `proj_${Date.now()}`;
    const formattedSchedules: WeeklyScheduleItem[] =
      projectData.weeklySchedules && projectData.weeklySchedules.length > 0
        ? projectData.weeklySchedules.map((sch, idx) => ({
            ...sch,
            id: `sch_${Date.now()}_${idx + 1}`,
            projectId: projId,
            status: sch.status || 'on_track',
          }))
        : [
            {
              id: `sch_${Date.now()}_1`,
              projectId: projId,
              weekNumber: 1,
              title: 'التجهيز والمعاينة الأولية',
              targetDescription: 'استلام الموقع والبدء في تجهيز شبكات المياه والكهرباء المؤقتة',
              startDate: projectData.startDate,
              endDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
              status: 'on_track',
            },
          ];

    const newProject: Project = {
      name: projectData.name,
      location: projectData.location,
      clientName: projectData.clientName,
      type: projectData.type,
      status: projectData.status,
      siteEngineerId: projectData.siteEngineerId,
      siteEngineerName: projectData.siteEngineerName,
      budgetEgp: projectData.budgetEgp,
      startDate: projectData.startDate,
      id: projId,
      spentEgp: 0,
      completionPercentage: 5,
      weeklySchedules: formattedSchedules,
    };

    // 1. Save to Supabase projects table
    await supabase.from('projects').insert([mapProjectToDb(newProject)]);

    // 2. Immediately update local state so UI updates instantly
    setProjects((prev) => [newProject, ...prev]);

    // 3. If site engineer assigned, update engineer profile
    if (projectData.siteEngineerId) {
      const targetUser = users.find((u) => u.id === projectData.siteEngineerId);
      if (targetUser) {
        const currentArr = targetUser.assignedProjectIds || [];
        if (!currentArr.includes(projId)) {
          const updatedArr = [...currentArr, projId];
          await supabase.from('profiles').update({ assigned_project_ids: updatedArr }).eq('id', projectData.siteEngineerId);
          setUsers((prev) =>
            prev.map((u) => (u.id === projectData.siteEngineerId ? { ...u, assignedProjectIds: updatedArr } : u))
          );
        }
      }
    }

    addNotification({
      targetRole: 'ALL',
      title: 'مشروع جديد',
      message: `تم إضافة مشروع جديد: ${newProject.name}`,
      type: 'project_added',
      projectId: projId,
    });

    // 4. Refetch projects asynchronously to confirm DB synchronization
    fetchProjects();
  };

  const assignEngineerToProject = async (projectId: string, engineerId: string, engineerName: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (target) {
      const updatedProj = { ...target, siteEngineerId: engineerId, siteEngineerName: engineerName };
      await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', projectId);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    }

    // Update assigned_project_ids in profiles table
    const targetUser = users.find((u) => u.id === engineerId);
    if (targetUser) {
      const currentArr = targetUser.assignedProjectIds || [];
      if (!currentArr.includes(projectId)) {
        const updatedArr = [...currentArr, projectId];
        await supabase.from('profiles').update({ assigned_project_ids: updatedArr }).eq('id', engineerId);
        setUsers((prev) => prev.map((u) => (u.id === engineerId ? { ...u, assignedProjectIds: updatedArr } : u)));
      }
    }
  };

  const addWeeklySchedule = async (
    projectId: string,
    scheduleData: Omit<WeeklyScheduleItem, 'id' | 'projectId'>
  ) => {
    const newSchedule: WeeklyScheduleItem = {
      ...scheduleData,
      id: `sch_${Date.now()}`,
      projectId,
    };

    const target = projects.find((p) => p.id === projectId);
    if (target) {
      const updatedSchedules = [...target.weeklySchedules, newSchedule];
      const updatedProj = { ...target, weeklySchedules: updatedSchedules };
      await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', projectId);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    }
  };

  const updateScheduleStatus = async (
    projectId: string,
    scheduleId: string,
    status: 'on_track' | 'completed' | 'delayed',
    delayedReason?: string
  ) => {
    const target = projects.find((p) => p.id === projectId);
    if (target) {
      const updatedSchedules = target.weeklySchedules.map((s) =>
        s.id === scheduleId
          ? { ...s, status, delayedReason: status === 'delayed' ? delayedReason : undefined }
          : s
      );
      const completedCount = updatedSchedules.filter((s) => s.status === 'completed').length;
      const totalCount = updatedSchedules.length;
      const newPercentage = Math.round((completedCount / totalCount) * 100) || target.completionPercentage;

      const updatedProj = {
        ...target,
        weeklySchedules: updatedSchedules,
        completionPercentage: Math.max(target.completionPercentage, newPercentage),
      };

      await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', projectId);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));
    }
  };

  // Payment Requests Logic (Strict <= 50k & > 50k rules)
  const createPaymentRequest = async (
    projectId: string,
    workerId: string,
    category: PaymentCategory,
    amountEgp: number,
    notes: string
  ): Promise<PaymentRequest> => {
    const project = projects.find((p) => p.id === projectId);
    const worker = workers.find((w) => w.id === workerId);

    const requiresOwnerApproval = amountEgp > 50000;
    const initialStatus: PaymentRequest['status'] = requiresOwnerApproval
      ? 'pending_owner_approval'
      : 'approved_for_accountant';

    const newRequest: PaymentRequest = {
      id: `pay_${Date.now()}`,
      projectId,
      projectName: project?.name || 'مشروع موقع',
      engineerId: currentUser?.id || 'usr_eng_1',
      engineerName: currentUser?.name || 'مهندس الموقع',
      workerId,
      workerName: worker?.name || 'صنايعي',
      workerPhone: worker?.phone || '',
      workerWalletNumber: worker?.walletNumber || '',
      workerWalletType: worker?.walletType || 'Vodafone Cash',
      category,
      amountEgp,
      notes,
      status: initialStatus,
      createdAt: new Date().toISOString(),
      requiresOwnerApproval,
    };

    await supabase.from('payment_requests').insert([mapPaymentRequestToDb(newRequest)]);
    setPaymentRequests((prev) => [newRequest, ...prev]);

    addNotification({
      targetRole: requiresOwnerApproval ? 'Owner' : 'Accountant',
      title: requiresOwnerApproval ? 'طلب صرف يتجاوز 50,000 ج.م' : 'طلب صرف معتمد للمحاسب',
      message: `تم تقديم طلب صرف بمبلغ ${amountEgp.toLocaleString()} ج.م للعمالة/المقاول ${worker?.name || ''}`,
      type: 'payment_created',
      projectId,
    });

    return newRequest;
  };

  const approvePaymentByChief = async (requestId: string) => {
    const target = paymentRequests.find((r) => r.id === requestId);
    if (target) {
      const nextStatus = target.requiresOwnerApproval ? 'pending_owner_approval' : 'approved_for_accountant';
      const updated = {
        ...target,
        status: nextStatus as PaymentRequest['status'],
        approvedByChiefAt: new Date().toISOString(),
      };
      await supabase.from('payment_requests').update(mapPaymentRequestToDb(updated)).eq('id', requestId);
      setPaymentRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));
    }
  };

  const approvePaymentByOwner = async (requestId: string) => {
    const target = paymentRequests.find((r) => r.id === requestId);
    if (target) {
      const updated = {
        ...target,
        status: 'approved_for_accountant' as PaymentRequest['status'],
        approvedByOwnerAt: new Date().toISOString(),
      };
      await supabase.from('payment_requests').update(mapPaymentRequestToDb(updated)).eq('id', requestId);
      setPaymentRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));
    }
  };

  const rejectPayment = async (requestId: string, reason: string) => {
    const target = paymentRequests.find((r) => r.id === requestId);
    if (target) {
      const updated = {
        ...target,
        status: 'rejected' as PaymentRequest['status'],
        rejectionReason: reason,
      };
      await supabase.from('payment_requests').update(mapPaymentRequestToDb(updated)).eq('id', requestId);
      setPaymentRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));
    }
  };

  const completePaymentWithReceipt = async (requestId: string, receiptImage: string) => {
    const target = paymentRequests.find((r) => r.id === requestId);
    if (target) {
      const updated = {
        ...target,
        status: 'completed' as PaymentRequest['status'],
        disbursedAt: new Date().toISOString(),
        receiptImage,
      };
      await supabase.from('payment_requests').update(mapPaymentRequestToDb(updated)).eq('id', requestId);
      setPaymentRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));

      // Update project spent budget
      const proj = projects.find((p) => p.id === target.projectId);
      if (proj) {
        const updatedProj = { ...proj, spentEgp: proj.spentEgp + target.amountEgp };
        await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', proj.id);
        setProjects((prev) => prev.map((p) => (p.id === proj.id ? updatedProj : p)));
      }
    }
  };

  // Material Invoices
  const addMaterialInvoice = async (invoiceData: Omit<MaterialInvoice, 'id'>) => {
    const newInvoice: MaterialInvoice = {
      ...invoiceData,
      id: `inv_${Date.now()}`,
    };

    setMaterialInvoices((prev) => [newInvoice, ...prev]);

    if (invoiceData.status === 'مدفوع') {
      const proj = projects.find((p) => p.id === invoiceData.projectId);
      if (proj) {
        const updatedProj = { ...proj, spentEgp: proj.spentEgp + invoiceData.amountEgp };
        await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', proj.id);
        setProjects((prev) => prev.map((p) => (p.id === proj.id ? updatedProj : p)));
      }
    }
  };

  // Reports
  const addProgressReport = async (reportData: Omit<SiteProgressReport, 'id' | 'createdAt'>) => {
    const newReport: SiteProgressReport = {
      ...reportData,
      id: `rep_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    setReports((prev) => [newReport, ...prev]);

    const proj = projects.find((p) => p.id === reportData.projectId);
    if (proj) {
      const updatedProj = { ...proj, completionPercentage: reportData.progressPercentage };
      await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', proj.id);
      setProjects((prev) => prev.map((p) => (p.id === proj.id ? updatedProj : p)));
    }
  };

  // Project Stages & Progress Tracking
  const updateProjectStage = async (
    projectId: string,
    stageId: string,
    completionPercentage: number,
    notes?: string,
    inspectionPhotos?: string[]
  ) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;

    const currentStages =
      target.stages && target.stages.length > 0 ? target.stages : DEFAULT_PROJECT_STAGES;

    const updatedStages = currentStages.map((stg) => {
      if (stg.id === stageId) {
        return {
          ...stg,
          completionPercentage: Math.min(100, Math.max(0, completionPercentage)),
          notes: notes !== undefined ? notes : stg.notes,
          inspectionPhotos: inspectionPhotos !== undefined ? inspectionPhotos : stg.inspectionPhotos,
          updatedAt: new Date().toISOString(),
        };
      }
      return stg;
    });

    const overallAvg = Math.round(
      updatedStages.reduce((sum, s) => sum + s.completionPercentage, 0) / updatedStages.length
    );

    const updatedProj: Project = {
      ...target,
      stages: updatedStages,
      completionPercentage: overallAvg,
    };

    await supabase.from('projects').update(mapProjectToDb(updatedProj)).eq('id', projectId);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updatedProj : p)));

    addNotification({
      targetRole: 'Owner',
      title: 'تحديث مرحلة تنفيذ بالموقع',
      message: `تم تحديث نسبة إنجاز مرحلة في مشروع "${target.name}" إلى ${overallAvg}% بواسطة ${currentUser?.name || 'مهندس الموقع'}`,
      type: 'progress_updated',
      projectId,
    });
  };

  // Restricted Project Access for Site Engineers
  const accessibleProjects = projects.filter((p) => {
    if (!currentUser) return true;
    if (
      currentUser.role === 'Owner' ||
      currentUser.role === 'ChiefEngineer' ||
      currentUser.role === 'Accountant'
    ) {
      return true;
    }
    if (currentUser.role === 'SiteEngineer') {
      const isDirectlyAssigned = p.siteEngineerId === currentUser.id;
      const isListedInUserAssignedArr = currentUser.assignedProjectIds?.includes(p.id);

      const hasAnyAssignments =
        (currentUser.assignedProjectIds && currentUser.assignedProjectIds.length > 0) ||
        projects.some((pr) => pr.siteEngineerId === currentUser.id);

      // Fallback: If engineer has no specific assigned projects yet, show all active projects
      if (!hasAnyAssignments) return true;

      return isDirectlyAssigned || isListedInUserAssignedArr;
    }
    return true;
  });

  const sendUrgentDispatch = async (
    projectId: string,
    recipientEngineerId: string,
    message: string,
    priority: 'عالي جداً' | 'طارئ' | 'هام' = 'عالي جداً'
  ) => {
    const targetProj = projects.find((p) => p.id === projectId) || projects[0];
    const targetEng = users.find((u) => u.id === recipientEngineerId);

    const newDispatch: UrgentDispatch = {
      id: `disp_${Date.now()}`,
      senderName: currentUser?.name || 'المالك / المهندس الرئيسي',
      senderRole: (currentUser?.role as 'Owner' | 'ChiefEngineer') || 'Owner',
      projectId: targetProj?.id || 'p1',
      projectName: targetProj?.name || 'الموقع العام',
      recipientEngineerId,
      recipientEngineerName: targetEng?.name || 'مهندس الموقع',
      message,
      priority,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setDispatches((prev) => [newDispatch, ...prev]);
    addNotification({
      targetRole: 'SiteEngineer',
      title: `توجيه عاجل (${priority})`,
      message: message,
      type: 'dispatch',
    });
  };

  const markDispatchAsRead = async (dispatchId: string) => {
    setDispatches((prev) => prev.map((d) => (d.id === dispatchId ? { ...d, isRead: true } : d)));
  };

  // Computed alerts & counts
  const delayedSchedulesCount = projects.reduce((acc, proj) => {
    return acc + proj.weeklySchedules.filter((s) => s.status === 'delayed').length;
  }, 0);

  const pendingChiefApprovalsCount = paymentRequests.filter((r) => r.status === 'pending_chief').length;
  const pendingOwnerApprovalsCount = paymentRequests.filter(
    (r) => r.status === 'pending_owner' || r.status === 'pending_owner_approval'
  ).length;
  const pendingAccountantDisbursalsCount = paymentRequests.filter(
    (r) => r.status === 'approved_for_payment' || r.status === 'approved_for_accountant'
  ).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        users,
        loginAsRole,
        loginUser,
        registerUser,
        approveUser,
        rejectUser,
        updateUserRole,
        logout,

        isMobileFrame,
        toggleMobileFrame,

        isOffline,
        syncOfflineDrafts,

        workers,
        addWorker,
        updateWorker,
        deleteWorker,

        projects,
        accessibleProjects,
        addProject,
        assignEngineerToProject,
        addWeeklySchedule,
        updateScheduleStatus,
        updateProjectStage,

        notifications,
        unreadNotificationsCount,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,

        paymentRequests,
        createPaymentRequest,
        approvePaymentByChief,
        approvePaymentByOwner,
        rejectPayment,
        completePaymentWithReceipt,

        materialInvoices,
        addMaterialInvoice,

        reports,
        addProgressReport,

        dispatches,
        sendUrgentDispatch,
        markDispatchAsRead,

        delayedSchedulesCount,
        pendingOwnerApprovalsCount,
        pendingChiefApprovalsCount,
        pendingAccountantDisbursalsCount,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
