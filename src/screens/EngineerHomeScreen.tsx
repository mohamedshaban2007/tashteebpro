import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Worker, PaymentCategory, Project } from '../types';
import { FileUploadInput } from '../components/FileUploadInput';
import { ProjectStagesTracker } from '../components/ProjectStagesTracker';
import { ExportPdfModal } from '../components/ExportPdfModal';
import { GlobalSearchFilter, SearchFilterState } from '../components/GlobalSearchFilter';
import {
  Briefcase,
  Plus,
  Send,
  Users,
  CheckCircle2,
  Clock,
  DollarSign,
  Phone,
  Wallet,
  FileText,
  Image,
  AlertTriangle,
  Bell,
  Sparkles,
  ChevronDown,
  X,
  Printer,
  Download,
} from 'lucide-react';

interface Props {
  onOpenWorkerDirectory: (onSelect?: (worker: Worker) => void) => void;
}

export const EngineerHomeScreen: React.FC<Props> = ({ onOpenWorkerDirectory }) => {
  const {
    currentUser,
    projects,
    accessibleProjects,
    workers,
    createPaymentRequest,
    paymentRequests,
    materialInvoices,
    addProgressReport,
    dispatches,
    markDispatchAsRead,
    updateScheduleStatus,
    updateProjectStage,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'request_payment' | 'my_units' | 'add_report' | 'dispatches'>('request_payment');

  // Assigned projects for this engineer
  const myProjects = accessibleProjects.length > 0 ? accessibleProjects : projects;
  const activeProject = myProjects[0] || projects[0];

  // PDF Export Modal State
  const [selectedExportProject, setSelectedExportProject] = useState<Project | null>(null);

  // Search and Filter State
  const [filters, setFilters] = useState<SearchFilterState>({
    searchQuery: '',
    dateRange: 'all',
    category: 'all',
    projectId: 'all',
    status: 'all',
  });

  // PAYMENT REQUEST FORM STATE
  const [payProjectId, setPayProjectId] = useState<string>(activeProject?.id || '');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(workers[0] || null);
  const [payCategory, setPayCategory] = useState<PaymentCategory>('دفعة تحت الحساب / سلفة');
  const [payAmount, setPayAmount] = useState<string>('');
  const [payNotes, setPayNotes] = useState<string>('');

  // PROGRESS REPORT FORM STATE
  const [repProjectId, setRepProjectId] = useState<string>(activeProject?.id || '');
  const [repWeekNum, setRepWeekNum] = useState<number>(1);
  const [repPercentage, setRepPercentage] = useState<number>(50);
  const [repSummary, setRepSummary] = useState<string>('');
  const [repTechNotes, setRepTechNotes] = useState<string>('');
  const [repPhotos, setRepPhotos] = useState<string[]>([]);

  // Dynamically update selected project in forms when myProjects updates
  React.useEffect(() => {
    if (myProjects.length > 0) {
      if (!payProjectId || !myProjects.some((p) => p.id === payProjectId)) {
        setPayProjectId(myProjects[0].id);
      }
      if (!repProjectId || !myProjects.some((p) => p.id === repProjectId)) {
        setRepProjectId(myProjects[0].id);
      }
    }
  }, [myProjects]);

  // Filter urgent dispatches for this engineer
  const myDispatches = dispatches.filter(
    (d) => d.recipientEngineerId === currentUser?.id || currentUser?.role === 'SiteEngineer'
  );
  const unreadDispatchesCount = myDispatches.filter((d) => !d.isRead).length;

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payProjectId || !selectedWorker || !payAmount) {
      alert('يرجى التأكد من اختيار المشروع، الصنايعي، والمبلغ المطلوب');
      return;
    }

    const amountNum = Number(payAmount);
    createPaymentRequest(
      payProjectId,
      selectedWorker.id,
      payCategory,
      amountNum,
      payNotes
    );

    setPayAmount('');
    setPayNotes('');

    if (amountNum > 50000) {
      alert('المبلغ يتجاوز 50,000 ج.م - تم إرسال الطلب للمالك للاعتماد أولاً');
    } else {
      alert('تم إرسال الطلب للمحاسب للتحويل مباشرة');
    }
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repProjectId || !repSummary) return;

    const targetProj = projects.find((p) => p.id === repProjectId);

    const defaultPhotos = [
      'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&auto=format&fit=crop&q=80',
    ];

    addProgressReport({
      projectId: repProjectId,
      projectName: targetProj?.name || 'الموقع',
      engineerId: currentUser?.id || 'usr_eng_1',
      engineerName: currentUser?.name || 'مهندس الموقع',
      weekNumber: repWeekNum,
      progressPercentage: repPercentage,
      summary: repSummary,
      technicalNotes: repTechNotes,
      photos: repPhotos.length > 0 ? repPhotos : defaultPhotos,
    });

    setRepSummary('');
    setRepTechNotes('');
    setRepPhotos([]);
    alert('تم إضافة تقرير الإنجاز الأسبوعي الميداني بالصور بنجاح!');
  };

  const myPaymentHistory = paymentRequests.filter(
    (r) => r.engineerId === currentUser?.id || currentUser?.role === 'SiteEngineer'
  );

  return (
    <div className="p-3 sm:p-4 max-w-md mx-auto space-y-5 dir-rtl font-sans text-[#E0E0E0] pb-24">
      
      {/* Banner */}
      <div className="p-5 bg-gradient-to-r from-[#F27D26]/20 via-[#F27D26]/10 to-[#0A0A0A] border border-[#F27D26]/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#F27D26] text-black flex items-center justify-center font-bold shadow-lg shadow-[#F27D26]/20 shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              لوحة تحكم مهندس الموقع (Site Engineer)
            </h1>
            <p className="text-xs text-orange-200/80 mt-0.5">
              طلب المستخلصات المالية للصنايعية، إدخال تقارير الإنجاز واستلام التوجيهات
            </p>
          </div>
        </div>

        {/* Quick Worker Directory Trigger */}
        <button
          onClick={() =>
            onOpenWorkerDirectory((w) => {
              setSelectedWorker(w);
              setActiveTab('request_payment');
            })
          }
          className="px-4 py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs flex items-center gap-2 transition shadow-md shrink-0"
        >
          <Users className="w-4 h-4" /> اختيار صنايعي من الدليل
        </button>
      </div>

      {/* Urgent Dispatch Alert Banner */}
      {unreadDispatchesCount > 0 && (
        <div className="p-4 bg-[#421C0E] border-2 border-[#F27D26]/60 rounded-2xl text-[#E0E0E0] flex items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 bg-[#F27D26]/20 rounded-xl text-[#F27D26] shrink-0">
              <Bell className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                توجيهات عاجلة من إدارة المالك / المهندس الرئيسي! ({unreadDispatchesCount})
              </h3>
              <p className="text-xs text-orange-200/80 mt-0.5">
                توجد توجيهات وصارمة مرسلة لشاشتك بخصوص استلام الأعمال.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('dispatches')}
            className="px-3.5 py-1.5 bg-[#F27D26] text-black font-bold rounded-lg text-xs hover:brightness-110 transition shrink-0"
          >
            عرض التوجيهات
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#222222] gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
        <button
          onClick={() => setActiveTab('request_payment')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'request_payment'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <DollarSign className="w-4 h-4" /> نظام طلبات الصرف للصنايعية
        </button>

        <button
          onClick={() => setActiveTab('my_units')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'my_units'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Briefcase className="w-4 h-4" /> وحداتي المسندة والجدول الأسبوعي ({myProjects.length})
        </button>

        <button
          onClick={() => setActiveTab('add_report')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'add_report'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" /> رفع تقرير الإنجاز بالصور
        </button>

        <button
          onClick={() => setActiveTab('dispatches')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'dispatches'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Send className="w-4 h-4" /> التوجيهات العاجلة
          {unreadDispatchesCount > 0 && (
            <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px]">
              {unreadDispatchesCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: CREATE PAYMENT REQUEST */}
      {activeTab === 'request_payment' && (
        <div className="w-full space-y-5">
          
          {/* Payment Request Form - Full Width */}
          <div className="w-full bg-[#0F0F0F] border border-[#222222] rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#F27D26] flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#F27D26]" /> تقديم طلب صرف جديد للصنايعي
              </h3>
              <p className="text-xs text-[#888888] leading-relaxed">
                اختر الصنايعي من الدليل ليقوم النظام بجلب محفظته المسجلة (فودافون كاش / InstaPay) تلقائياً.
              </p>
            </div>

            <form onSubmit={handleCreatePayment} className="space-y-4">
              
              {/* Project selector */}
              <div>
                <label className="text-xs font-bold text-[#E0E0E0] block mb-1">المشروع / الوحدة *</label>
                <select
                  value={payProjectId}
                  onChange={(e) => setPayProjectId(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Worker Auto-Fetch Selector */}
              <div className="p-3.5 sm:p-4 bg-[#050505] border border-[#222222] rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-[#E0E0E0] block">
                    اختيار الصنايعي من الدليل *
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenWorkerDirectory((w) => setSelectedWorker(w))
                    }
                    className="text-[#F27D26] hover:underline text-xs font-bold flex items-center gap-1 min-h-[36px]"
                  >
                    <Users className="w-3.5 h-3.5" /> استعراض الدليل
                  </button>
                </div>

                <select
                  value={selectedWorker?.id || ''}
                  onChange={(e) => {
                    const w = workers.find((item) => item.id === e.target.value);
                    if (w) setSelectedWorker(w);
                  }}
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
                >
                  {workers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.craft}) - {w.walletType}
                    </option>
                  ))}
                </select>

                {/* Auto-Fetched Worker Box */}
                {selectedWorker && (
                  <div className="p-3 bg-[#0F0F0F] border border-emerald-800/40 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between text-white font-bold flex-wrap gap-1">
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4 shrink-0" /> محفظة مسجلة:
                      </span>
                      <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-300 rounded text-[10px]">
                        {selectedWorker.craft}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[#888888] text-[11px]">
                      <span>الهاتف: <strong className="font-mono text-white">{selectedWorker.phone}</strong></span>
                      <span>نوع المحفظة: <strong className="text-white">{selectedWorker.walletType}</strong></span>
                    </div>

                    <div className="p-2.5 bg-[#050505] rounded-lg border border-[#222222] text-emerald-400 font-mono font-bold text-xs sm:text-sm flex items-center justify-between gap-2 overflow-hidden">
                      <span className="text-[11px] text-[#888888] font-sans shrink-0">معرف المحفظة:</span>
                      <span className="truncate">{selectedWorker.walletNumber}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Mandatory Category Selector */}
              <div>
                <label className="text-xs font-bold text-[#E0E0E0] block mb-1">فئة ونوع طلب الصرف *</label>
                <select
                  value={payCategory}
                  onChange={(e) => setPayCategory(e.target.value as PaymentCategory)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
                >
                  <option value="دفعة تحت الحساب / سلفة">دفعة تحت الحساب / سلفة</option>
                  <option value="مشتريات ومواد جابها الصنايعي">مشتريات ومواد جابها الصنايعي</option>
                  <option value="تصفية / تسوية حساب">تصفية / تسوية حساب</option>
                  <option value="أخرى">أخرى</option>
                </select>
              </div>

              {/* Amount in EGP */}
              <div>
                <label className="text-xs font-bold text-[#E0E0E0] block mb-1">المبلغ المطلوب (بالجنيه المصري) *</label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min={1}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="مثال: 18000"
                    className="w-full min-h-[48px] px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-sm font-bold font-mono text-[#F27D26] focus:outline-none focus:border-[#F27D26]"
                  />
                  <span className="absolute left-3.5 top-3.5 text-xs text-[#555555] font-bold pointer-events-none">ج.م EGP</span>
                </div>

                {Number(payAmount) > 50000 && (
                  <p className="text-[11px] text-[#F27D26] bg-[#421C0E] p-2.5 rounded-xl border border-[#F27D26]/30 mt-2 leading-relaxed">
                    * تنبيه: هذا المبلغ يتجاوز 50,000 ج.م وسوف يمر بموافقة المالك الصريحة قبل التحويل.
                  </p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-bold text-[#E0E0E0] block mb-1">الملاحظات وتفاصيل الإنجاز الفني</label>
                <textarea
                  rows={3}
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="توضيح البنود المنفذة ومراحل الاستلام بناءً عليها..."
                  className="w-full p-3 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] py-3 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-[#F27D26]/20 active:scale-[0.99]"
              >
                <Send className="w-4 h-4" /> إرسال طلب الصرف المباشر
              </button>
            </form>
          </div>

          {/* Payment Request History Panel - Full Width Mobile Friendly */}
          <div className="w-full bg-[#0F0F0F] border border-[#222222] rounded-2xl p-4 sm:p-5 space-y-3 shadow-lg">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-[#222222] pb-2">
              <Clock className="w-4 h-4 text-[#F27D26]" /> سجل الطلبات الأخيرة
            </h3>

            {myPaymentHistory.length === 0 ? (
              <p className="text-xs text-[#555555] py-6 text-center">لا توجد طلبات صرف سابقة حتى الآن</p>
            ) : (
              <div className="space-y-2.5">
                {myPaymentHistory.map((req) => (
                  <div key={req.id} className="p-3 bg-[#050505] border border-[#222222] rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-white font-bold truncate">{req.workerName}</strong>
                      <span className="font-mono text-[#F27D26] font-bold shrink-0">{req.amountEgp.toLocaleString()} ج.م</span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] gap-2 pt-1 border-t border-[#151515]">
                      <span className="text-[#888888] truncate">{req.category}</span>
                      {req.status === 'completed' && (
                        <span className="text-emerald-400 font-bold shrink-0">✓ تم الصرف</span>
                      )}
                      {(req.status === 'approved_for_payment' || req.status === 'approved_for_accountant') && (
                        <span className="text-cyan-400 font-bold shrink-0">جاهز لدى المحاسب</span>
                      )}
                      {req.status === 'pending_chief' && (
                        <span className="text-orange-300 font-bold shrink-0">قيد مراجعة الرئيسي</span>
                      )}
                      {(req.status === 'pending_owner' || req.status === 'pending_owner_approval') && (
                        <span className="text-[#F27D26] font-bold shrink-0">قيد اعتماد المالك (&gt;50k)</span>
                      )}
                      {req.status === 'rejected' && (
                        <span className="text-rose-400 font-bold shrink-0">مرفوض</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: MY ASSIGNED UNITS & WEEKLY SCHEDULES & STAGES */}
      {activeTab === 'my_units' && (
        <div className="space-y-6">
          {myProjects.map((proj) => (
            <div key={proj.id} className="bg-[#0F0F0F] border border-[#222222] rounded-xl p-5 space-y-6 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222222] pb-3">
                <div>
                  <span className="px-2.5 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/30 text-[10px] font-bold">
                    {proj.type}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">{proj.name}</h3>
                  <p className="text-xs text-[#888888]">{proj.location}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedExportProject(proj)}
                    className="px-3.5 py-1.5 bg-[#222222] hover:bg-[#333333] border border-[#333333] text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#F27D26]" /> تصدير بيان المستخلص PDF
                  </button>
                  <span className="px-3 py-1.5 bg-[#111111] text-[#F27D26] font-bold text-xs font-mono rounded-lg border border-[#222222]">
                    الإنجاز الكلي: {proj.completionPercentage}%
                  </span>
                </div>
              </div>

              {/* Project Stages Tracker Component */}
              <ProjectStagesTracker
                project={proj}
                canEdit={true}
                onUpdateStage={(stageId, percentage, notes, photos) =>
                  updateProjectStage(proj.id, stageId, percentage, notes, photos)
                }
              />

              {/* Weekly Schedules */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#E0E0E0]">الجدول والمراحل الأسبوعية للمشروع:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {proj.weeklySchedules.map((sch) => (
                    <div
                      key={sch.id}
                      className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                        sch.status === 'delayed'
                          ? 'bg-rose-950/30 border-rose-800/40 text-rose-300'
                          : 'bg-[#050505] border-[#222222] text-[#E0E0E0]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#F27D26]">الأسبوع {sch.weekNumber}: {sch.title}</span>
                        <select
                          value={sch.status}
                          onChange={(e) => {
                            const newSt = e.target.value as any;
                            let reason = sch.delayedReason;
                            if (newSt === 'delayed') {
                              reason = prompt('أدخل سبب التأخير الفني للموقع:', sch.delayedReason || 'تأخر التوريد') || 'تأخير غير محدد';
                            }
                            updateScheduleStatus(proj.id, sch.id, newSt, reason);
                          }}
                          className="px-2 py-0.5 bg-[#111111] border border-[#222222] rounded text-[11px] text-white font-bold"
                        >
                          <option value="on_track">جاري التنفيذ</option>
                          <option value="completed">مكتمل</option>
                          <option value="delayed">متأخر (Delayed)</option>
                        </select>
                      </div>

                      <p className="text-[11px] text-[#888888]">{sch.targetDescription}</p>

                      {sch.status === 'delayed' && (
                        <p className="text-[10px] text-rose-300 font-bold bg-rose-950/80 p-2 rounded">
                          سبب التأخير: {sch.delayedReason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Export PDF Modal */}
      {selectedExportProject && (
        <ExportPdfModal
          isOpen={!!selectedExportProject}
          onClose={() => setSelectedExportProject(null)}
          project={selectedExportProject}
          paymentRequests={paymentRequests}
          materialInvoices={materialInvoices}
        />
      )}

      {/* TAB 3: ADD PROGRESS REPORT WITH PHOTOS */}
      {activeTab === 'add_report' && (
        <div className="max-w-2xl mx-auto bg-[#0F0F0F] border border-[#222222] rounded-xl p-6 space-y-5 shadow-xl">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#F27D26] flex items-center gap-2">
              <FileText className="w-5 h-5" /> رفع تقرير الإنجاز الأسبوعي الميداني
            </h3>
            <p className="text-xs text-[#888888]">
              رفع التقارير الميدانية والصور الفنية لاستلام الأعمال وإخطار المالك والمهندس الرئيسي.
            </p>
          </div>

          <form onSubmit={handleAddReport} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#E0E0E0] block mb-1">المشروع / الوحدة *</label>
              <select
                value={repProjectId}
                onChange={(e) => setRepProjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-bold"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#E0E0E0] block mb-1">رقم الأسبوع</label>
                <input
                  type="number"
                  value={repWeekNum}
                  onChange={(e) => setRepWeekNum(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#E0E0E0] block mb-1">نسبة الإنجاز الإجمالية (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={repPercentage}
                  onChange={(e) => setRepPercentage(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-[#F27D26] font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#E0E0E0] block mb-1">ملخص الأعمال المنجزة في الميدان *</label>
              <textarea
                required
                rows={3}
                value={repSummary}
                onChange={(e) => setRepSummary(e.target.value)}
                placeholder="اكتب ملخص الإنجاز الفني والمواد المركبة..."
                className="w-full p-3.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#E0E0E0] block mb-1">ملاحظات الاستلام وااختبارات الجودة</label>
              <textarea
                rows={2}
                value={repTechNotes}
                onChange={(e) => setRepTechNotes(e.target.value)}
                placeholder="نتائج الضغط والتربيعات أو البؤج..."
                className="w-full p-3.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <FileUploadInput
              label="صور معاينة واستلام الموقع الميدانية"
              multiple={true}
              value={repPhotos}
              onChange={(photos) => setRepPhotos(photos)}
              placeholder="التقط صورة بوضعية الكاميرا أو اختر صور التقارير من الجهاز"
            />

            <button
              type="submit"
              className="w-full py-3 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-[#F27D26]/20"
            >
              <FileText className="w-4 h-4" /> رفع التقرير الأسبوعي فوراً
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: URGENT DISPATCHES INBOX */}
      {activeTab === 'dispatches' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-1">
            <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
              <Bell className="w-4 h-4" /> صندوق التوجيهات العاجلة من المالك والمهندس الرئيسي
            </h3>
            <p className="text-xs text-[#888888]">
              توجيهات فنية وإرشادات صارمة موجهة فورية لشاشتك.
            </p>
          </div>

          {myDispatches.length === 0 ? (
            <p className="p-12 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl text-xs">
              لا توجد توجيهات عاجلة حالياً.
            </p>
          ) : (
            <div className="space-y-3">
              {myDispatches.map((d) => (
                <div
                  key={d.id}
                  className={`p-5 rounded-xl border space-y-3 shadow-lg ${
                    !d.isRead
                      ? 'bg-[#421C0E] border-[#F27D26]/50 text-[#E0E0E0]'
                      : 'bg-[#0F0F0F] border-[#222222] text-[#888888]'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#222222] pb-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#F27D26]/20 text-[#F27D26] text-[10px] font-bold">
                      أهمية: {d.priority}
                    </span>
                    <span className="text-xs text-[#888888]">
                      من: {d.senderName} ({d.senderRole})
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed font-bold text-white">{d.message}</p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-[#555555]">المشروع: {d.projectName}</span>
                    {!d.isRead && (
                      <button
                        onClick={() => markDispatchAsRead(d.id)}
                        className="px-3 py-1 bg-[#F27D26] text-black font-bold rounded-lg text-xs hover:brightness-110 transition"
                      >
                        تعليم كتم الاطلاع
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-[#222222] max-w-md mx-auto">
        <div className="grid grid-cols-4 h-16 items-center dir-rtl px-1">
          <button
            onClick={() => setActiveTab('request_payment')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'request_payment' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <DollarSign className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">طلب صرف</span>
          </button>

          <button
            onClick={() => setActiveTab('my_units')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'my_units' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">وحداتي</span>
          </button>

          <button
            onClick={() => setActiveTab('add_report')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'add_report' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">تقرير إنجاز</span>
          </button>

          <button
            onClick={() => setActiveTab('dispatches')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition relative ${
              activeTab === 'dispatches' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <div className="relative">
              <Send className="w-5 h-5" />
              {unreadDispatchesCount > 0 && (
                <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-rose-600 text-white rounded-full text-[9px] font-bold font-mono">
                  {unreadDispatchesCount}
                </span>
              )}
            </div>
            <span className="text-[10px] truncate max-w-full">التوجيهات</span>
          </button>
        </div>
      </nav>

    </div>
  );
};
