import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NewProjectModal } from '../components/NewProjectModal';
import { Worker, PaymentCategory, Project } from '../types';
import {
  ShieldCheck,
  Building,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Briefcase,
  DollarSign,
  FileText,
  Users,
  Image,
  ChevronLeft,
  X,
  Phone,
  Sparkles,
  Calendar,
  Plus,
  Send,
  Bell,
  Wallet,
} from 'lucide-react';

interface Props {
  onOpenWorkerDirectory?: (onSelect?: (worker: Worker) => void) => void;
}

export const ChiefEngineerHomeScreen: React.FC<Props> = ({ onOpenWorkerDirectory }) => {
  const {
    currentUser,
    projects,
    users,
    workers,
    assignEngineerToProject,
    addWeeklySchedule,
    updateScheduleStatus,
    paymentRequests,
    approvePaymentByChief,
    rejectPayment,
    createPaymentRequest,
    reports,
    addProgressReport,
    dispatches,
  } = useApp();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'approvals' | 'create_payment' | 'projects' | 'add_report' | 'reports'>('approvals');

  // Modals state
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

  // Reject Modal state
  const [rejectReqId, setRejectReqId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // DIRECT PAYMENT REQUEST FORM STATE (Chief Engineer as Site Engineer)
  const [payProjectId, setPayProjectId] = useState<string>(projects[0]?.id || '');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(workers[0] || null);
  const [payCategory, setPayCategory] = useState<PaymentCategory>('دفعة تحت الحساب / سلفة');
  const [payAmount, setPayAmount] = useState<string>('');
  const [payNotes, setPayNotes] = useState<string>('');

  // PROGRESS REPORT FORM STATE (Chief Engineer as Site Engineer)
  const [repProjectId, setRepProjectId] = useState<string>(projects[0]?.id || '');
  const [repWeekNum, setRepWeekNum] = useState<number>(1);
  const [repPercentage, setRepPercentage] = useState<number>(50);
  const [repSummary, setRepSummary] = useState<string>('');
  const [repTechNotes, setRepTechNotes] = useState<string>('');
  const [repPhotoUrl, setRepPhotoUrl] = useState<string>('');

  // Dynamically update selected project in forms when projects list updates
  React.useEffect(() => {
    if (projects.length > 0) {
      if (!payProjectId || !projects.some((p) => p.id === payProjectId)) {
        setPayProjectId(projects[0].id);
      }
      if (!repProjectId || !projects.some((p) => p.id === repProjectId)) {
        setRepProjectId(projects[0].id);
      }
    }
  }, [projects]);

  const siteEngineers = users.filter((u) => u.role === 'SiteEngineer' && u.status === 'approved');
  const pendingChiefPayments = paymentRequests.filter((r) => r.status === 'pending_chief');

  // Handle Direct Payment Request Creation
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
      alert('تم إرسال طلب الصرف بنجاح! نظراً لأن المبلغ يزيد عن 50,000 ج.م، تم توجيهه للمالك مباشرة للاعتماد.');
    } else {
      alert('تم اعتماد طلب الصرف فوراً! تم توجيه أمر الدفع للمحاسب مباشرة مع استخدام صلاحيتك الإدارية المباشرة.');
    }
  };

  // Handle Add Progress Report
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
      engineerId: currentUser?.id || 'usr_chief_1',
      engineerName: `${currentUser?.name || 'المهندس المسؤول'} (Chief Engineer)`,
      weekNumber: repWeekNum,
      progressPercentage: repPercentage,
      summary: repSummary,
      technicalNotes: repTechNotes,
      photos: repPhotoUrl ? [repPhotoUrl, ...defaultPhotos] : defaultPhotos,
    });

    setRepSummary('');
    setRepTechNotes('');
    setRepPhotoUrl('');
    alert('تم رفع تقرير الإنجاز الميداني وصور الموقع بنجاح!');
  };

  return (
    <div className="p-3 sm:p-4 max-w-md mx-auto space-y-5 dir-rtl font-sans text-[#E0E0E0] pb-24">
      
      {/* Top Banner - Compact */}
      <div className="p-4 bg-gradient-to-r from-[#F27D26]/20 via-[#F27D26]/10 to-[#0A0A0A] border border-[#F27D26]/30 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#F27D26] text-black flex items-center justify-center font-bold shadow-md shadow-[#F27D26]/20 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              لوحة تحكم المهندس المسؤول الرئيسي (Chief Engineer)
            </h1>
            <p className="text-[11px] text-orange-200/80 mt-0.5 leading-normal">
              صلاحيات كاملة: تأسيس وإدارة المشاريع، رفع التقارير، طلب المبالغ، واعتماد الصرف (≤ 50,000 ج.م للمحاسب مباشرة)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-2 bg-[#050505] p-2 rounded-lg border border-[#222222] text-xs">
            <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-[9px] text-[#888888] block">الصرف المباشر بدون مالك:</span>
              <strong className="text-emerald-400 font-mono text-[11px]">حتى 50,000 ج.م</strong>
            </div>
          </div>

          <button
            onClick={() => setIsNewProjectModalOpen(true)}
            className="px-3.5 py-2 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs flex items-center gap-1.5 transition shadow-sm shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> إضافة مشروع جديد
          </button>
        </div>
      </div>

      {/* Tabs Navigation - Flexible Responsive Horizontal Bar */}
      <div className="flex border-b border-[#222222] gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-3.5 py-2 rounded-lg transition shrink-0 flex items-center gap-1.5 ${
            activeTab === 'approvals'
              ? 'bg-[#F27D26] text-black font-bold shadow-sm'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> واعتمادات الصرف ({pendingChiefPayments.length})
        </button>

        <button
          onClick={() => setActiveTab('create_payment')}
          className={`px-3.5 py-2 rounded-lg transition shrink-0 flex items-center gap-1.5 ${
            activeTab === 'create_payment'
              ? 'bg-[#F27D26] text-black font-bold shadow-sm'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <DollarSign className="w-4 h-4" /> طلب صرف لصنايعي
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`px-3.5 py-2 rounded-lg transition shrink-0 flex items-center gap-1.5 ${
            activeTab === 'projects'
              ? 'bg-[#F27D26] text-black font-bold shadow-sm'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Building className="w-4 h-4" /> المشاريع والخطط الأسبوعية ({projects.length})
        </button>

        <button
          onClick={() => setActiveTab('add_report')}
          className={`px-3.5 py-2 rounded-lg transition shrink-0 flex items-center gap-1.5 ${
            activeTab === 'add_report'
              ? 'bg-[#F27D26] text-black font-bold shadow-sm'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" /> رفع تقرير ميداني
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`px-3.5 py-2 rounded-lg transition shrink-0 flex items-center gap-1.5 ${
            activeTab === 'reports'
              ? 'bg-[#F27D26] text-black font-bold shadow-sm'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Image className="w-4 h-4" /> تقارير الموقع ({reports.length})
        </button>
      </div>

      {/* TAB 1: FINANCIAL APPROVALS WITH THRESHOLD RULE */}
      {activeTab === 'approvals' && (
        <div className="space-y-3">
          <div className="p-3 bg-[#0F0F0F] border border-[#222222] rounded-xl flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold text-[#F27D26] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> مراجعة واعتماد طلبات الصرف المالي لمهندسي المواقع
              </h3>
              <p className="text-[11px] text-[#888888] mt-0.5">
                المبالغ ≤ <strong className="text-emerald-400 font-mono">50,000 ج.م</strong> تُحول فوراً للمحاسب. المبالغ &gt; <strong className="text-[#F27D26] font-mono">50,000 ج.م</strong> تُحاول للمالك للاعتماد النهائي.
              </p>
            </div>
          </div>

          {pendingChiefPayments.length === 0 ? (
            <div className="p-8 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-1.5">
              <CheckCircle2 className="w-10 h-10 mx-auto text-[#F27D26] stroke-1" />
              <p className="text-xs font-bold text-[#E0E0E0]">لا توجد طلبات صرف جديدة معلقة لمراجعتك</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingChiefPayments.map((req) => {
                const isUnderThreshold = req.amountEgp <= 50000;

                return (
                  <div
                    key={req.id}
                    className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-3 shadow-md hover:border-[#333333] transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#222222] pb-2.5">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className="px-2 py-0.5 rounded bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40 text-[10px] font-bold">
                            {req.category}
                          </span>
                          {isUnderThreshold ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 text-[10px] font-bold">
                              ✓ تحويل مباشر للمحاسب (≤ 50,000)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-[#421C0E] text-[#F27D26] border border-[#F27D26]/40 text-[10px] font-bold">
                              ⚠ موافقة المالك مطلوبة (&gt; 50,000)
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white truncate">
                          {req.projectName}
                        </h4>
                        <p className="text-[11px] text-[#888888]">
                          مقدم الطلب: <strong className="text-[#E0E0E0]">{req.engineerName}</strong>
                        </p>
                      </div>

                      <div className="text-left font-mono shrink-0">
                        <span className="text-[10px] text-[#888888] block">قيمة المبلغ:</span>
                        <span className="text-lg font-bold text-[#F27D26]">
                          {req.amountEgp.toLocaleString()} ج.م
                        </span>
                      </div>
                    </div>

                    {/* Worker Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 bg-[#050505] border border-[#222222] rounded-lg text-xs">
                      <div className="flex-1 min-w-0">
                        <span className="text-[#555555] block text-[9px]">الصنايعي المستفيد من الدليل:</span>
                        <strong className="text-white text-xs truncate block">{req.workerName}</strong>
                        <span className="text-[#888888] block text-[10px] font-mono">
                          <Phone className="w-3 h-3 inline ml-1" /> {req.workerPhone}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="text-[#555555] block text-[9px]">المحفظة الإلكترونية للتحويل:</span>
                        <span className="text-emerald-400 font-bold font-mono text-xs block truncate">
                          {req.workerWalletType}: {req.workerWalletNumber}
                        </span>
                      </div>
                    </div>

                    {req.notes && (
                      <p className="text-[11px] text-[#E0E0E0] bg-[#050505] p-2.5 rounded-lg border border-[#222222]">
                        <strong className="text-[#888888]">تفاصيل المباشرة:</strong> {req.notes}
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => {
                          setRejectReqId(req.id);
                          setRejectReason('');
                        }}
                        className="px-3 py-1.5 border border-rose-900/50 text-rose-400 hover:bg-rose-950/20 font-bold rounded-lg text-xs transition"
                      >
                        رفض
                      </button>

                      <button
                        onClick={() => approvePaymentByChief(req.id)}
                        className={`px-4 py-1.5 font-bold rounded-lg text-xs transition flex items-center gap-1.5 shadow-md ${
                          isUnderThreshold
                            ? 'bg-emerald-500 hover:brightness-110 text-black'
                            : 'bg-[#F27D26] hover:brightness-110 text-black'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isUnderThreshold
                          ? 'اعتماد وتحويل مباشر للمحاسب'
                          : 'اعتماد وتحويل للمالك'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DIRECT PAYMENT REQUEST CREATION FOR WORKERS */}
      {activeTab === 'create_payment' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-[#0F0F0F] border border-[#222222] rounded-xl p-4 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#222222] pb-2">
              <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#F27D26]" /> تقديم طلب صرف مباشر للصنايعي
              </h3>
              {onOpenWorkerDirectory && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenWorkerDirectory((w) => {
                      setSelectedWorker(w);
                    })
                  }
                  className="px-3 py-1 bg-[#F27D26]/20 hover:bg-[#F27D26]/30 text-[#F27D26] font-bold rounded-lg text-xs border border-[#F27D26]/30 flex items-center gap-1"
                >
                  <Users className="w-3.5 h-3.5" /> اختيار من دليل الصنايعية
                </button>
              )}
            </div>

            <form onSubmit={handleCreatePayment} className="space-y-3 text-xs">
              <div>
                <label className="text-[#888888] block mb-1">اختر المشروع / وحدة العمل *</label>
                <select
                  value={payProjectId}
                  onChange={(e) => setPayProjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white font-medium focus:outline-none focus:border-[#F27D26]"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.location})
                    </option>
                  ))}
                </select>
              </div>

              {/* Selected Worker Preview */}
              <div className="p-3 bg-[#050505] border border-[#222222] rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#888888] font-bold">الصنايعي المختار من الدليل:</span>
                  {onOpenWorkerDirectory && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenWorkerDirectory((w) => setSelectedWorker(w))
                      }
                      className="text-[#F27D26] text-[11px] underline"
                    >
                      تغيير الصنايعي
                    </button>
                  )}
                </div>

                {selectedWorker ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#111111] p-2.5 rounded-lg border border-[#222222]">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#F27D26]/20 text-[#F27D26] font-bold flex items-center justify-center shrink-0">
                        {selectedWorker.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <strong className="text-white text-xs block truncate">{selectedWorker.name}</strong>
                        <span className="text-[10px] text-[#888888]">{selectedWorker.craft} • {selectedWorker.phone}</span>
                      </div>
                    </div>

                    <div className="text-left font-mono shrink-0">
                      <span className="text-[10px] text-[#888888] block">المحفظة المسجلة:</span>
                      <span className="text-emerald-400 font-bold text-xs">
                        {selectedWorker.walletType}: {selectedWorker.walletNumber}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[#888888] text-[11px] text-center p-2">لم يتم اختيار صنايعي بعد</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[#888888] block mb-1">بند وسبيبة الصرف *</label>
                  <select
                    value={payCategory}
                    onChange={(e) => setPayCategory(e.target.value as PaymentCategory)}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
                  >
                    <option value="دفعة تحت الحساب / سلفة">دفعة تحت الحساب / سلفة</option>
                    <option value="مشتريات ومواد بناء">مشتريات ومواد بناء</option>
                    <option value="تصفية حساب ومستخلص نهائي">تصفية حساب ومستخلص نهائي</option>
                    <option value="مصاريف نثرية وأخرى">مصاريف نثرية وأخرى</option>
                  </select>
                </div>

                <div>
                  <label className="text-[#888888] block mb-1">المبلغ المطلوب (ج.م) *</label>
                  <input
                    type="number"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="مثال: 15000"
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white font-mono focus:outline-none focus:border-[#F27D26]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[#888888] block mb-1">تفاصيل فنية وملاحظات الإنجاز:</label>
                <textarea
                  rows={2}
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="بيان الأعمال المنفذة ومستحقات الفترة..."
                  className="w-full p-2.5 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" /> إرسال طلب الصرف بالصلاحية التنفيذية
              </button>
            </form>
          </div>

          {/* Quick Info Sidebar */}
          <div className="bg-[#0F0F0F] border border-[#222222] rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 border-b border-[#222222] pb-2">
              <ShieldCheck className="w-4 h-4 text-[#F27D26]" /> القواعد المالية
            </h4>
            <ul className="text-[11px] text-[#888888] space-y-2 leading-relaxed">
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-400 font-bold">•</span>
                <span>المبالغ حتى <strong>50,000 ج.م</strong> تُعتمد وتنتقل فوراً للمحاسب للتحويل.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#F27D26] font-bold">•</span>
                <span>المبالغ الأكثر من <strong>50,000 ج.م</strong> تتطلب موافقة المالك بعد رفعها.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-blue-400 font-bold">•</span>
                <span>بيانات محفظة الصنايعي تُجلب آلياً لمنع الأخطاء البشرية.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 3: PROJECTS, DELEGATION & WEEKLY TIMELINES */}
      {activeTab === 'projects' && (
        <div className="space-y-3">
          <div className="p-3 bg-[#0F0F0F] border border-[#222222] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold text-[#F27D26] flex items-center gap-1.5">
                <Building className="w-4 h-4" /> إدارة وتأسيس المشاريع والخطط الأسبوعية
              </h3>
              <p className="text-[11px] text-[#888888] mt-0.5">
                يمكنك إضافة مشاريع وتعيين خططها الأسبوعية بالتفصيل وتعيين مهندسي المواقع.
              </p>
            </div>
            <button
              onClick={() => setIsNewProjectModalOpen(true)}
              className="px-3.5 py-2 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" /> إضافة مشروع جديد
            </button>
          </div>

          <div className="space-y-3">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="bg-[#0F0F0F] border border-[#222222] rounded-xl p-4 space-y-3 shadow-md hover:border-[#333333] transition"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 border-b border-[#222222] pb-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/30 text-[10px] font-bold">
                        {proj.type}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#111111] text-[#888888] border border-[#222222] text-[10px] font-medium">
                        الحالة: {proj.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white tracking-tight truncate">
                      {proj.name}
                    </h3>
                    <p className="text-[11px] text-[#888888] flex flex-wrap items-center gap-2">
                      <span>{proj.location}</span>
                      <span>•</span>
                      <span>العميل: <strong className="text-[#E0E0E0]">{proj.clientName}</strong></span>
                      <span>•</span>
                      <span>الميزانية: <strong className="text-emerald-400 font-mono">{proj.budgetEgp.toLocaleString()} ج.م</strong></span>
                    </p>
                  </div>

                  <div className="text-left font-mono shrink-0">
                    <span className="text-[10px] text-[#888888] block">نسبة الإنجاز</span>
                    <span className="text-lg font-bold text-[#F27D26]">
                      {proj.completionPercentage}%
                    </span>
                  </div>
                </div>

                {/* Delegation Selector */}
                <div className="p-3 bg-[#050505] border border-[#222222] rounded-lg space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <label className="text-[11px] text-[#888888] font-bold flex items-center gap-1.5 shrink-0">
                      <Briefcase className="w-3.5 h-3.5 text-[#F27D26]" /> تغيير أو تفويض مهندس موقع للمشروع:
                    </label>
                    {proj.siteEngineerName && (
                      <p className="text-[11px] text-emerald-400 font-medium">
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
                    className="w-full px-3 py-1.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white focus:outline-none focus:border-[#F27D26] cursor-pointer"
                  >
                    <option value="">-- اختر مهندس الموقع --</option>
                    {siteEngineers.map((eng) => (
                      <option key={eng.id} value={eng.id}>
                        {eng.name} ({eng.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Weekly Schedules Timeline Details */}
                <div className="p-3 bg-[#050505] border border-[#222222] rounded-lg space-y-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#F27D26]" /> الخطة والجدول الزمني الأسبوعي التفصيلي ({proj.weeklySchedules.length} أسابيع):
                  </h4>

                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {proj.weeklySchedules.map((sch) => (
                      <div
                        key={sch.id}
                        className="p-2.5 bg-[#111111] border border-[#222222] rounded-lg text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="px-2 py-0.5 bg-[#F27D26]/20 text-[#F27D26] font-mono font-bold text-[10px] rounded shrink-0">
                              الأسبوع {sch.weekNumber}
                            </span>
                            <strong className="text-white text-xs truncate">{sch.title}</strong>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              sch.status === 'completed'
                                ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40'
                                : sch.status === 'delayed'
                                ? 'bg-rose-950/40 text-rose-400 border border-rose-900/50'
                                : 'bg-blue-950/40 text-blue-400 border border-blue-800/40'
                            }`}
                          >
                            {sch.status === 'completed'
                              ? 'مكتمل'
                              : sch.status === 'delayed'
                              ? 'متأخر'
                              : 'جاري التنفيذ'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#888888] leading-normal line-clamp-2">
                          {sch.targetDescription}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ADD PROGRESS REPORT */}
      {activeTab === 'add_report' && (
        <div className="bg-[#0F0F0F] border border-[#222222] rounded-xl p-4 space-y-4 shadow-lg max-w-2xl mx-auto">
          <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2 border-b border-[#222222] pb-2">
            <FileText className="w-4 h-4" /> رفع تقرير إنجاز ميداني مع الصور
          </h3>

          <form onSubmit={handleAddReport} className="space-y-3 text-xs">
            <div>
              <label className="text-[#888888] block mb-1">المشروع / الوحدة *</label>
              <select
                value={repProjectId}
                onChange={(e) => setRepProjectId(e.target.value)}
                className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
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
                <label className="text-[#888888] block mb-1">الأسبوع المستهدف *</label>
                <input
                  type="number"
                  min={1}
                  value={repWeekNum}
                  onChange={(e) => setRepWeekNum(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white font-mono focus:outline-none focus:border-[#F27D26]"
                />
              </div>

              <div>
                <label className="text-[#888888] block mb-1">نسبة الإنجاز المحققة (%) *</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={repPercentage}
                  onChange={(e) => setRepPercentage(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white font-mono focus:outline-none focus:border-[#F27D26]"
                />
              </div>
            </div>

            <div>
              <label className="text-[#888888] block mb-1">ملخص الأعمال الميدانية المنفذة *</label>
              <textarea
                rows={3}
                required
                value={repSummary}
                onChange={(e) => setRepSummary(e.target.value)}
                placeholder="تفاصيل الأعمال التي تمت بالموقع هذا الأسبوع..."
                className="w-full p-2.5 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div>
              <label className="text-[#888888] block mb-1">ملاحظات الاستلام الفني والجودة:</label>
              <textarea
                rows={2}
                value={repTechNotes}
                onChange={(e) => setRepTechNotes(e.target.value)}
                placeholder="اختبارات الضغط، العزل، استلام الصبات..."
                className="w-full p-2.5 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <div>
              <label className="text-[#888888] block mb-1">رابط صورة المعاينة الفنية (اختياري):</label>
              <input
                type="url"
                value={repPhotoUrl}
                onChange={(e) => setRepPhotoUrl(e.target.value)}
                placeholder="https://example.com/site-photo.jpg"
                className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white font-mono text-xs focus:outline-none focus:border-[#F27D26]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" /> حفظ ونشر التقرير الأسبوعي
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: VIEW PROGRESS REPORTS & PHOTOS */}
      {activeTab === 'reports' && (
        <div className="space-y-3">
          <div className="p-3 bg-[#0F0F0F] border border-[#222222] rounded-xl flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#F27D26] flex items-center gap-1.5">
              <Image className="w-4 h-4" /> تقارير الإنجاز الأسبوعية المصورة بالموقع
            </h3>
            <span className="text-[11px] text-[#888888]">إجمالي: {reports.length} تقارير</span>
          </div>

          {reports.length === 0 ? (
            <p className="p-8 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl text-xs">
              لا توجد تقارير أسبوعية مرفوعة حتى الآن.
            </p>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-2.5 shadow-md"
                >
                  <div className="flex items-center justify-between border-b border-[#222222] pb-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{rep.projectName}</h4>
                      <p className="text-[11px] text-[#888888]">
                        مقدم من: {rep.engineerName} • الأسبوع {rep.weekNumber}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 bg-[#F27D26]/20 text-[#F27D26] font-bold text-xs font-mono rounded-lg border border-[#F27D26]/30 shrink-0">
                      {rep.progressPercentage}%
                    </span>
                  </div>

                  <p className="text-xs text-[#E0E0E0] leading-relaxed bg-[#050505] p-2.5 rounded-lg border border-[#222222]">
                    <strong className="block text-[#F27D26] mb-0.5 text-[11px]">ملخص الأعمال:</strong>
                    {rep.summary}
                  </p>

                  {rep.technicalNotes && (
                    <p className="text-xs text-orange-200/90 bg-[#421C0E] p-2.5 rounded-lg border border-[#F27D26]/30">
                      <strong className="block text-[#F27D26] mb-0.5 text-[11px]">ملاحظات الاستلام الفني:</strong>
                      {rep.technicalNotes}
                    </p>
                  )}

                  {/* Photo Gallery */}
                  {rep.photos && rep.photos.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-[#888888] block mb-1.5 flex items-center gap-1">
                        <Image className="w-3.5 h-3.5" /> صور الموقع المرفقة:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {rep.photos.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt="صورة الموقع"
                            className="w-full h-24 object-cover rounded-lg border border-[#222222] shadow-sm hover:scale-105 transition"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectReqId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3">
          <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-md p-5 shadow-2xl space-y-3 dir-rtl font-sans">
            <h3 className="font-bold text-rose-400 text-xs">سبب رفض طلب الصرف</h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="اكتب سبب الرفض لتوضيحه للمهندس..."
              className="w-full p-2.5 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectReqId(null)}
                className="px-3 py-1.5 border border-[#222222] rounded-lg text-xs text-[#888888]"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  rejectPayment(rejectReqId, rejectReason || 'تم الرفض بواسطة المهندس المسؤول');
                  setRejectReqId(null);
                }}
                className="px-4 py-1.5 bg-rose-600 text-white font-bold rounded-lg text-xs hover:bg-rose-500"
              >
                تأكيد الرفض
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW PROJECT MODAL WITH WEEKLY TIMELINE DETAILS */}
      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
      />

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-[#222222] max-w-md mx-auto">
        <div className="grid grid-cols-4 h-16 items-center dir-rtl px-1">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition relative ${
              activeTab === 'approvals' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <div className="relative">
              <ShieldCheck className="w-5 h-5" />
              {pendingChiefPayments.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-[#F27D26] text-black rounded-full text-[9px] font-bold font-mono">
                  {pendingChiefPayments.length}
                </span>
              )}
            </div>
            <span className="text-[10px] truncate max-w-full">الاعتمادات</span>
          </button>

          <button
            onClick={() => setActiveTab('create_payment')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'create_payment' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <DollarSign className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">طلب صرف</span>
          </button>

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
            onClick={() => setActiveTab('reports')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'reports' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">التقارير</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
