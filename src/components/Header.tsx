import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import {
  HardHat,
  Users,
  Smartphone,
  Monitor,
  ChevronDown,
  Bell,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Building,
  Briefcase,
  DollarSign,
  UserCheck,
} from 'lucide-react';

interface Props {
  onOpenWorkerDirectory: () => void;
}

export const Header: React.FC<Props> = ({ onOpenWorkerDirectory }) => {
  const {
    currentUser,
    loginAsRole,
    logout,
    isMobileFrame,
    toggleMobileFrame,
    delayedSchedulesCount,
    pendingOwnerApprovalsCount,
    pendingChiefApprovalsCount,
    pendingAccountantDisbursalsCount,
    workers,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    isOffline,
  } = useApp();

  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);

  const getRoleArabic = (role?: UserRole) => {
    switch (role) {
      case 'Owner':
        return 'مالك المشروع / صاحب العمل';
      case 'ChiefEngineer':
        return 'مهندس مسؤول رئيسي (Chief)';
      case 'SiteEngineer':
        return 'مهندس موقع (Site Eng)';
      case 'Accountant':
        return 'محاسب مالي (Financial)';
      default:
        return 'مستخدم';
    }
  };

  const getRoleBadgeColor = (role?: UserRole) => {
    switch (role) {
      case 'Owner':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'ChiefEngineer':
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
      case 'SiteEngineer':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/40';
      case 'Accountant':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  // Calculate total alerts based on user role
  let badgeCount = unreadNotificationsCount;
  if (currentUser?.role === 'Owner') {
    badgeCount += delayedSchedulesCount + pendingOwnerApprovalsCount;
  } else if (currentUser?.role === 'ChiefEngineer') {
    badgeCount += delayedSchedulesCount + pendingChiefApprovalsCount;
  } else if (currentUser?.role === 'Accountant') {
    badgeCount += pendingAccountantDisbursalsCount;
  }

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#222222] text-[#E0E0E0] dir-rtl">
      {/* Offline Status Warning Banner */}
      {isOffline && (
        <div className="bg-amber-600/90 text-black px-4 py-1.5 text-center text-xs font-bold flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-black" />
          <span>أنت تعمل في الوضع غير المتصل بالإنترنت (Offline). سيتم حفظ تعديلاتك كمسودة محلياً ومزامنتها فور عودة الاتصال.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        
        {/* Brand & App Name */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F27D26] to-[#A84A0A] p-0.5 shadow-lg shadow-[#F27D26]/20">
            <div className="w-full h-full bg-[#050505] rounded-[10px] flex items-center justify-center text-[#F27D26]">
              <HardHat className="w-6 h-6 stroke-[2.2]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                تشطيب <span className="text-[#F27D26] text-sm font-normal">Tashteeb</span>
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] bg-[#111111] text-[#888888] border border-[#222222] font-mono">
                Pro
              </span>
            </div>
            <p className="text-[10px] text-[#888888] hidden xs:block">
              نظام إدارة المواقع، الجداول والصرف المالي
            </p>
          </div>
        </div>

        {/* Center Actions: Worker Directory & Frame Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Worker Directory Button */}
          <button
            onClick={onOpenWorkerDirectory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] hover:bg-[#151515] border border-[#333333] hover:border-[#F27D26] text-[#F27D26] text-xs font-semibold transition shadow-xs"
            title="فتح دليل بيانات الصنايعية"
          >
            <Users className="w-4 h-4 text-[#F27D26]" />
            <span className="hidden md:inline">دليل الصنايعية</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#F27D26]/20 text-[#F27D26] text-[10px] font-mono font-bold">
              {workers.length}
            </span>
          </button>

          {/* View Mode Toggle (Mobile Simulator vs Responsive Desktop) */}
          <button
            onClick={toggleMobileFrame}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
              isMobileFrame
                ? 'bg-[#F27D26]/10 border-[#F27D26]/40 text-[#F27D26]'
                : 'bg-[#111111] border border-[#222222] text-[#888888] hover:text-white'
            }`}
            title="تبديل معاينة محاكي الموبايل"
          >
            {isMobileFrame ? <Smartphone className="w-4 h-4 text-[#F27D26]" /> : <Monitor className="w-4 h-4" />}
            <span className="hidden sm:inline">{isMobileFrame ? 'وضع الجوال' : 'عرض الشاشة'}</span>
          </button>

          {/* Notifications Button */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationPopup(!showNotificationPopup)}
              className="relative p-2 rounded-lg bg-[#111111] border border-[#222222] hover:border-[#333333] text-[#888888] hover:text-white transition"
              title="التنبيهات والأوامر العاجلة"
            >
              <Bell className="w-4 h-4" />
              {badgeCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#F27D26] text-slate-950 rounded-full text-[10px] font-bold font-mono flex items-center justify-center animate-pulse">
                  {badgeCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotificationPopup && (
              <div className="absolute left-0 mt-2 w-80 bg-[#0F0F0F] border border-[#222222] rounded-xl shadow-2xl p-3 z-50 text-xs space-y-2 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#222222] pb-2">
                  <span className="font-bold text-[#E0E0E0] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#F27D26]" /> التنبيهات والأحداث
                  </span>
                  {notifications.length > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[10px] text-[#F27D26] hover:underline font-bold"
                    >
                      تحديد الكل كقروء
                    </button>
                  )}
                </div>

                {/* Notifications Log */}
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                      n.isRead
                        ? 'bg-[#121212] border-[#222222] text-[#888888]'
                        : 'bg-[#181818] border-[#F27D26]/40 text-white font-semibold'
                    }`}
                  >
                    <p className="font-bold text-[#F27D26]">{n.title}</p>
                    <p className="text-[11px] leading-relaxed">{n.message}</p>
                    <span className="text-[9px] text-[#555555] block font-mono">
                      {new Date(n.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}

                {delayedSchedulesCount > 0 && (currentUser?.role === 'Owner' || currentUser?.role === 'ChiefEngineer') && (
                  <div className="p-2.5 bg-rose-950/30 border border-rose-900/50 rounded-lg text-rose-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">تنبيه تأخير جدول أسبوعي!</p>
                      <p className="text-[11px] text-rose-200/80">
                        توجد ({delayedSchedulesCount}) بند في الجدول الأسبوعي متأخر عن الموعد المحدد.
                      </p>
                    </div>
                  </div>
                )}

                {pendingOwnerApprovalsCount > 0 && currentUser?.role === 'Owner' && (
                  <div className="p-2.5 bg-[#421C0E] border border-[#F27D26]/40 rounded-lg text-[#F27D26] flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">طلبات صرف تتجاوز 50,000 ج.م!</p>
                      <p className="text-[11px] text-orange-200/80">
                        توجد ({pendingOwnerApprovalsCount}) طلبات صرف تحتاج موافقتك الصريحة بصفتك المالك.
                      </p>
                    </div>
                  </div>
                )}

                {pendingChiefApprovalsCount > 0 && currentUser?.role === 'ChiefEngineer' && (
                  <div className="p-2.5 bg-cyan-950/30 border border-cyan-800/40 rounded-lg text-cyan-300 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">طلبات صرف معلقة للمراجعة</p>
                      <p className="text-[11px] text-cyan-200/80">
                        توجد ({pendingChiefApprovalsCount}) طلبات صرف مقدمة من المهندسين لمراجعتها.
                      </p>
                    </div>
                  </div>
                )}

                {pendingAccountantDisbursalsCount > 0 && currentUser?.role === 'Accountant' && (
                  <div className="p-2.5 bg-emerald-950/30 border border-emerald-800/40 rounded-lg text-emerald-400 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">أوامر صرف جاهزة للتحويل</p>
                      <p className="text-[11px] text-emerald-300/80">
                        توجد ({pendingAccountantDisbursalsCount}) أمر صرف معتمد جاهز للتحويل وإرفاق الإيصال.
                      </p>
                    </div>
                  </div>
                )}

                {badgeCount === 0 && notifications.length === 0 && (
                  <p className="text-[#555555] text-center py-4">لا توجد تنبيهات جديدة حالياً</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* User Profile & Quick Role Switcher */}
        {currentUser ? (
          <div className="relative">
            <button
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              className="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-[#111111] border border-[#222222] hover:border-[#333333] transition"
            >
              <img
                src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover border border-[#333333]"
              />
              <div className="text-right hidden sm:block">
                <span className="text-xs font-bold text-white block leading-tight">
                  {currentUser.name}
                </span>
                <span className={`inline-block px-1.5 py-0.2 text-[9px] font-semibold border rounded ${getRoleBadgeColor(currentUser.role)}`}>
                  {getRoleArabic(currentUser.role)}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#888888]" />
            </button>

            {/* User Profile Menu */}
            {isRoleMenuOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-[#0F0F0F] border border-[#222222] rounded-xl shadow-2xl p-2 z-50 text-xs space-y-1">
                <div className="p-2 border-b border-[#222222]">
                  <p className="text-white font-bold">{currentUser.name}</p>
                  <p className="text-[10px] text-[#888888] font-mono">{currentUser.email}</p>
                </div>

                <button
                  onClick={() => {
                    logout();
                    setIsRoleMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 p-2 rounded-lg text-rose-400 hover:bg-rose-950/20 text-right transition font-medium"
                >
                  <LogOut className="w-4 h-4" /> تسجيل الخروج من النظام
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-[#888888]">تسجيل الدخول</div>
        )}

      </div>
    </header>
  );
};
