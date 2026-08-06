import React from 'react';
import { useApp } from '../context/AppContext';
import { Clock, ShieldAlert, Phone, Mail, LogOut, UserCheck } from 'lucide-react';

export const WaitingApprovalScreen: React.FC = () => {
  const { currentUser, logout } = useApp();

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] flex flex-col items-center justify-center p-4 dir-rtl relative overflow-hidden font-sans">
      
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#F27D26]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#0F0F0F] border border-[#222222] rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-6 relative z-10">
        
        {/* Pending Icon */}
        <div className="w-20 h-20 rounded-full bg-[#F27D26]/10 border-2 border-[#F27D26]/30 flex items-center justify-center text-[#F27D26] mx-auto shadow-inner animate-pulse">
          <Clock className="w-10 h-10 stroke-[1.8]" />
        </div>

        {/* Header and Status */}
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] text-xs font-bold inline-block">
            حالة الحساب: قيد الانتظار
          </span>
          <h2 className="text-xl font-bold text-white tracking-tight">
            حسابك قيد المراجعة والموافقة من المالك
          </h2>
          <p className="text-xs text-[#888888] leading-relaxed max-w-xs mx-auto">
            أهلاً بك <strong className="text-white">{currentUser.name}</strong>. تم استلام طلب تسجيلك بدور{' '}
            <strong className="text-[#F27D26]">"{currentUser.role}"</strong> بنجاح، وهو حالياً في انتظار مراجعة واعتماد المالك لمنحك صلاحية الوصول للمنظومة.
          </p>
        </div>

        {/* User details badge */}
        <div className="p-3 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl text-xs space-y-1.5 text-right font-mono">
          <div className="flex items-center justify-between text-[#888888]">
            <span>البريد الإلكتروني:</span>
            <span className="text-white font-bold">{currentUser.email}</span>
          </div>
          <div className="flex items-center justify-between text-[#888888]">
            <span>رقم الهاتف:</span>
            <span className="text-white">{currentUser.phone || 'غير مدخل'}</span>
          </div>
        </div>

        {/* Support contact info box */}
        <div className="p-4 bg-[#050505] border border-[#222222] rounded-xl text-xs space-y-2 text-right">
          <p className="font-bold text-[#E0E0E0] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#F27D26]" /> لاستعجال التفعيل والبدء:
          </p>
          <div className="flex items-center justify-between text-[#888888] pt-1">
            <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-[#555555]" /> هاتف الدعم:</span>
            <span className="font-mono text-white">01000000001</span>
          </div>
          <div className="flex items-center justify-between text-[#888888]">
            <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-[#555555]" /> البريد:</span>
            <span className="font-mono text-white">admin@tashteeb.eg</span>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={logout}
          className="w-full py-2.5 bg-[#111111] hover:bg-[#1A1A1A] border border-[#222222] text-rose-400 hover:text-rose-300 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> تسجيل الخروج وتجربة حساب آخر
        </button>

      </div>
    </div>
  );
};

