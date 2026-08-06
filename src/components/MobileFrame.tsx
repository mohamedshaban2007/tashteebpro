import React from 'react';
import { useApp } from '../context/AppContext';
import { Smartphone, Monitor } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

export const MobileFrame: React.FC<Props> = ({ children }) => {
  const { isMobileFrame, toggleMobileFrame } = useApp();

  if (!isMobileFrame) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex justify-center dir-rtl">
        <div className="w-full max-w-md min-h-screen bg-[#050505] text-[#E0E0E0] shadow-2xl sm:border-x border-[#222222] relative flex flex-col overflow-x-hidden">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-2 sm:p-6 dir-rtl">
      
      {/* Device Shell Bar */}
      <div className="mb-3 flex items-center justify-between w-full max-w-[420px] px-2 text-xs text-[#888888]">
        <span className="flex items-center gap-1 font-mono">
          <Smartphone className="w-4 h-4 text-[#F27D26]" /> وضع محاكي الجوال (Mobile Simulator)
        </span>
        <button
          onClick={toggleMobileFrame}
          className="text-[#F27D26] hover:underline flex items-center gap-1 font-mono"
        >
          <Monitor className="w-3.5 h-3.5" /> العودة للتكبير
        </button>
      </div>

      {/* iPhone / Smartphone Frame Container */}
      <div className="w-full max-w-[412px] h-[850px] max-h-[92vh] bg-[#050505] rounded-[48px] border-[10px] border-[#181818] shadow-2xl overflow-hidden flex flex-col relative ring-1 ring-[#333333]">
        
        {/* Dynamic Island / Notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-[#111111] rounded-full z-50 flex items-center justify-end px-3 border border-[#222222]">
          <div className="w-2 h-2 rounded-full bg-[#F27D26] animate-pulse" />
        </div>

        {/* Status Bar */}
        <div className="h-7 bg-[#050505] flex items-center justify-between px-6 pt-1 text-[10px] font-mono text-[#666666] shrink-0 select-none z-40">
          <span>09:41</span>
          <div className="flex items-center gap-1">
            <span className="text-[#F27D26]">5G</span>
            <span>100%</span>
          </div>
        </div>

        {/* Mobile Viewport Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col">
          {children}
        </div>

        {/* Home Indicator Bar */}
        <div className="h-4 bg-[#050505] flex items-center justify-center shrink-0">
          <div className="w-32 h-1 bg-[#333333] rounded-full" />
        </div>
      </div>
    </div>
  );
};
