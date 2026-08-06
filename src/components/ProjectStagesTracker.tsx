import React, { useState } from 'react';
import { Project, ProjectStage } from '../types';
import { DEFAULT_PROJECT_STAGES } from '../context/AppContext';
import { FileUploadInput } from './FileUploadInput';
import {
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Camera,
  Save,
  Layers,
  Sparkles,
} from 'lucide-react';

interface ProjectStagesTrackerProps {
  project: Project;
  onUpdateStage?: (
    stageId: string,
    completionPercentage: number,
    notes?: string,
    inspectionPhotos?: string[]
  ) => Promise<void> | void;
  canEdit?: boolean;
}

export const ProjectStagesTracker: React.FC<ProjectStagesTrackerProps> = ({
  project,
  onUpdateStage,
  canEdit = true,
}) => {
  const stages =
    project.stages && project.stages.length > 0 ? project.stages : DEFAULT_PROJECT_STAGES;

  const [expandedStageId, setExpandedStageId] = useState<string | null>(stages[0]?.id || null);
  const [editingStage, setEditingStage] = useState<{
    stageId: string;
    percentage: number;
    notes: string;
    photos: string[];
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const toggleExpand = (stageId: string) => {
    if (expandedStageId === stageId) {
      setExpandedStageId(null);
    } else {
      setExpandedStageId(stageId);
      const current = stages.find((s) => s.id === stageId);
      if (current) {
        setEditingStage({
          stageId,
          percentage: current.completionPercentage || 0,
          notes: current.notes || '',
          photos: current.inspectionPhotos || [],
        });
      }
    }
  };

  const handleSaveStage = async (stageId: string) => {
    if (!editingStage || !onUpdateStage) return;
    setIsSaving(true);
    try {
      await onUpdateStage(
        stageId,
        editingStage.percentage,
        editingStage.notes,
        editingStage.photos
      );
      alert('تم تحديث مرحلة الموقع ونسبة الإنجاز بنجاح!');
    } catch (err) {
      console.error('Failed to update stage:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-[#0F0F0F] border border-[#222222] rounded-xl p-5 space-y-4 shadow-xl text-right">
      <div className="flex items-center justify-between border-b border-[#222222] pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#F27D26]" />
          <div>
            <h3 className="font-bold text-white text-sm sm:text-base">
              مراحل تنفيذ وتشطيب المشروع ({project.name})
            </h3>
            <p className="text-[11px] text-[#888888]">
              متابعة الإنجاز الفني لكل مرحلة بالصورة والملاحظات الميدانية
            </p>
          </div>
        </div>
        <div className="font-mono text-left">
          <span className="text-[10px] text-[#888888] block">الإنجاز الكلي للمشروع</span>
          <span className="text-lg font-bold text-emerald-400">
            {project.completionPercentage}%
          </span>
        </div>
      </div>

      {/* Stages List */}
      <div className="space-y-3">
        {stages.map((stg, idx) => {
          const isExpanded = expandedStageId === stg.id;
          const isCompleted = stg.completionPercentage >= 100;

          return (
            <div
              key={stg.id}
              className={`border rounded-xl transition overflow-hidden ${
                isCompleted
                  ? 'bg-[#0A1A12] border-emerald-900/50'
                  : stg.completionPercentage > 0
                  ? 'bg-[#141414] border-[#F27D26]/30'
                  : 'bg-[#0D0D0D] border-[#222222]'
              }`}
            >
              {/* Header Bar */}
              <div
                onClick={() => toggleExpand(stg.id)}
                className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-white/5 transition"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                      isCompleted
                        ? 'bg-emerald-500 text-black'
                        : stg.completionPercentage > 0
                        ? 'bg-[#F27D26] text-black'
                        : 'bg-[#222222] text-[#888888]'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs sm:text-sm">{stg.name}</h4>
                    <span className="text-[10px] text-[#888888]">
                      {isCompleted
                        ? 'مكتمل بالكامل'
                        : stg.completionPercentage > 0
                        ? `قيد التنفيذ (${stg.completionPercentage}%)`
                        : 'لم تبدأ بعد'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Progress Bar preview */}
                  <div className="w-24 sm:w-32 bg-[#222222] h-2 rounded-full overflow-hidden hidden xs:block">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-[#F27D26]'
                      }`}
                      style={{ width: `${stg.completionPercentage}%` }}
                    />
                  </div>

                  <span className="text-xs font-mono font-bold text-white">
                    {stg.completionPercentage}%
                  </span>

                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[#888888]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#888888]" />
                  )}
                </div>
              </div>

              {/* Expanded Edit / Photo View Section */}
              {isExpanded && (
                <div className="p-4 bg-[#080808] border-t border-[#222222] space-y-4 text-xs">
                  {/* Range Slider for Completion Percentage */}
                  {canEdit && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-white">
                          تحديد نسبة إنجاز مرحلة ({stg.name}):
                        </label>
                        <span className="font-bold text-[#F27D26] font-mono text-sm">
                          {editingStage?.stageId === stg.id ? editingStage.percentage : stg.completionPercentage}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={
                          editingStage?.stageId === stg.id
                            ? editingStage.percentage
                            : stg.completionPercentage
                        }
                        onChange={(e) =>
                          setEditingStage((prev) =>
                            prev
                              ? { ...prev, percentage: Number(e.target.value) }
                              : {
                                  stageId: stg.id,
                                  percentage: Number(e.target.value),
                                  notes: stg.notes || '',
                                  photos: stg.inspectionPhotos || [],
                                }
                          )
                        }
                        className="w-full accent-[#F27D26] bg-[#222222] rounded-lg cursor-pointer h-2"
                      />
                    </div>
                  )}

                  {/* Technical Notes textarea */}
                  <div className="space-y-1">
                    <label className="font-bold text-[#AAAAAA]">ملاحظات المهندس الفنية عن الاستلام:</label>
                    {canEdit ? (
                      <textarea
                        rows={2}
                        value={
                          editingStage?.stageId === stg.id ? editingStage.notes : stg.notes || ''
                        }
                        onChange={(e) =>
                          setEditingStage((prev) =>
                            prev
                              ? { ...prev, notes: e.target.value }
                              : {
                                  stageId: stg.id,
                                  percentage: stg.completionPercentage,
                                  notes: e.target.value,
                                  photos: stg.inspectionPhotos || [],
                                }
                          )
                        }
                        placeholder="أدخل أي ملاحظات فنية (مثل: تم استلام الاختبارات، تعديلات السباكة، معالجة المحارة)..."
                        className="w-full p-2.5 bg-[#141414] border border-[#262626] rounded-lg text-white text-xs focus:outline-none focus:border-[#F27D26]"
                      />
                    ) : (
                      <p className="p-2.5 bg-[#111111] border border-[#222222] rounded-lg text-[#CCCCCC]">
                        {stg.notes || 'لا توجد ملاحظات مدونة لهذه المرحلة.'}
                      </p>
                    )}
                  </div>

                  {/* Direct Camera / Image Upload for Stage Inspections */}
                  <div className="space-y-2">
                    <FileUploadInput
                      label="صور المعاينة والاستلام الميداني للمرحلة"
                      multiple={true}
                      value={
                        editingStage?.stageId === stg.id
                          ? editingStage.photos
                          : stg.inspectionPhotos || []
                      }
                      onChange={(newPhotos) =>
                        setEditingStage((prev) =>
                          prev
                            ? { ...prev, photos: newPhotos }
                            : {
                                stageId: stg.id,
                                percentage: stg.completionPercentage,
                                notes: stg.notes || '',
                                photos: newPhotos,
                              }
                        )
                      }
                      placeholder="التقط صورة بوضعية الموقع أو اختر صورة من الجهاز"
                    />
                  </div>

                  {/* Action Save Button */}
                  {canEdit && (
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleSaveStage(stg.id)}
                        className="px-4 py-2 bg-[#F27D26] hover:bg-[#e06c17] text-black font-bold rounded-lg text-xs flex items-center gap-1.5 transition shadow"
                      >
                        <Save className="w-4 h-4" />
                        {isSaving ? 'جاري الحفظ...' : 'حفظ وتحديث مرحلة الموقع'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
