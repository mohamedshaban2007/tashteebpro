import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Project, WeeklyScheduleItem } from '../types';
import { Building, Calendar, Plus, Trash2, X, Briefcase } from 'lucide-react';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DraftSchedule {
  weekNumber: number;
  title: string;
  targetDescription: string;
  startDate: string;
  endDate: string;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose }) => {
  const { users, addProject } = useApp();

  const siteEngineers = users.filter((u) => u.role === 'SiteEngineer' && u.status === 'approved');

  // Form State
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [clientName, setClientName] = useState('');
  const [type, setType] = useState<Project['type']>('فيلا');
  const [budgetEgp, setBudgetEgp] = useState('');
  const [siteEngineerId, setSiteEngineerId] = useState('');

  // Dynamic Weekly Schedule Details Form
  const todayStr = new Date().toISOString().split('T')[0];
  const nextWeekStr = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const week2EndStr = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

  const [weeklySchedules, setWeeklySchedules] = useState<DraftSchedule[]>([
    {
      weekNumber: 1,
      title: 'التجهيز والمعاينة الأولية',
      targetDescription: 'استلام الموقع والبدء في تجهيز شبكات المياه والكهرباء المؤقتة وتكسير الحوائط حسب المخطط',
      startDate: todayStr,
      endDate: nextWeekStr,
    },
    {
      weekNumber: 2,
      title: 'أعمال التأسيس وتمديد الشبكات',
      targetDescription: 'تأسيس مواسير السباكة والكهرباء واختبار الضغط والتأكد من استلام العزل الكيميائي المزدوج',
      startDate: nextWeekStr,
      endDate: week2EndStr,
    },
  ]);

  if (!isOpen) return null;

  const handleAddWeek = () => {
    const nextWeekNum = weeklySchedules.length + 1;
    const lastSchedule = weeklySchedules[weeklySchedules.length - 1];
    const startDate = lastSchedule ? lastSchedule.endDate : todayStr;
    const endDate = new Date(new Date(startDate).getTime() + 7 * 86400000).toISOString().split('T')[0];

    setWeeklySchedules((prev) => [
      ...prev,
      {
        weekNumber: nextWeekNum,
        title: `الأسبوع ${nextWeekNum}: مرحلة التنفيذ ${nextWeekNum}`,
        targetDescription: '',
        startDate,
        endDate,
      },
    ]);
  };

  const handleRemoveWeek = (index: number) => {
    if (weeklySchedules.length <= 1) return;
    setWeeklySchedules((prev) =>
      prev.filter((_, i) => i !== index).map((item, idx) => ({ ...item, weekNumber: idx + 1 }))
    );
  };

  const handleWeekChange = (index: number, field: keyof DraftSchedule, value: any) => {
    setWeeklySchedules((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !location || !budgetEgp) return;

    const eng = siteEngineers.find((u) => u.id === siteEngineerId);

    const formattedWeeklySchedules: Omit<WeeklyScheduleItem, 'id' | 'projectId'>[] = weeklySchedules.map((sch) => ({
      weekNumber: sch.weekNumber,
      title: sch.title || `الأسبوع ${sch.weekNumber}`,
      targetDescription: sch.targetDescription || 'أعمال تنفيذ ومتابعة أسبوعية',
      startDate: sch.startDate || todayStr,
      endDate: sch.endDate || nextWeekStr,
      status: 'on_track',
    }));

    await addProject({
      name,
      location,
      clientName: clientName || 'عميل محلي',
      type,
      status: 'نشط',
      siteEngineerId: siteEngineerId || undefined,
      siteEngineerName: eng?.name || undefined,
      budgetEgp: Number(budgetEgp),
      startDate: todayStr,
      weeklySchedules: formattedWeeklySchedules,
    });

    // Reset Form
    setName('');
    setLocation('');
    setClientName('');
    setBudgetEgp('');
    setSiteEngineerId('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 overflow-y-auto">
      <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-2xl p-5 sm:p-6 shadow-2xl space-y-4 my-8 max-h-[90vh] flex flex-col dir-rtl font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#222222] pb-3 shrink-0">
          <h3 className="font-bold text-[#F27D26] text-base flex items-center gap-2">
            <Building className="w-5 h-5" /> إضافة مشروع / وحدة سكنية جديدة
          </h3>
          <button onClick={onClose} className="text-[#888888] hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
          
          {/* Main Info Box */}
          <div className="space-y-3 bg-[#050505] p-4 rounded-xl border border-[#222222]">
            <h4 className="font-bold text-white text-xs flex items-center gap-1.5 border-b border-[#222222] pb-2">
              <Briefcase className="w-4 h-4 text-[#F27D26]" /> البيانات الأساسية للمشروع
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[#888888] block mb-1">اسم المشروع / الوحدة *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: فيلا الياسمين - التجمع الخامس"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
                />
              </div>

              <div>
                <label className="text-[#888888] block mb-1">الموقع / العنوان التفصيلي *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="التجمع الخامس - القاهرة"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[#888888] block mb-1">اسم العميل / المالِك</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="أ. هشام زكي"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
                />
              </div>

              <div>
                <label className="text-[#888888] block mb-1">نوع العقار</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
                >
                  <option value="فيلا">فيلا</option>
                  <option value="شقة سكنية">شقة سكنية</option>
                  <option value="شاليه ساحلي">شاليه ساحلي</option>
                  <option value="مبنى إداري">مبنى إداري</option>
                  <option value="محل تجاري">محل تجاري</option>
                </select>
              </div>

              <div>
                <label className="text-[#888888] block mb-1">الميزانية التقديرية (ج.م) *</label>
                <input
                  type="number"
                  required
                  value={budgetEgp}
                  onChange={(e) => setBudgetEgp(e.target.value)}
                  placeholder="800000"
                  className="w-full px-3.5 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white font-mono focus:outline-none focus:border-[#F27D26]"
                />
              </div>
            </div>

            <div>
              <label className="text-[#888888] block mb-1">تعيين مهندس الموقع المسئول</label>
              <select
                value={siteEngineerId}
                onChange={(e) => setSiteEngineerId(e.target.value)}
                className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-white focus:outline-none focus:border-[#F27D26]"
              >
                <option value="">-- تعيين لاحقاً --</option>
                {siteEngineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.name} ({eng.phone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* DYNAMIC WEEKLY TIMELINE DETAILS SECTION */}
          <div className="space-y-3 bg-[#050505] p-4 rounded-xl border border-[#222222]">
            <div className="flex items-center justify-between border-b border-[#222222] pb-2">
              <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#F27D26]" /> تفاصيل الجدول الزمني والخطة الأسبوعية للمشروع
              </h4>
              <button
                type="button"
                onClick={handleAddWeek}
                className="px-3 py-1 bg-[#F27D26]/20 text-[#F27D26] hover:bg-[#F27D26]/30 border border-[#F27D26]/30 font-bold rounded-lg text-[11px] flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة أسبوع جديد
              </button>
            </div>

            <p className="text-[11px] text-[#888888]">
              يمكنك كتابة تفاصيل كل أسبوع ومستهدفاته الفنية ليتم إدراجها مباشرة في الجدول الزمني للمشروع.
            </p>

            <div className="space-y-3">
              {weeklySchedules.map((sch, index) => (
                <div
                  key={index}
                  className="p-3 bg-[#111111] border border-[#222222] rounded-lg space-y-2.5 relative"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-[#F27D26] text-black font-bold font-mono rounded text-[11px]">
                        الأسبوع {sch.weekNumber}
                      </span>
                      <input
                        type="text"
                        value={sch.title}
                        onChange={(e) => handleWeekChange(index, 'title', e.target.value)}
                        placeholder="عنوان المرحلة الأسبوعية"
                        className="px-2.5 py-1 bg-[#050505] border border-[#222222] rounded text-white font-bold text-xs focus:outline-none focus:border-[#F27D26] flex-1 min-w-0"
                      />
                    </div>

                    {weeklySchedules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveWeek(index)}
                        className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-950/30 transition shrink-0"
                        title="حذف الأسبوع"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="text-[10px] text-[#888888] block mb-1">وصف المستهدف الفني والبنود المطلوبة:</label>
                    <textarea
                      rows={2}
                      value={sch.targetDescription}
                      onChange={(e) => handleWeekChange(index, 'targetDescription', e.target.value)}
                      placeholder="تفاصيل التوريد والتنفيذ والاستلام الفني هذا الأسبوع..."
                      className="w-full p-2 bg-[#050505] border border-[#222222] rounded text-white text-xs focus:outline-none focus:border-[#F27D26]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#888888] block text-[10px] mb-0.5">تاريخ بدء الأسبوع:</span>
                      <input
                        type="date"
                        value={sch.startDate}
                        onChange={(e) => handleWeekChange(index, 'startDate', e.target.value)}
                        className="w-full px-2 py-1 bg-[#050505] border border-[#222222] rounded text-white font-mono"
                      />
                    </div>

                    <div>
                      <span className="text-[#888888] block text-[10px] mb-0.5">تاريخ انتهاء الأسبوع:</span>
                      <input
                        type="date"
                        value={sch.endDate}
                        onChange={(e) => handleWeekChange(index, 'endDate', e.target.value)}
                        className="w-full px-2 py-1 bg-[#050505] border border-[#222222] rounded text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 shrink-0 border-t border-[#222222]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#222222] rounded-lg text-xs text-[#888888] hover:text-white"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition shadow-md"
            >
              حفظ وتأسيس المشروع بالخطة الأسبوعية
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
