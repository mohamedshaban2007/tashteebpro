import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PaymentRequest, MaterialInvoice } from '../types';
import { FileUploadInput } from '../components/FileUploadInput';
import {
  DollarSign,
  CheckCircle2,
  Copy,
  Check,
  Phone,
  Wallet,
  FileText,
  Plus,
  Upload,
  Image,
  Clock,
  Search,
  Building,
  TrendingUp,
  X,
  Sparkles,
} from 'lucide-react';

export const AccountantHomeScreen: React.FC = () => {
  const {
    paymentRequests,
    completePaymentWithReceipt,
    materialInvoices,
    addMaterialInvoice,
    pendingAccountantDisbursalsCount,
    projects,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'disbursals' | 'invoices' | 'history'>('disbursals');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Upload receipt modal state
  const [activeReceiptReqId, setActiveReceiptReqId] = useState<string | null>(null);
  const [receiptImgUrl, setReceiptImgUrl] = useState('');

  // Add Invoice Form Modal State
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invProjectId, setInvProjectId] = useState(projects[0]?.id || '');
  const [invSupplier, setInvSupplier] = useState('');
  const [invType, setInvType] = useState<MaterialInvoice['materialType']>('كابلات ولوحات كهرباء');
  const [invNum, setInvNum] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invStatus, setInvStatus] = useState<MaterialInvoice['status']>('مدفوع');
  const [invNotes, setInvNotes] = useState('');

  // Filter approved payments ready for execution
  const approvedPayments = paymentRequests.filter(
    (r) => r.status === 'approved_for_payment' || r.status === 'approved_for_accountant'
  );

  const completedPayments = paymentRequests.filter((r) => r.status === 'completed');

  const copyWallet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCompleteDisbursal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReceiptReqId) return;

    const sampleReceipt =
      receiptImgUrl ||
      'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&auto=format&fit=crop&q=80';

    completePaymentWithReceipt(activeReceiptReqId, sampleReceipt);
    setActiveReceiptReqId(null);
    setReceiptImgUrl('');
    alert('تم إرفاق إيصال التحويل وتسوية المستخلص المالي بنجاح!');
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invSupplier || !invAmount) return;

    const proj = projects.find((p) => p.id === invProjectId);

    addMaterialInvoice({
      projectId: invProjectId,
      projectName: proj?.name || 'المشروع',
      supplierName: invSupplier,
      materialType: invType,
      invoiceNumber: invNum || `INV-${Date.now().toString().slice(-4)}`,
      amountEgp: Number(invAmount),
      date: new Date().toISOString().split('T')[0],
      status: invStatus,
      notes: invNotes,
    });

    setInvSupplier('');
    setInvAmount('');
    setInvNum('');
    setInvNotes('');
    setIsInvoiceModalOpen(false);
    alert('تم تسجيل فاتورة توريد المواد بنجاح!');
  };

  const totalInvoicesAmount = materialInvoices.reduce((acc, inv) => acc + inv.amountEgp, 0);

  return (
    <div className="p-3 sm:p-4 max-w-md mx-auto space-y-5 dir-rtl font-sans text-[#E0E0E0] pb-24">
      
      {/* Header Banner */}
      <div className="p-5 bg-gradient-to-r from-[#F27D26]/20 via-[#F27D26]/10 to-[#0A0A0A] border border-[#F27D26]/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#F27D26] text-black flex items-center justify-center font-bold shadow-lg shadow-[#F27D26]/20 shrink-0">
            <DollarSign className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              لوحة تحكم المحاسب المالي (Accountant Dashboard)
            </h1>
            <p className="text-xs text-orange-200/80 mt-0.5">
              تنفيذ التحويلات المالية للصنايعية، إرفاق إيصالات فودافون كاش / InstaPay ودفتر فواتير الموردين
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInvoiceModalOpen(true)}
            className="px-4 py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs flex items-center gap-2 transition shadow-md"
          >
            <Plus className="w-4 h-4" /> إضافة فاتورة مورد مواد
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#222222] gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-bold">
        <button
          onClick={() => setActiveTab('disbursals')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'disbursals'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <Wallet className="w-4 h-4" /> أوامر الصرف المباشر للتحويل ({approvedPayments.length})
        </button>

        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'invoices'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" /> دفتر فواتير وموردين المواد ({materialInvoices.length})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-2 ${
            activeTab === 'history'
              ? 'bg-[#F27D26] text-black font-bold shadow-md'
              : 'bg-[#111111] text-[#888888] hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" /> سجل التحويلات المكتملة بالإيصالات ({completedPayments.length})
        </button>
      </div>

      {/* TAB 1: DISBURSAL ORDERS FOR WALLET TRANSFER & RECEIPT ATTACHMENT */}
      {activeTab === 'disbursals' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-1">
            <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
              <Wallet className="w-4 h-4" /> تنفيذ أوامر الصرف المعتمدة للصنايعية
            </h3>
            <p className="text-xs text-[#888888]">
              قم بنسخ رقم المحفظة (فودافون كاش / InstaPay) ثم إرفاق إيصال التحويل لإتمام العملية.
            </p>
          </div>

          {approvedPayments.length === 0 ? (
            <div className="p-12 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-2">
              <CheckCircle2 className="w-12 h-12 mx-auto text-[#F27D26] stroke-1" />
              <p className="text-sm font-bold text-[#E0E0E0]">لا توجد أوامر صرف معلقة بانتظار التحويل</p>
              <p className="text-xs text-[#888888]">جميع طلبات الصرف المعتمدة تم تنفيذها وإرفاق إيصالاتها بنجاح.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {approvedPayments.map((req) => (
                <div
                  key={req.id}
                  className="p-5 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-4 shadow-xl hover:border-[#333333] transition"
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
                        طلب المهندس: {req.engineerName}
                      </p>
                    </div>

                    <div className="text-right sm:text-left">
                      <span className="text-xs text-[#888888] block">المبلغ الصافي للتحويل:</span>
                      <span className="text-2xl font-bold text-emerald-400 font-mono">
                        {req.amountEgp.toLocaleString()} ج.م
                      </span>
                    </div>
                  </div>

                  {/* Auto-Attached Worker Wallet details */}
                  <div className="p-4 bg-[#050505] border border-[#222222] rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="text-[#555555] block text-[10px]">الصنايعي المستفيد:</span>
                      <strong className="text-white text-sm font-bold block">{req.workerName}</strong>
                      <span className="text-[#888888] text-[11px] font-mono">
                        <Phone className="w-3 h-3 inline ml-1" /> {req.workerPhone}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#111111] border border-[#222222] rounded-lg space-y-1 w-full sm:w-auto">
                      <div className="flex items-center justify-between gap-4 text-emerald-400 font-mono font-bold text-sm">
                        <span>{req.workerWalletType}: {req.workerWalletNumber}</span>
                        <button
                          onClick={() => copyWallet(req.id, req.workerWalletNumber)}
                          className="px-2.5 py-1 bg-[#F27D26]/20 text-[#F27D26] hover:bg-[#F27D26]/30 border border-[#F27D26]/30 rounded-md text-xs transition flex items-center gap-1 font-sans font-bold shrink-0"
                        >
                          {copiedId === req.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> تم النسخ
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> نسخ المحفظة
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#E0E0E0] bg-[#050505] p-3 rounded-lg border border-[#222222]">
                    <strong>البيان المسجل:</strong> {req.notes}
                  </p>

                  {/* Action: Attach Receipt */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => {
                        setActiveReceiptReqId(req.id);
                        setReceiptImgUrl('');
                      }}
                      className="px-6 py-2.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition flex items-center gap-2 shadow-lg shadow-[#F27D26]/20"
                    >
                      <Upload className="w-4 h-4" /> إرفاق إيصال التحويل وتصفية المبلغ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MATERIAL & SUPPLIER INVOICES LEDGER */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          
          {/* Summary Stat Bar */}
          <div className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
                <FileText className="w-4 h-4" /> دفتر فواتير وموردين مواد البناء والتشطيبات
              </h3>
              <p className="text-[#888888] mt-0.5">
                تتبع كابلات الكهرباء، السباكة، الإسمنت والسيراميك
              </p>
            </div>

            <div className="px-4 py-2 bg-[#050505] border border-[#222222] rounded-lg text-right">
              <span className="text-[#888888] block text-[10px]">إجمالي قيمة الفواتير المسجلة:</span>
              <span className="text-lg font-bold text-[#F27D26] font-mono">
                {totalInvoicesAmount.toLocaleString()} ج.م
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {materialInvoices.map((inv) => (
              <div
                key={inv.id}
                className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-3 hover:border-[#333333] transition shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/30 text-[10px] font-bold">
                      {inv.materialType}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1">{inv.supplierName}</h4>
                    <p className="text-xs text-[#888888]">{inv.projectName}</p>
                  </div>

                  <span className="text-base font-bold text-[#F27D26] font-mono">
                    {inv.amountEgp.toLocaleString()} ج.م
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-[#888888] pt-2 border-t border-[#222222]">
                  <span>رقم الفاتورة: <strong className="font-mono text-[#E0E0E0]">{inv.invoiceNumber}</strong></span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    inv.status === 'مدفوع' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40' : 'bg-[#421C0E] text-[#F27D26] border border-[#F27D26]/30'
                  }`}>
                    {inv.status}
                  </span>
                </div>

                {inv.notes && (
                  <p className="text-[11px] text-[#888888] bg-[#050505] p-2 rounded-lg border border-[#222222]">
                    {inv.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: COMPLETED PAYMENTS WITH RECEIPTS */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-1">
            <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> سجل التحويلات المسواة بالإيصالات
            </h3>
            <p className="text-xs text-[#888888]">
              أوامر الصرف التي تم إتمام تحويلها لـ Vodafone Cash / InstaPay وتوثيق إيصالها.
            </p>
          </div>

          {completedPayments.length === 0 ? (
            <p className="p-12 text-center text-[#555555] bg-[#0F0F0F] border border-[#222222] rounded-xl text-xs">
              لا توجد تحويلات مكتملة سابقة.
            </p>
          ) : (
            <div className="space-y-3">
              {completedPayments.map((req) => (
                <div key={req.id} className="p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white">{req.workerName} ({req.category})</h4>
                      <p className="text-xs text-[#888888]">{req.projectName}</p>
                    </div>
                    <span className="text-lg font-bold text-emerald-400 font-mono">
                      {req.amountEgp.toLocaleString()} ج.م
                    </span>
                  </div>

                  {req.receiptImage && (
                    <div className="flex items-center gap-3 bg-[#050505] p-3 rounded-lg border border-[#222222]">
                      <img
                        src={req.receiptImage}
                        alt="إيصال التحويل"
                        className="w-16 h-16 object-cover rounded-lg border border-[#222222] shrink-0"
                      />
                      <div className="text-xs space-y-0.5">
                        <span className="text-emerald-400 font-bold block">✓ تم توثيق إيصال التحويل</span>
                        <span className="text-[#888888] text-[11px] font-mono block">المحفظة: {req.workerWalletNumber}</span>
                        <span className="text-[#555555] text-[10px] font-mono block">تاريخ الصرف: {req.disbursedAt?.split('T')[0]}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* UPLOAD RECEIPT MODAL */}
      {activeReceiptReqId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3">
          <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#222222] pb-3">
              <h3 className="font-bold text-[#F27D26] text-sm flex items-center gap-2">
                <Upload className="w-4 h-4" /> إرفاق إيصال تحويل المستخلص
              </h3>
              <button onClick={() => setActiveReceiptReqId(null)} className="text-[#888888] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCompleteDisbursal} className="space-y-4">
              <FileUploadInput
                label="إرفاق صورة إيصال التحويل (فودافون كاش / InstaPay)"
                multiple={false}
                value={receiptImgUrl ? [receiptImgUrl] : []}
                onChange={(urls) => setReceiptImgUrl(urls[0] || '')}
                placeholder="صوّر إيصال التحويل أو اختر صورة الإيصال من الجاليري"
              />

              <div className="p-3 bg-[#050505] border border-[#222222] rounded-lg text-xs text-[#888888] space-y-1">
                <p>✓ سيتم خصم المبلغ وتحديث رصيد المشروع تلقائياً.</p>
                <p>✓ سيتم تغيير حالة الطلب إلى <strong className="text-emerald-400">"تم الصرف بنجاح"</strong>.</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveReceiptReqId(null)}
                  className="px-3 py-2 border border-[#222222] rounded-lg text-xs text-[#888888]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs shadow-md"
                >
                  إتمام التحويل وإرفاق الإيصال
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MATERIAL INVOICE MODAL */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3">
          <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#222222] pb-3">
              <h3 className="font-bold text-[#F27D26] text-sm flex items-center gap-2">
                <Plus className="w-4 h-4" /> تسجيل فاتورة مواد جديدة
              </h3>
              <button onClick={() => setIsInvoiceModalOpen(false)} className="text-[#888888] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div>
                <label className="text-xs text-[#888888] block mb-1">المشروع المستهدف *</label>
                <select
                  value={invProjectId}
                  onChange={(e) => setInvProjectId(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-bold"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-[#888888] block mb-1">اسم المورد / الشركة *</label>
                <input
                  type="text"
                  required
                  value={invSupplier}
                  onChange={(e) => setInvSupplier(e.target.value)}
                  placeholder="مثال: شركة السويدي للكابلات"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#888888] block mb-1">نوع المواد</label>
                  <select
                    value={invType}
                    onChange={(e) => setInvType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
                  >
                    <option value="كابلات ولوحات كهرباء">كابلات ولوحات كهرباء</option>
                    <option value="مواسير ومستلزمات سباكة">مواسير ومستلزمات سباكة</option>
                    <option value="إسمنت وحديد">إسمنت وحديد</option>
                    <option value="سيراميك ولاصق">سيراميك ولاصق</option>
                    <option value="دهانات ومعجون">دهانات ومعجون</option>
                    <option value="رخام وخشب">رخام وخشب</option>
                    <option value="معدات وأدوات">معدات وأدوات</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[#888888] block mb-1">مبلغ الفاتورة (ج.م) *</label>
                  <input
                    type="number"
                    required
                    value={invAmount}
                    onChange={(e) => setInvAmount(e.target.value)}
                    placeholder="120000"
                    className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-[#F27D26] font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#888888] block mb-1">رقم الفاتورة</label>
                <input
                  type="text"
                  value={invNum}
                  onChange={(e) => setInvNum(e.target.value)}
                  placeholder="INV-2026-XXXX"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-[#888888] block mb-1">حالة السداد</label>
                <select
                  value={invStatus}
                  onChange={(e) => setInvStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs text-white"
                >
                  <option value="مدفوع">مدفوع</option>
                  <option value="مستحق">مستحق</option>
                  <option value="قيد الانتظار">قيد الانتظار</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="px-3 py-2 border border-[#222222] rounded-lg text-xs text-[#888888]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#F27D26] text-black font-bold rounded-lg text-xs hover:brightness-110"
                >
                  تسجيل الفاتورة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-t border-[#222222] max-w-md mx-auto">
        <div className="grid grid-cols-3 h-16 items-center dir-rtl px-1">
          <button
            onClick={() => setActiveTab('disbursals')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition relative ${
              activeTab === 'disbursals' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <div className="relative">
              <DollarSign className="w-5 h-5" />
              {approvedPayments.length > 0 && (
                <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-[#F27D26] text-black rounded-full text-[9px] font-bold font-mono">
                  {approvedPayments.length}
                </span>
              )}
            </div>
            <span className="text-[10px] truncate max-w-full">تحويل المستخلصات</span>
          </button>

          <button
            onClick={() => setActiveTab('invoices')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'invoices' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">فواتير التوريد</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1 transition ${
              activeTab === 'history' ? 'text-[#F27D26] font-bold' : 'text-[#777777] hover:text-[#E0E0E0]'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-[10px] truncate max-w-full">السجل المالي</span>
          </button>
        </div>
      </nav>

    </div>
  );
};
