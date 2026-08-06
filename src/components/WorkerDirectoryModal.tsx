import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Worker, WorkerCraft } from '../types';
import {
  Users,
  Search,
  Plus,
  Phone,
  Wallet,
  X,
  Trash2,
  Edit2,
  Check,
  Copy,
  Briefcase,
  AlertCircle,
} from 'lucide-react';

const CRAFTS: WorkerCraft[] = [
  'محارة',
  'سباكة',
  'كهرباء',
  'نجارة',
  'نقاشة وتكسية',
  'سيراميك وبورسلين',
  'جبس بورد',
  'تكييف وتبريد',
  'ألوميتال وحدايد',
  'رخام وجرانيت',
  'أخرى',
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectWorkerForPayment?: (worker: Worker) => void;
}

export const WorkerDirectoryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectWorkerForPayment,
}) => {
  const { workers, addWorker, deleteWorker, updateWorker } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCraft, setSelectedCraft] = useState<string>('الكل');
  const [isAdding, setIsAdding] = useState(false);
  const [editingWorkerId, setEditingWorkerId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Worker Form state
  const [name, setName] = useState('');
  const [craft, setCraft] = useState<WorkerCraft>('محارة');
  const [phone, setPhone] = useState('');
  const [walletNumber, setWalletNumber] = useState('');
  const [walletType, setWalletType] = useState<Worker['walletType']>('Vodafone Cash');
  const [dailyRateEgp, setDailyRateEgp] = useState<string>('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const filteredWorkers = workers.filter((w) => {
    const matchesSearch =
      w.name.includes(searchTerm) ||
      w.phone.includes(searchTerm) ||
      w.walletNumber.includes(searchTerm) ||
      w.craft.includes(searchTerm);
    const matchesCraft = selectedCraft === 'الكل' || w.craft === selectedCraft;
    return matchesSearch && matchesCraft;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !walletNumber) return;

    addWorker({
      name,
      craft,
      phone,
      walletNumber,
      walletType,
      dailyRateEgp: dailyRateEgp ? Number(dailyRateEgp) : undefined,
      notes,
    });

    // Reset
    setName('');
    setPhone('');
    setWalletNumber('');
    setDailyRateEgp('');
    setNotes('');
    setIsAdding(false);
  };

  const copyWallet = (id: string, num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-3 dir-rtl">
      <div className="bg-[#0F0F0F] border border-[#222222] text-[#E0E0E0] rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#222222] bg-[#0A0A0A]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F27D26]/10 border border-[#F27D26]/30 flex items-center justify-center text-[#F27D26]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#F27D26]">سجل ودليل الصنايعية</h2>
              <p className="text-xs text-[#888888]">بيانات الفنيين وأرقام المحافظ للتحويل السريع</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#888888] hover:text-white hover:bg-[#151515] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action & Filter Bar */}
        <div className="p-4 border-b border-[#222222] space-y-3 bg-[#050505]">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute right-3 top-3 text-[#555555]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث بالاسم، الحرفة، أو رقم المحفظة..."
                className="w-full pr-9 pl-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-sm focus:outline-none focus:border-[#F27D26] text-white placeholder:text-[#555555]"
              />
            </div>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#F27D26] text-black font-bold rounded-lg text-xs hover:brightness-110 transition shrink-0"
            >
              {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {isAdding ? 'إلغاء' : 'إضافة صنايعي'}
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <button
              onClick={() => setSelectedCraft('الكل')}
              className={`px-3 py-1 rounded-md shrink-0 transition font-mono ${
                selectedCraft === 'الكل'
                  ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40 font-bold'
                  : 'bg-[#151515] text-[#888888] hover:bg-[#111111]'
              }`}
            >
              الكل ({workers.length})
            </button>
            {CRAFTS.map((c) => {
              const count = workers.filter((w) => w.craft === c).length;
              return (
                <button
                  key={c}
                  onClick={() => setSelectedCraft(c)}
                  className={`px-3 py-1 rounded-md shrink-0 transition font-mono ${
                    selectedCraft === c
                      ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40 font-bold'
                      : 'bg-[#151515] text-[#888888] hover:bg-[#111111]'
                  }`}
                >
                  {c} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          
          {/* Add Worker Form */}
          {isAdding && (
            <form onSubmit={handleCreate} className="p-4 bg-[#050505] border border-[#F27D26]/40 rounded-xl space-y-3 shadow-lg">
              <h3 className="text-sm font-bold text-[#F27D26] flex items-center gap-2">
                <Plus className="w-4 h-4" /> تسجيل صنايعي جديد في الدليل
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#888888] block mb-1">اسم الصنايعي *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: المعلم صابر المحراوي"
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#888888] block mb-1">التخصص / الحرفة *</label>
                  <select
                    value={craft}
                    onChange={(e) => setCraft(e.target.value as WorkerCraft)}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white"
                  >
                    {CRAFTS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[#888888] block mb-1">رقم الهاتف للتواصل *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#888888] block mb-1">نوع المحفظة المالية</label>
                  <select
                    value={walletType}
                    onChange={(e) => setWalletType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white"
                  >
                    <option value="Vodafone Cash">فودافون كاش (Vodafone Cash)</option>
                    <option value="InstaPay">إنستا باي (InstaPay)</option>
                    <option value="Etisalat Cash">اتصالات كاش</option>
                    <option value="Orange Cash">أورنج كاش</option>
                    <option value="Bank Transfer">تحويل بنكي</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[#888888] block mb-1">رقم المحفظة / معرف التحويل *</label>
                  <input
                    type="text"
                    required
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                    placeholder="رقم المحفظة أو عنوان InstaPay"
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#888888] block mb-1">اليومية التقديرية (ج.م)</label>
                  <input
                    type="number"
                    value={dailyRateEgp}
                    onChange={(e) => setDailyRateEgp(e.target.value)}
                    placeholder="مثال: 550"
                    className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#888888] block mb-1">ملاحظات فنية / جودة العمل</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات حول سابقة أعماله أو التزامه بالوقت..."
                  className="w-full px-3 py-2 bg-[#111111] border border-[#222222] rounded-lg text-xs focus:outline-none focus:border-[#F27D26] text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#222222] text-xs text-[#888888] hover:bg-[#151515]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#F27D26] hover:brightness-110 text-black font-bold rounded-lg text-xs transition"
                >
                  حفظ الصنايعي في الدليل
                </button>
              </div>
            </form>
          )}

          {/* List of Workers */}
          {filteredWorkers.length === 0 ? (
            <div className="py-12 text-center text-[#555555] space-y-2">
              <Users className="w-12 h-12 mx-auto stroke-1 opacity-50" />
              <p className="text-sm font-medium">لا يوجد صنايعية مطبق عليهم البحث</p>
              <p className="text-xs">اضغط على "إضافة صنايعي" لتسجيل فني جديد في الدليل</p>
            </div>
          ) : (
            filteredWorkers.map((worker) => (
              <div
                key={worker.id}
                className="p-3.5 bg-[#151515] border border-[#222222] rounded-xl hover:border-[#333333] transition space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#222222] flex items-center justify-center text-[#F27D26] font-bold text-sm border border-[#333333]">
                      {worker.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{worker.name}</h4>
                        <span className="px-2 py-0.5 rounded bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/30 text-[10px] font-semibold">
                          {worker.craft}
                        </span>
                      </div>
                      <p className="text-xs text-[#888888] flex items-center gap-1 mt-0.5 font-mono">
                        <Phone className="w-3 h-3 text-[#555555]" /> {worker.phone}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    {onSelectWorkerForPayment && (
                      <button
                        onClick={() => {
                          onSelectWorkerForPayment(worker);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 bg-[#F27D26] text-black font-bold text-xs rounded-lg hover:brightness-110 transition"
                      >
                        اختيار للتحويل
                      </button>
                    )}
                    <button
                      onClick={() => deleteWorker(worker.id)}
                      className="p-1.5 rounded-lg text-[#555555] hover:text-rose-400 hover:bg-rose-950/20 transition"
                      title="حذف من الدليل"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Wallet Info Box */}
                <div className="flex items-center justify-between p-2.5 bg-[#0F0F0F] border border-[#222222] rounded-lg text-xs">
                  <div className="flex items-center gap-2 text-[#E0E0E0]">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <div>
                      <span className="text-[10px] text-[#555555] block">{worker.walletType}</span>
                      <span className="font-mono font-bold text-emerald-400">{worker.walletNumber}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => copyWallet(worker.id, worker.walletNumber)}
                    className="flex items-center gap-1 px-2 py-1 bg-[#1A1A1A] text-[#888888] hover:text-white hover:bg-[#222222] rounded text-[11px] transition font-mono"
                  >
                    {copiedId === worker.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> نسخ المحفظة
                      </>
                    )}
                  </button>
                </div>

                {/* Additional Info */}
                {(worker.dailyRateEgp || worker.notes) && (
                  <div className="flex items-center justify-between text-[11px] text-[#888888] pt-1 border-t border-[#222222]">
                    {worker.dailyRateEgp ? (
                      <span>اليومية: <strong className="text-white font-mono">{worker.dailyRateEgp} ج.م</strong></span>
                    ) : <span />}
                    {worker.notes && <span className="truncate max-w-[200px] text-[#555555]">{worker.notes}</span>}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#222222] bg-[#0A0A0A] text-center text-xs text-[#888888]">
          إجمالي الصنايعية المسجلين: <span className="text-[#F27D26] font-bold font-mono">{workers.length}</span> فني وصنايعي
        </div>
      </div>
    </div>
  );
};
