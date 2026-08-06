import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import {
  HardHat,
  Lock,
  Mail,
  ArrowRight,
  ShieldAlert,
  Loader2,
} from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { loginUser, registerUser } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Register Fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('SiteEngineer');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (!emailOrPhone) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني أو رقم الهاتف');
      setLoading(false);
      return;
    }

    try {
      const success = await loginUser(emailOrPhone, password);
      if (!success) {
        setErrorMsg('بيانات الدخول غير صحيحة أو الحساب غير موجود. يرجى التأكد من البريد/الهاتف وكلمة المرور.');
      }
    } catch {
      setErrorMsg('حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (!regName || !regEmail || !regPhone) {
      setErrorMsg('يرجى ملء كافة الحقول المطلوبة');
      setLoading(false);
      return;
    }

    try {
      await registerUser(regName, regEmail, regPhone, regRole, regPassword);
    } catch {
      setErrorMsg('حدث خطأ أثناء إنشاء الحساب.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] flex flex-col items-center justify-center p-4 dir-rtl font-sans relative overflow-hidden">
      
      {/* Background Glow Elements */}
      <div className="absolute top-1/4 -right-20 w-80 h-80 bg-[#F27D26]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#0F0F0F] border border-[#222222] rounded-2xl p-6 sm:p-8 shadow-2xl relative z-10">
        
        {/* App Brand Header */}
        <div className="text-center space-y-3 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F27D26] to-[#A84A0A] p-0.5 mx-auto shadow-xl shadow-[#F27D26]/20">
            <div className="w-full h-full bg-[#050505] rounded-[14px] flex items-center justify-center text-[#F27D26]">
              <HardHat className="w-9 h-9 stroke-[2.2]" />
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">تطبيق تشطيب</h1>
            <p className="text-xs text-[#F27D26] font-medium mt-1">
              منظومة إدارة المواقع والتشطيبات والمستخلصات المالية
            </p>
          </div>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="flex bg-[#050505] p-1 rounded-xl border border-[#222222] mb-6 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg transition ${
              mode === 'login'
                ? 'bg-[#F27D26] text-black shadow-md'
                : 'text-[#888888] hover:text-white'
            }`}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 rounded-lg transition ${
              mode === 'register'
                ? 'bg-[#F27D26] text-black shadow-md'
                : 'text-[#888888] hover:text-white'
            }`}
          >
            إنشاء حساب جديد
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-950/30 border border-rose-900/50 rounded-xl text-xs text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1.5">
                البريد الإلكتروني أو رقم الهاتف
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute right-3.5 top-3.5 text-[#555555]" />
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="owner@tashteeb.eg أو 010XXXXXXXX"
                  className="w-full pr-10 pl-3 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition placeholder:text-[#555555]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1.5">كلمة المرور</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute right-3.5 top-3.5 text-[#555555]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pr-10 pl-3 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition placeholder:text-[#555555]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#F27D26] hover:brightness-110 disabled:opacity-50 text-black font-bold rounded-xl text-xs shadow-lg shadow-[#F27D26]/20 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-black" />
              ) : (
                <>
                  تسجيل الدخول للنظام <ArrowRight className="w-4 h-4 rotate-180" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1">الاسم بالكامل</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="مثال: م. أحمد عبد العزيز"
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="engineer@tashteeb.eg"
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1">كلمة المرور</label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1">رقم المحمول</label>
              <input
                type="tel"
                required
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="010XXXXXXXX"
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#888888] block mb-1">الدور الوظيفي المطلوب</label>
              <select
                value={regRole}
                onChange={(e) => setRegRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 bg-[#111111] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#F27D26] transition"
              >
                <option value="Owner">صاحب العمل / المالك (Owner)</option>
                <option value="ChiefEngineer">مهندس مسؤول رئيسي (Chief Engineer)</option>
                <option value="SiteEngineer">مهندس موقع (Site Engineer)</option>
                <option value="Accountant">محاسب مالي (Accountant)</option>
              </select>
            </div>

            <p className="text-[11px] text-[#F27D26] bg-[#421C0E] p-2.5 rounded-lg border border-[#F27D26]/30">
              * ملاحظة: الحسابات الجديدة تدخل في حالة <strong className="underline">انتظار الموافقة</strong> (Pending Approval) لحين اعتمادها من الإدارة.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#F27D26] hover:brightness-110 disabled:opacity-50 text-black font-bold rounded-xl text-xs shadow-lg shadow-[#F27D26]/20 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-black" />
              ) : (
                <>
                  إنشاء حساب وإرسال للطلب <ArrowRight className="w-4 h-4 rotate-180" />
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

