import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Project, WeeklyScheduleItem, UserRole } from '../types';
import { NewProjectModal } from '../components/NewProjectModal';
import { ProjectStagesTracker } from '../components/ProjectStagesTracker';
import { ExportPdfModal } from '../components/ExportPdfModal';
import { GlobalSearchFilter, SearchFilterState } from '../components/GlobalSearchFilter';
import {
  Building,
  Plus,
  AlertTriangle,
  Send,
  Users,
  CheckCircle2,
  Clock,
  DollarSign,
  Briefcase,
  ChevronLeft,
  Calendar,
  X,
  ShieldCheck,
  Phone,
  FileText,
  Sparkles,
  UserCheck,
  UserX,
  Shield,
  User as UserIcon,
  Printer,
  Download,
} from 'lucide-react';

export const OwnerHomeScreen: React.FC = () => {
  const {
    currentUser,
    projects,
    accessibleProjects,
    addProject,
    users,
    approveUser,
    rejectUser,
    updateUserRole,
    assignEngineerToProject,
    addWeeklySchedule,
    updateScheduleStatus,
    paymentRequests,
    materialInvoices,
    approvePaymentByOwner,
    rejectPayment,
    sendUrgentDispatch,
    delayedSchedulesCount,
    pendingOwnerApprovalsCount,
    updateProjectStage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'projects' | 'schedules' | 'payments' | 'dispatch' | 'users'>('projects');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [pendingRolesMap, setPendingRolesMap] = useState<Record<string, UserRole>>({});

  // Export PDF Modal State
  const [exportProject, setExportProject] = useState<Project | null>(null);

  // Global Search/Filter state
  const [filters, setFilters] = useState<SearchFilterState>({
    searchQuery: '',
    dateRange: 'all',
    category: 'all',
    projectId: 'all',
    status: 'all',
  });
  
  // Modals state
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isNewScheduleModalOpen, setIsNewScheduleModalOpen] = useState(false);

  // New Project Form
  const [projName, setProjName] = useState('');
  const [projLoc, setProjLoc] = useState('');
  const [projClient, setProjClient] = useState('');
  const [projType, setProjType] = useState<Project['type']>('فيلا');
  const [projBudget, setProjBudget] = useState('');
  const [projEngId, setProjEngId] = useState('');

  // New Schedule Form
  const [schWeekNum, setSchWeekNum] = useState<number>(1);
  const [schTitle, setSchTitle] = useState('');
  const [schTarget, setSchTarget] = useState('');
  const [schStart, setSchStart] = useState('');
  const [schEnd, setSchEnd] = useState('');

  // Urgent Dispatch Form
  const [dispatchMsg, setDispatchMsg] = useState('');
  const [dispatchPriority, setDispatchPriority] = useState<'عالي جداً' | 'طارئ' | 'هام'>('عالي جداً');

  // Rejection modal
  const [rejectReqId, setRejectReqId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const siteEngineers = users.filter((u) => u.role === 'SiteEngineer' && u.status === 'approved');
  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  // Dynamically update selected project when projects list changes
  React.useEffect(() => {
    if (projects.length > 0) {
      if (!selectedProjectId || !projects.some((p) => p.id === selectedProjectId)) {
        setSelectedProjectId(projects[0].id);
      }
    }
  }, [projects]);

  const pendingOwnerPayments = paymentRequests.filter(
    (r) => r.status === 'pending_owner' || r.status === 'pending_owner_approval'
  );

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName || !projLoc || !projBudget) return;

    const eng = siteEngineers.find((u) => u.id === projEngId);

    addProject({
      name: projName,
      location: projLoc,
      clientName: projClient || 'عميل محلي',
      type: projType,
      status: 'نشط',
      siteEngineerId: projEngId || undefined,
      siteEngineerName: eng?.name || undefined,
      budgetEgp: Number(projBudget),
      startDate: new Date().toISOString().split('T')[0],
    });

    setProjName('');
    setProjLoc('');
    setProjClient('');
    setProjBudget('');
    setIsNewProjectModalOpen(false);
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !schTitle || !schTarget) return;

    addWeeklySchedule(selectedProjectId, {
      weekNumber: schWeekNum,
      title: schTitle,
      targetDescription: schTarget,
      startDate: schStart || new Date().toISOString().split('T')[0],
      endDate: schEnd || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: 'on_track',
    });

    setSchTitle('');
    setSchTarget('');
    setIsNewScheduleModalOpen(false);
  };

  const handleSendDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !dispatchMsg) return;

    if (!selectedProject.siteEngineerId) {
      alert('يرجى تعيين مهندس موقع لهذا المشروع أولاً قبل إرسال توجيه عاجل!');
      return;
    }

    sendUrgentDispatch(
      selectedProject.id,
      selectedProject.siteEngineerId,
      dispatchMsg,
      dispatchPriority
    );

    setDispatchMsg('');
    alert('تم إرسال التوجيه العاجل بنجاح إلى شاشة مهندس الموقع!');
  };

  return (
    <div className="p-3 sm:p-4 max-w-md mx-auto space-y-5 dir-rtl font-sans text-[#E0E0E0] pb-24">
      
      {/* Top Welcome Banner */}
      <div className="p-5 bg-gradient-to-r from-[#F27D26]/20 via-[#F27D26]/10 to-[#0A0A0A] border border-[#F27D26]/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#F27D26] text-black flex items-center justify-center font-bold shadow-lg shadow-[#F27D26]/20 shrink-0">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
              لوحة تحكم المالك / صاحب العمل
            </h1>
            <p className="text-xs text-orange-200/80 mt-0.5">
              متابعة المشاريع، المخططات الأسبوعية، اعتماد الصرف وتوجيه المهندسين
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsNewProjectModalOpen(true)}
          className="px-4 py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-xl text-xs flex items-center gap-2 transition shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" /> إضافة مشروع / وحدة جديدة
        </button>
      </div>

      {/* Overdue Delay Automated Warning Banner */}
      {delayedSchedulesCount > 0 && (
        <div className="p-4 bg-rose-950/30 border border-rose-900/50 rounded-xl text-rose-300 flex items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 bg-rose-950/60 rounded-lg text-rose-400 shrink-0">
              <AlertTriangle className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-200">
                تنبيه آلي: يوجد ({delayedSchedulesCount}) بند متأخر في الجداول الأسبوعية!
              </h3>
              <p className="text-xs text-rose-300/80 mt-0.5">
                تنبيه فوري للمالك: تم تسجيل تأخير فني في بعض مراحل التنفيذ الأسبوعية من قبل المهندسين.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('schedules')}
            className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-lg text-xs hover:bg-rose-500 transition shrink-0"
          >
            عرض التأخيرات
          </button>
        </div>
      )}

      {/* Pending High-Value Approvals Banner (> 50,000 EGP) */}
      {pendingOwnerApprovalsCount > 0 && (
        <div className="p-4 bg-[#421C0E] border border-[#F27D26]/40 rounded-xl text-[#F27D26] flex items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 bg-[#1A0A05] rounded-lg text-[#F27D26] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-orange-200">
                طلبات صرف تتجاوز 50,000 ج.م تتطلب موافقة المالك! ({pendingOwnerApprovalsCount})
              </h3>
              <p className="text-xs text-orange-200/80 mt-0.5">
                قاعدة الصرف المالي: المبالغ التي تتجاوز 50 ألف جنيه تحتاج اعتماد صريح منك قبل إرسالها للمحاسب.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('payments')}
            className="px-3.5 py-1.5 bg-[#F27D26] text-black font-bold rounded-lg text-xs hover:brightness-110 transition shrink-0"
          >
            مراجعة الصرف الآن
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#222222] gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
        <button
          onClick={() => setActiveTab('projects')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'projects'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Building className="w-4 h-4" /> إدارة المشاريع والمهندسين ({projects.length})
        </button>

        <button
          onClick={() => setActiveTab('schedules')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'schedules'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4" /> المخطط الأسبوعي وتنبيهات التأخير
          {delayedSchedulesCount > 0 && (
            <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] font-mono">
              {delayedSchedulesCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'payments'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <DollarSign className="w-4 h-4" /> اعتمادات الصرف الكبرى (&gt; 50,000 ج.م)
          {pendingOwnerApprovalsCount > 0 && (
            <span className="px-1.5 py-0.2 bg-[#421C0E] text-[#F27D26] border border-[#F27D26]/40 rounded-full text-[10px] font-mono font-bold">
              {pendingOwnerApprovalsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('dispatch')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'dispatch'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Send className="w-4 h-4" /> إرسال توجيهات عاجلة
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" /> موافقة الحسابات وإدارة المستخدمين
          {users.filter((u) => u.status === 'pending').length > 0 && (
            <span className="px-1.5 py-0.2 bg-amber-500 text-black font-bold rounded-full text-[10px] font-mono animate-pulse">
              {users.filter((u) => u.status === 'pending').length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: PROJECTS & ENGINEER ASSIGNMENT */}
      {activeTab === 'projects' && (
        <div className="space-y-4 w-full">
          {projects.map((proj) => {
            const spentPercent = Math.round((proj.spentEgp / proj.budgetEgp) * 100);

            return (
              <div
                key={proj.id}
                className="w-full bg-[#0F0F0F] border border-[#222222] rounded-xl p-5 sm:p-6 space-y-4 hover:border-[#333333] transition shadow-lg"
              >
                {/* Header: Project Name, Location, Client & Completion */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#222222] pb-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/30 text-xs font-bold">
                        {proj.type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-[#111111] text-[#888888] border border-[#222222] text-xs font-medium">
                        الحالة: {proj.status}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug">
                      {proj.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#888888] flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Building className="w-3.5 h-3.5 text-[#F27D26] shrink-0" /> {proj.location}
                      </span>
                      <span>•</span>
                      <span>
                        العميل: <strong className="text-[#E0E0E0]">{proj.clientName}</strong>
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-start md:self-auto">
                    <button
                      onClick={() => setExportProject(proj)}
                      className="px-3.5 py-2 bg-[#222222] hover:bg-[#333333] border border-[#333333] text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#F27D26]" /> تصدير تقرير PDF
                    </button>

                    <div className="text-left font-mono">
                      <span className="text-[11px] text-[#888888] block">نسبة الإنجاز</span>
                      <span className="text-xl font-bold text-emerald-400">
                        {proj.completionPercentage}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Project Stages & Milestones Tracker */}
                <ProjectStagesTracker
                  project={proj}
                  canEdit={true}
                  onUpdateStage={(stageId, percentage, notes, photos) =>
                    updateProjectStage(proj.id, stageId, percentage, notes, photos)
                  }
                />

                {/* Site Engineer Assignment selector */}
                <div className="p-4 bg-[#050505] border border-[#222222] rounded-lg space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs text-[#888888] font-bold flex items-center gap-1.5 shrink-0">
                      <Briefcase className="w-4 h-4 text-[#F27D26]" /> تعيين مهندس الموقع المسئول:
                    </label>
                    {proj.siteEngineerName && (
                      <p className="text-xs text-emerald-400 font-medium">
                        ✓ المعين حالياً: <span className="font-bold">{proj.siteEngineerName}</span>
                      </p>
                    )}
                  </div>

                  <select
                    value={proj.siteEngineerId || ''}
                    onChange={(e) => {
                      const eng = siteEngineers.find((u) => u.id === e.target.value);
                      assignEngineerToProject(
                        proj.id,
                        e.target.value,
                        eng?.name || 'غير محدد'
                      );
                    }}
                    className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26] font-medium transition cursor-pointer"
                  >
                    <option value="">-- اختر مهندس الموقع --</option>
                    {siteEngineers.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.name} ({eng.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Budget progress bar */}
                <div className="p-4 bg-[#050505] border border-[#222222] rounded-lg space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <span className="text-[#888888]">
                      المصروف حتى الآن: <strong className="text-white font-mono font-bold text-sm">{proj.spentEgp.toLocaleString()} ج.م</strong>
                    </span>
                    <span className="text-[#888888]">
                      إجمالي الميزانية: <strong className="text-[#F27D26] font-mono font-bold text-sm">{proj.budgetEgp.toLocaleString()} ج.م</strong>
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#111111] rounded-full overflow-hidden border border-[#222222]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        spentPercent > 90 ? 'bg-rose-500' : 'bg-[#F27D26]'
                      }`}
                      style={{ width: `${Math.min(spentPercent, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#555555] text-xs">
                    تاريخ البدء: <strong className="font-mono text-[#888888]">{proj.startDate}</strong>
                  </span>
                  <button
                    onClick={() => {
                      setSelectedProjectId(proj.id);
                      setActiveTab('schedules');
                    }}
                    className="px-4 py-2 bg-[#111111] hover:bg-[#1A1A1A] border border-[#222222] text-[#F27D26] hover:text-orange-400 rounded-lg text-xs transition flex items-center gap-1.5 font-bold cursor-pointer"
                  >
                    إدارة المخطط والجدول الزمني <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: WEEKLY SCHEDULE PLANNER & DELAY WARNER */}
      {activeTab === 'schedules' && (
        <div className="space-y-6">
          
          {/* Project Selector & Add Schedule Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-xs text-[#888888] font-bold shrink-0">اختر المشروع:</span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold w-full sm:w-64"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setIsNewScheduleModalOpen(true)}
              className="px-4 py-2 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" /> إضافة هدف أسبوعي جديد للمشروع
            </button>
          </div>

          {/* Schedule Timeline Slots */}
          {selectedProject ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> الجدول الزمني ومراحل التنفيذ: {selectedProject.name}
                </h3>
                <span className="text-xs text-[#888888] font-mono">
                  إجمالي الأسابيع المخططة: {selectedProject.weeklySchedules.length}
                </span>
              </div>

              {selectedProject.weeklySchedules.length === 0 ? (
                <p className="p-8 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl text-xs">
                  لم يتم إضافة أهداف أسبوعية لهذا المشروع حتى الآن. اضغط فوق لإضافة هدف.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedProject.weeklySchedules.map((sch) => (
                    <div
                      key={sch.id}
                      className={`p-4 rounded-xl border transition space-y-3 ${
                        sch.status === 'delayed'
                          ? 'bg-rose-950/20 border-rose-900/50'
                          : 'bg-[#0F0F0F] border-[#222222]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#222222] pb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="px-3 py-1 rounded bg-[#F27D26]/20 text-[#F27D26] font-bold font-mono text-xs border border-[#F27D26]/30">
                            الأسبوع {sch.weekNumber}
                          </span>
                          <h4 className="text-sm font-bold text-white">{sch.title}</h4>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2">
                          {sch.status === 'completed' && (
                            <span className="px-2.5 py-1 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 text-xs font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> مكتمل
                            </span>
                          )}
                          {sch.status === 'on_track' && (
                            <span className="px-2.5 py-1 rounded bg-blue-950/40 text-blue-400 border border-blue-800/40 text-xs font-bold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> جاري التنفيذ
                            </span>
                          )}
                          {sch.status === 'delayed' && (
                            <span className="px-2.5 py-1 rounded bg-rose-950/40 text-rose-400 border border-rose-900/50 text-xs font-bold flex items-center gap-1 animate-pulse">
                              <AlertTriangle className="w-3.5 h-3.5" /> متأخر عن الموعد!
                            </span>
                          )}

                          {/* Status Change Buttons for Owner */}
                          <select
                            value={sch.status}
                            onChange={(e) => {
                              const newStatus = e.target.value as any;
                              let reason = sch.delayedReason;
                              if (newStatus === 'delayed') {
                                reason = prompt('أدخل سبب التأخير الفني للمشروع:', sch.delayedReason || 'تأخر التوريد أو استلام الموقع') || 'تأخير غير محدد';
                              }
                              updateScheduleStatus(selectedProject.id, sch.id, newStatus, reason);
                            }}
                            className="px-2.5 py-1 bg-[#111111] border border-[#222222] rounded-lg text-xs text-[#E0E0E0] focus:outline-none"
                          >
                            <option value="on_track">جاري التنفيذ</option>
                            <option value="completed">مكتمل بنجاح</option>
                            <option value="delayed">تسجيل متأخر (Delay)</option>
                          </select>
                        </div>
                      </div>

                      <p className="text-xs text-[#E0E0E0] leading-relaxed">
                        {sch.targetDescription}
                      </p>

                      {/* Delayed Alert Cause Box */}
                      {sch.status === 'delayed' && (
                        <div className="p-3 bg-rose-950/60 border border-rose-900/50 rounded-lg text-xs text-rose-300 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="block text-rose-200">سبب التأخير المسجل:</strong>
                            <span>{sch.delayedReason || 'لم يتم تسجيل السبب تفصيلياً'}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-[#555555] font-mono pt-1">
                        <span>الفترة المخططة: من {sch.startDate} إلى {sch.endDate}</span>
                        <span>الموقع المسئول: {selectedProject.siteEngineerName || 'غير معين'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* TAB 3: HIGH-VALUE PAYMENT APPROVALS (> 50,000 EGP) */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-1">
            <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> قرارات الصرف المالي للمالك (&gt; 50,000 ج.م)
            </h3>
            <p className="text-xs text-[#888888]">
              قاعدة الاعتماد: أورد النظام شرط الموافقة الصريحة للمالك على أي مستخلص أو سلفة تتجاوز 50 ألف جنيه مصري قبل إرسالها للمحاسب للتنفيذ.
            </p>
          </div>

          {pendingOwnerPayments.length === 0 ? (
            <div className="p-12 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-2">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 stroke-1" />
              <p className="text-sm font-bold text-[#E0E0E0]">لا توجد طلبات صرف معلقة تتطلب موافقتك حالياً</p>
              <p className="text-xs">جميع المستخلصات التي تتجاوز 50 ألف جنيه معتمدة وموجهة للمحاسب.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingOwnerPayments.map((req) => (
                <div
                  key={req.id}
                  className="p-5 bg-[#0F0F0F] border border-[#F27D26]/40 rounded-xl space-y-4 shadow-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222222] pb-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40 text-[10px] font-bold">
                        {req.category}
                      </span>
                      <h4 className="text-base font-bold text-white mt-1">
                        {req.projectName}
                      </h4>
                      <p className="text-xs text-[#888888]">
                        بواسطة المهندس: {req.engineerName}
                      </p>
                    </div>

                    <div className="text-right sm:text-left">
                      <span className="text-xs text-[#888888] block">المبلغ المطلوب:</span>
                      <span className="text-2xl font-bold text-[#F27D26] font-mono">
                        {req.amountEgp.toLocaleString()} ج.م
                      </span>
                    </div>
                  </div>

                  {/* Worker Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[#050505] border border-[#222222] rounded-lg text-xs">
                    <div>
                      <span className="text-[#555555] block text-[10px]">الصنايعي المستفيد:</span>
                      <strong className="text-white text-sm">{req.workerName}</strong>
                      <span className="text-[#888888] block text-[11px] font-mono mt-0.5">
                        <Phone className="w-3 h-3 inline ml-1" /> {req.workerPhone}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#555555] block text-[10px]">المحفظة / التحويل:</span>
                      <span className="text-emerald-400 font-bold font-mono text-sm block">
                        {req.workerWalletType}: {req.workerWalletNumber}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#E0E0E0] bg-[#050505] p-3 rounded-lg border border-[#222222]">
                    <strong>بيان وملاحظات الطلب:</strong> {req.notes}
                  </p>

                  {/* Action buttons for Owner */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => {
                        setRejectReqId(req.id);
                        setRejectReason('');
                      }}
                      className="px-4 py-2 border border-rose-900/50 text-rose-400 hover:bg-rose-950/20 font-bold rounded-lg text-xs transition"
                    >
                      رفض الطلب
                    </button>

                    <button
                      onClick={() => approvePaymentByOwner(req.id)}
                      className="px-6 py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition flex items-center gap-2 shadow-lg shadow-[#F27D26]/20"
                    >
                      <CheckCircle2 className="w-4 h-4" /> موافقة المالك واعتماد التحويل فوراً
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: DIRECT URGENT DISPATCH */}
      {activeTab === 'dispatch' && (
        <div className="max-w-2xl mx-auto bg-[#0F0F0F] border border-[#222222] rounded-xl p-6 space-y-5 shadow-xl">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#F27D26] flex items-center gap-2">
              <Send className="w-5 h-5" /> إرسال تعليمات عاجلة جداً لشاشة المهندس
            </h3>
            <p className="text-xs text-[#888888]">
              يتم إرسال التعليمات مباشرة لتظهر في المربع العاجل الخاص بمهندس الموقع المعين فور دخوله.
            </p>
          </div>

          <form onSubmit={handleSendDispatch} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#E0E0E0] block mb-1.5">اختر المشروع المستهدف</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.siteEngineerName ? `المهندس: ${p.siteEngineerName}` : 'بدون مهندس معين'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#E0E0E0] block mb-1.5">درجة الأهمية والخطورة</label>
              <select
                value={dispatchPriority}
                onChange={(e) => setDispatchPriority(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
              >
                <option value="عالي جداً">عالي جداً (توقف وإجراء فوري)</option>
                <option value="طارئ">طارئ (تعديل كراسة المواصفات)</option>
                <option value="هام">هام (ملاحظات استلام)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#E0E0E0] block mb-1.5">نص التعليمات والتوجيهات العاجلة</label>
              <textarea
                required
                rows={4}
                value={dispatchMsg}
                onChange={(e) => setDispatchMsg(e.target.value)}
                placeholder="أكتب التوجيه الفني الصارم هنا..."
                className="w-full p-3.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-[#F27D26]/20"
            >
              <Send className="w-4 h-4" /> إرسال التوجيه العاجل فوراً
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: USER APPROVALS & ROLE MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-[#F27D26]" /> إدارة موافقات الحسابات وأدوار الفنيين
              </h2>
              <p className="text-xs text-[#888888] mt-0.5">
                يمكن للمالك مراجعة الحسابات المعلقة، الموافقة عليها، وتخصيص دورها الوظيفي بمرونة.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono shrink-0">
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold rounded-lg">
                قيد الانتظار: {users.filter((u) => u.status === 'pending').length}
              </span>
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold rounded-lg">
                معتمدون: {users.filter((u) => u.status === 'approved').length}
              </span>
            </div>
          </div>

          {/* Section 1: Pending Approvals */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#F27D26] uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> طلبات التسجيل الجديدة في انتظار موافقة المالك
            </h3>

            {users.filter((u) => u.status === 'pending').length === 0 ? (
              <div className="p-8 text-center bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-white">لا توجد طلبات حسابات معلقة حالياً</p>
                <p className="text-xs text-[#888888]">جميع الحسابات المسجلة تم مراجعتها واعتمادها بنجاح.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {users
                  .filter((u) => u.status === 'pending')
                  .map((user) => {
                    const currentSelectedRole = pendingRolesMap[user.id] || user.role;
                    return (
                      <div
                        key={user.id}
                        className="p-5 bg-[#0F0F0F] border border-amber-500/30 rounded-xl space-y-4 hover:border-amber-500/60 transition shadow-lg relative overflow-hidden"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.avatarUrl}
                              alt={user.name}
                              className="w-12 h-12 rounded-full border border-[#333333] object-cover"
                            />
                            <div>
                              <h4 className="font-bold text-white text-sm">{user.name}</h4>
                              <p className="text-xs font-mono text-[#888888]">{user.email}</p>
                              {user.phone && <p className="text-[11px] font-mono text-[#666666]">📱 {user.phone}</p>}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-bold shrink-0">
                            قيد الانتظار
                          </span>
                        </div>

                        {/* Role selection for approval */}
                        <div className="p-3 bg-[#050505] border border-[#222222] rounded-lg space-y-1.5">
                          <label className="text-[11px] text-[#888888] font-bold block">
                            تحديد الدور الوظيفي عند الاعتماد:
                          </label>
                          <select
                            value={currentSelectedRole}
                            onChange={(e) =>
                              setPendingRolesMap((prev) => ({
                                ...prev,
                                [user.id]: e.target.value as UserRole,
                              }))
                            }
                            className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-md text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
                          >
                            <option value="SiteEngineer">مهندس موقع (Site Engineer)</option>
                            <option value="ChiefEngineer">المهندس المسؤول الرئيسي (Chief Engineer)</option>
                            <option value="Accountant">محاسب مالي (Accountant)</option>
                            <option value="Owner">مالك المشروع (Owner)</option>
                          </select>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => approveUser(user.id, currentSelectedRole)}
                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                          >
                            <UserCheck className="w-4 h-4" /> اعتماد وموافقة الحساب
                          </button>
                          <button
                            onClick={() => rejectUser(user.id)}
                            className="px-4 py-2.5 bg-rose-950/40 border border-rose-900/50 hover:bg-rose-900/60 text-rose-400 font-bold rounded-lg text-xs transition flex items-center gap-1"
                          >
                            <UserX className="w-4 h-4" /> رفض
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Section 2: Approved System Users */}
          <div className="space-y-3 pt-4 border-t border-[#222222]">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> فريق العمل والمستخدمين المعتمدين بالفريق
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users
                .filter((u) => u.status === 'approved')
                .map((user) => (
                  <div
                    key={user.id}
                    className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl flex items-center justify-between gap-3 hover:border-[#333333] transition"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-10 h-10 rounded-full border border-[#222222] object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-xs">{user.name}</h4>
                          {user.id === currentUser?.id && (
                            <span className="text-[10px] bg-[#F27D26]/20 text-[#F27D26] px-1.5 py-0.2 rounded font-bold">
                              أنت
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-[#888888]">{user.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={user.role}
                        onChange={(e) => updateUserRole(user.id, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 bg-[#111111] border border-[#222222] rounded-lg text-[11px] text-white focus:outline-none focus:border-[#F27D26] font-bold"
                      >
                        <option value="Owner">المالك (Owner)</option>
                        <option value="ChiefEngineer">مهندس رئيسي (Chief Eng)</option>
                        <option value="SiteEngineer">مهندس موقع (Site Eng)</option>
                        <option value="Accountant">محاسب (Accountant)</option>
                      </select>

                      {user.id !== currentUser?.id && (
                        <button
                          onClick={() => rejectUser(user.id)}
                          title="تعليق / إلغاء اعتماد الحساب"
                          className="p-1.5 text-[#666666] hover:text-rose-400 rounded-lg hover:bg-rose-950/20 transition"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* NEW PROJECT MODAL */}
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
      />

      {/* NEW SCHEDULE ITEM MODAL */}
      {isNewScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3">
          <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#222222] pb-3">
              <h3 className="font-bold text-[#F27D26] text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4" /> إضافة هدف أسبوعي
              </h3>
              <button onClick={() => setIsNewScheduleModalOpen(false)} className="text-[#888888] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="space-y-3">
              <div>
                <label className="text-xs text-[#888888] block mb-1">رقم الأسبوع</label>
                <input
                  type="number"
                  value={schWeekNum}
                  onChange={(e) => setSchWeekNum(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-[#888888] block mb-1">عنوان المرحلة الأسبوعية *</label>
                <input
                  type="text"
                  required
                  value={schTitle}
                  onChange={(e) => setSchTitle(e.target.value)}
                  placeholder="مثال: أعمال صب واستلام السيراميك"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs text-[#888888] block mb-1">تفاصيل المستهدف والبنود المطلوبة *</label>
                <textarea
                  required
                  rows={3}
                  value={schTarget}
                  onChange={(e) => setSchTarget(e.target.value)}
                  placeholder="تفاصيل التنفيذ والتأكيدات الفنية..."
                  className="w-full p-3 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#888888] block mb-1">تاريخ البدء</label>
                  <input
                    type="date"
                    value={schStart}
                    onChange={(e) => setSchStart(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#888888] block mb-1">تاريخ التسليم</label>
                  <input
                    type="date"
                    value={schEnd}
                    onChange={(e) => setSchEnd(e.target.value)}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewScheduleModalOpen(false)}
                  className="px-3 py-2 border border-[#222222] rounded-lg text-xs text-[#888888]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#F27D26] text-black font-bold rounded-lg text-xs hover:brightness-110"
                >
                  حفظ الهدف الأسبوعي
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectReqId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3">
          <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-rose-400 text-sm">سبب رفض طلب الصرف</h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="اكتب سبب الرفض لتوضيحه للمهندس..."
              className="w-full p-3 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectReqId(null)}
                className="px-3 py-2 border border-[#222222] rounded-lg text-xs text-[#888888]"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  rejectPayment(rejectReqId, rejectReason || 'تم الرفض بواسطة المالك');
                  setRejectReqId(null);
                }}
                className="px-4 py-2 bg-rose-600 text-white font-bold rounded-lg text-xs hover:bg-rose-500"
              >
                تأكيد الرفض
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXPORT PDF MODAL */}
      {exportProject && (
        <ExportPdfModal
          isOpen={!!exportProject}
          onClose={() => setExportProject(null)}
          project={exportProject}
          paymentRequests={paymentRequests}
          materialInvoices={materialInvoices}
        />
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-[#222222] max-w-md mx-auto">
        <div className="grid grid-cols-5 h-16 items-center dir-rtl px-1">
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'projects' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <Building className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">المشاريع</span>
          </button>

          <button
            onClick={() => setActiveTab('schedules')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition relative ${
              activeTab === 'schedules' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <div className="relative">
              <Calendar className="w-5 h-5" />
              {delayedSchedulesCount > 0 && (
                <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-rose-600 text-white rounded-full text-[9px] font-bold font-mono">
                  {delayedSchedulesCount}
                </span>
              )}
            </div>
            <span className="text-[10px] truncate max-w-full">الجداول</span>
          </button>

          <button
            onClick={() => setActiveTab('payments')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition relative ${
              activeTab === 'payments' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <div className="relative">
              <DollarSign className="w-5 h-5" />
              {pendingOwnerPayments.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-[#F27D26] text-black rounded-full text-[9px] font-bold font-mono">
                  {pendingOwnerPayments.length}
                </span>
              )}
            </div>
            <span className="text-[10px] truncate max-w-full">الاعتمادات</span>
          </button>

          <button
            onClick={() => setActiveTab('dispatch')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'dispatch' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <Send className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">التوجيهات</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'users' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">المستخدمين</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
