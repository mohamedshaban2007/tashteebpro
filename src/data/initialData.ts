import { User, Worker, Project, PaymentRequest, MaterialInvoice, SiteProgressReport, UrgentDispatch } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr_owner_1',
    name: 'م. أسامة الشريف',
    email: 'owner@tashteeb.eg',
    phone: '01000000001',
    role: 'Owner',
    status: 'approved',
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr_chief_1',
    name: 'د.م. طارق الحسين',
    email: 'chief@tashteeb.eg',
    phone: '01000000002',
    role: 'ChiefEngineer',
    status: 'approved',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr_eng_1',
    name: 'م. أحمد مصطفى',
    email: 'eng.ahmed@tashteeb.eg',
    phone: '01000000003',
    role: 'SiteEngineer',
    status: 'approved',
    assignedProjectIds: [],
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'usr_acc_1',
    name: 'أ. محمود السعيد',
    email: 'acc.mahmoud@tashteeb.eg',
    phone: '01000000005',
    role: 'Accountant',
    status: 'approved',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  },
];

export const INITIAL_WORKERS: Worker[] = [];
export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_PAYMENT_REQUESTS: PaymentRequest[] = [];
export const INITIAL_MATERIAL_INVOICES: MaterialInvoice[] = [];
export const INITIAL_REPORTS: SiteProgressReport[] = [];
export const INITIAL_DISPATCHES: UrgentDispatch[] = [];
