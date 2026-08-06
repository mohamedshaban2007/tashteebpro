import React from 'react';
import { Search, Filter, Calendar, Tag, Building, CheckCircle2, RotateCcw } from 'lucide-react';
import { Project } from '../types';

export interface SearchFilterState {
  searchQuery: string;
  dateRange: 'all' | 'today' | 'week' | 'month';
  category: string;
  projectId: string;
  status: string;
}

interface GlobalSearchFilterProps {
  filters: SearchFilterState;
  onFilterChange: (newFilters: SearchFilterState) => void;
  projects: Project[];
  categories?: string[];
  statuses?: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}

export const GlobalSearchFilter: React.FC<GlobalSearchFilterProps> = ({
  filters,
  onFilterChange,
  projects,
  categories = [
    'دفعة تحت الحساب / سلفة',
    'مشتريات ومواد جابها الصنايعي',
    'تصفية / تسوية حساب',
    'إسمنت وحديد',
    'كابلات ولوحات كهرباء',
    'مواسير ومستلزمات سباكة',
    'سيراميك ولاصق',
    'دهانات ومعجون',
  ],
  statuses = [
    { value: 'all', label: 'جميع الحالات' },
    { value: 'pending', label: 'قيد الانتظار / المراجعة' },
    { value: 'approved', label: 'معتمد / جاهز للصرف' },
    { value: 'completed', label: 'تم الصرف والإغلاق' },
    { value: 'rejected', label: 'مرفوض' },
  ],
  placeholder = 'بحث باسم المشروع، الصنايعي، المورد، رقم الفاتورة أو الملاحظات...',
  className = '',
}) => {
  const handleReset = () => {
    onFilterChange({
      searchQuery: '',
      dateRange: 'all',
      category: 'all',
      projectId: 'all',
      status: 'all',
    });
  };

  const hasActiveFilters =
    filters.searchQuery !== '' ||
    filters.dateRange !== 'all' ||
    filters.category !== 'all' ||
    filters.projectId !== 'all' ||
    filters.status !== 'all';

  return (
    <div className={`p-4 bg-[#0F0F0F] border border-[#222222] rounded-xl space-y-3 shadow-lg ${className}`}>
      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#888888] absolute right-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={filters.searchQuery}
          onChange={(e) => onFilterChange({ ...filters, searchQuery: e.target.value })}
          placeholder={placeholder}
          className="w-full pr-10 pl-4 py-2.5 bg-[#141414] border border-[#262626] rounded-lg text-xs text-white placeholder-[#666666] focus:outline-none focus:border-[#F27D26] font-medium"
        />
        {filters.searchQuery && (
          <button
            onClick={() => onFilterChange({ ...filters, searchQuery: '' })}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#888888] hover:text-white"
          >
            مسح
          </button>
        )}
      </div>

      {/* Filter Options Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {/* Project Selector */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#888888] font-bold flex items-center gap-1">
            <Building className="w-3 h-3 text-[#F27D26]" /> المشروع
          </label>
          <select
            value={filters.projectId}
            onChange={(e) => onFilterChange({ ...filters, projectId: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-[#141414] border border-[#262626] rounded-md text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
          >
            <option value="all">جميع المشروعات</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category Selector */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#888888] font-bold flex items-center gap-1">
            <Tag className="w-3 h-3 text-[#F27D26]" /> البند / التصنيف
          </label>
          <select
            value={filters.category}
            onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-[#141414] border border-[#262626] rounded-md text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
          >
            <option value="all">جميع البنود والتصنيفات</option>
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range Selector */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#888888] font-bold flex items-center gap-1">
            <Calendar className="w-3 h-3 text-[#F27D26]" /> الفترة الزمنية
          </label>
          <select
            value={filters.dateRange}
            onChange={(e) =>
              onFilterChange({ ...filters, dateRange: e.target.value as SearchFilterState['dateRange'] })
            }
            className="w-full px-2.5 py-1.5 bg-[#141414] border border-[#262626] rounded-md text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
          >
            <option value="all">كل الأوقات</option>
            <option value="today">اليوم فقط</option>
            <option value="week">الأسبوع الحالي</option>
            <option value="month">هذا الشهر</option>
          </select>
        </div>

        {/* Status Selector */}
        <div className="space-y-1">
          <label className="text-[10px] text-[#888888] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#F27D26]" /> الحالة
          </label>
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-[#141414] border border-[#262626] rounded-md text-xs text-white focus:outline-none focus:border-[#F27D26] font-bold"
          >
            {statuses.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Clear Bar */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between pt-1 text-[11px] text-[#AAAAAA]">
          <span className="flex items-center gap-1">
            <Filter className="w-3 h-3 text-[#F27D26]" /> التصفية النشطة مفعلة
          </span>
          <button
            onClick={handleReset}
            className="text-[#F27D26] hover:underline flex items-center gap-1 font-bold"
          >
            <RotateCcw className="w-3 h-3" /> إعادة تعيين الفلاتر
          </button>
        </div>
      )}
    </div>
  );
};
