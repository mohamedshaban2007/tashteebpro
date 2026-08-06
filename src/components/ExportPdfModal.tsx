import React, { useRef, useState } from 'react';
import { X, Download, Printer, FileText, CheckCircle2, ShieldCheck, Building2 } from 'lucide-react';
import { Project, PaymentRequest, MaterialInvoice } from '../types';

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  paymentRequests: PaymentRequest[];
  materialInvoices: MaterialInvoice[];
}

export const ExportPdfModal: React.FC<ExportPdfModalProps> = ({
  isOpen,
  onClose,
  project,
  paymentRequests,
  materialInvoices,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  // Filter project specific records
  const projPayments = paymentRequests.filter(
    (p) => p.projectId === project.id && (p.status === 'completed' || p.status === 'approved_for_payment')
  );
  const projInvoices = materialInvoices.filter((i) => i.projectId === project.id);

  const totalPaymentsSpent = projPayments.reduce((acc, p) => acc + p.amountEgp, 0);
  const totalInvoicesSpent = projInvoices.reduce((acc, i) => acc + i.amountEgp, 0);
  const grandTotalSpent = totalPaymentsSpent + totalInvoicesSpent;
  const remainingBudget = project.budgetEgp - grandTotalSpent;

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    try {
      // Dynamically load html2pdf.js
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf: any = html2pdfModule.default || html2pdfModule;

      const element = printRef.current;
      if (element) {
        const opt = {
          margin: [10, 10, 10, 10],
          filename: `مستخلص_${project.name}_${new Date().toISOString().split('T')[0]}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        };
        await html2pdf().set(opt).from(element).save();
      }
    } catch (err) {
      console.warn('html2pdf error, fallback to browser print:', err);
      window.print();
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0F0F0F] border border-[#222222] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Top Bar */}
        <div className="p-4 bg-[#141414] border-b border-[#222222] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white">
            <FileText className="w-5 h-5 text-[#F27D26]" />
            <h2 className="font-bold text-sm sm:text-base">تصدير تقرير المستخلص المالي والفني</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-[#222222] hover:bg-[#333333] text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> طباعة
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              className="px-4 py-1.5 bg-[#F27D26] hover:bg-[#e06c17] text-black font-bold text-xs rounded-lg transition flex items-center gap-1.5 shadow"
            >
              <Download className="w-4 h-4" /> {isGenerating ? 'جاري إنشاء PDF...' : 'تحميل PDF'}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-[#888888] hover:text-white rounded-lg hover:bg-[#222222] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Content Area */}
        <div className="p-6 overflow-y-auto bg-neutral-900 text-white space-y-6">
          <div
            ref={printRef}
            className="p-8 bg-white text-black rounded-xl space-y-6 text-right font-sans border border-gray-200"
            style={{ direction: 'rtl' }}
          >
            {/* Header Document Section */}
            <div className="flex items-center justify-between border-b-2 border-amber-600 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-7 h-7 text-amber-600" />
                  <h1 className="text-2xl font-black text-gray-900">منصة تشطيب للتطوير والمقاولات</h1>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  تقرير المستخلص التنفيذي والمالي المعتمد للمشروعات
                </p>
              </div>
              <div className="text-left text-xs text-gray-600 font-mono">
                <p className="font-bold text-amber-700">التاريخ: {currentDate}</p>
                <p>رقم المستخلص: TASHTEEB-{project.id.slice(-6).toUpperCase()}</p>
              </div>
            </div>

            {/* Project Main Info Box */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 text-xs">
              <div>
                <span className="text-gray-500 block">اسم المشروع:</span>
                <span className="font-bold text-sm text-gray-900">{project.name}</span>
              </div>
              <div>
                <span className="text-gray-500 block">اسم العميل:</span>
                <span className="font-bold text-sm text-gray-900">{project.clientName || 'غير محدد'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">الموقع:</span>
                <span className="font-bold text-sm text-gray-900">{project.location}</span>
              </div>
              <div>
                <span className="text-gray-500 block">مهندس الموقع:</span>
                <span className="font-bold text-sm text-gray-900">{project.siteEngineerName || 'غير معين'}</span>
              </div>
            </div>

            {/* Financial Summary KPI Cards */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <span className="text-xs text-amber-800 font-bold block">إجمالي ميزانية المشروع</span>
                <span className="text-lg font-black text-amber-900">
                  {project.budgetEgp.toLocaleString()} ج.م
                </span>
              </div>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                <span className="text-xs text-rose-800 font-bold block">إجمالي المصروفات المنفذة</span>
                <span className="text-lg font-black text-rose-900">
                  {grandTotalSpent.toLocaleString()} ج.م
                </span>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <span className="text-xs text-emerald-800 font-bold block">المتبقي من الميزانية</span>
                <span className="text-lg font-black text-emerald-900">
                  {remainingBudget.toLocaleString()} ج.م
                </span>
              </div>
            </div>

            {/* Project Stages Progress Table */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 border-r-4 border-amber-600 pr-2 mb-3">
                1. بيان مراحل التنفيذ ونسب الإنجاز الفني
              </h3>
              <table className="w-full text-xs text-right border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100 text-gray-700 font-bold">
                    <th className="p-2 border border-gray-300">#</th>
                    <th className="p-2 border border-gray-300">مرحلة التنفيذ</th>
                    <th className="p-2 border border-gray-300">نسبة الإنجاز</th>
                    <th className="p-2 border border-gray-300">الحالة الفنية</th>
                  </tr>
                </thead>
                <tbody>
                  {(project.stages || [
                    { id: '1', name: 'تأسيس السباكة', completionPercentage: project.completionPercentage },
                    { id: '2', name: 'تأسيس الكهرباء', completionPercentage: project.completionPercentage },
                    { id: '3', name: 'المحارة', completionPercentage: project.completionPercentage },
                    { id: '4', name: 'البلاط والسيراميك', completionPercentage: project.completionPercentage },
                    { id: '5', name: 'التشطيب النهائي', completionPercentage: project.completionPercentage },
                  ]).map((stage, idx) => (
                    <tr key={stage.id} className="border-b border-gray-200">
                      <td className="p-2 border border-gray-300 font-bold">{idx + 1}</td>
                      <td className="p-2 border border-gray-300 font-bold">{stage.name}</td>
                      <td className="p-2 border border-gray-300 font-mono font-bold">
                        {stage.completionPercentage}%
                      </td>
                      <td className="p-2 border border-gray-300">
                        {stage.completionPercentage >= 100 ? (
                          <span className="text-emerald-700 font-bold">مكتمل بالكامل</span>
                        ) : stage.completionPercentage > 0 ? (
                          <span className="text-amber-700 font-bold">قيد التنفيذ</span>
                        ) : (
                          <span className="text-gray-400">لم تبدأ بعد</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Expenses & Worker Disbursements Table */}
            <div>
              <h3 className="text-sm font-bold text-gray-800 border-r-4 border-amber-600 pr-2 mb-3">
                2. بيان المدفوعات والتحويلات المصروفة
              </h3>
              {projPayments.length === 0 ? (
                <p className="text-xs text-gray-500 italic p-3 bg-gray-50 rounded">لا توجد مدفوعات مسجلة للمشروع حتى الآن.</p>
              ) : (
                <table className="w-full text-xs text-right border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-bold">
                      <th className="p-2 border border-gray-300">المستفيد / الصنايعي</th>
                      <th className="p-2 border border-gray-300">البند / التصنيف</th>
                      <th className="p-2 border border-gray-300">المبلغ</th>
                      <th className="p-2 border border-gray-300">وسيلة التحويل</th>
                      <th className="p-2 border border-gray-300">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projPayments.map((pay) => (
                      <tr key={pay.id} className="border-b border-gray-200">
                        <td className="p-2 border border-gray-300 font-bold">{pay.workerName}</td>
                        <td className="p-2 border border-gray-300">{pay.category}</td>
                        <td className="p-2 border border-gray-300 font-mono font-bold text-emerald-800">
                          {pay.amountEgp.toLocaleString()} ج.م
                        </td>
                        <td className="p-2 border border-gray-300 font-mono">
                          {pay.workerWalletType} ({pay.workerWalletNumber})
                        </td>
                        <td className="p-2 border border-gray-300 text-gray-500">
                          {new Date(pay.createdAt).toLocaleDateString('ar-EG')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Material Invoices Table */}
            {projInvoices.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-800 border-r-4 border-amber-600 pr-2 mb-3">
                  3. فواتير شراء ومشتريات المواد والموردين
                </h3>
                <table className="w-full text-xs text-right border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-bold">
                      <th className="p-2 border border-gray-300">المورد</th>
                      <th className="p-2 border border-gray-300">نوع الخامات</th>
                      <th className="p-2 border border-gray-300">المبلغ</th>
                      <th className="p-2 border border-gray-300">رقم الفاتورة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projInvoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-gray-200">
                        <td className="p-2 border border-gray-300 font-bold">{inv.supplierName}</td>
                        <td className="p-2 border border-gray-300">{inv.materialType}</td>
                        <td className="p-2 border border-gray-300 font-mono font-bold">
                          {inv.amountEgp.toLocaleString()} ج.م
                        </td>
                        <td className="p-2 border border-gray-300 font-mono">{inv.invoiceNumber}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Signature & Official Stamp Placeholders */}
            <div className="pt-8 grid grid-cols-3 gap-4 text-center border-t-2 border-gray-200 text-xs">
              <div className="space-y-12">
                <p className="font-bold text-gray-800">مهندس الموقع المسؤول</p>
                <p className="text-gray-400 font-mono">التوقيع: .....................</p>
              </div>
              <div className="space-y-12">
                <p className="font-bold text-gray-800">اعتماد المحاسب المالي</p>
                <p className="text-gray-400 font-mono">التوقيع: .....................</p>
              </div>
              <div className="space-y-12">
                <p className="font-bold text-gray-800">اعتماد مالك الشركة / المشروع</p>
                <p className="text-gray-400 font-mono">الختم والتوقيع: .....................</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
