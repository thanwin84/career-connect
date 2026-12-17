'use client';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  FiEye,
  FiEyeOff,
  FiLayout,
  FiMenu,
  FiPlus,
  FiTrash2,
  FiUser,
} from 'react-icons/fi';
import { useResumeEditorStore } from '@/lib/store/ResumeEditorStore';
import {
  generateClientId,
  getSectionDisplayTitle,
} from '@/features/resumes/utils/resumeHelpers';

type SortableItemProps = {
  id: string;
  label: string;
  isActive: boolean;
  isHidden: boolean;
  isCustom: boolean;
  onSelect: () => void;
  onToggleHide: () => void;
  onDeleteCustom?: () => void;
};

function SortableSectionItem({
  id,
  label,
  isActive,
  isHidden,
  isCustom,
  onSelect,
  onToggleHide,
  onDeleteCustom,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition-colors ${
        isActive
          ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
          : 'hover:bg-surface-subtle text-ink'
      } ${isHidden ? 'opacity-50' : ''}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        title="Drag to reorder"
        className={`p-0.5 cursor-grab active:cursor-grabbing shrink-0 ${
          isActive ? 'text-current/60' : 'text-subtle hover:text-ink'
        }`}
      >
        <FiMenu className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex-1 text-left truncate py-0.5"
      >
        {label}
      </button>

      <div
        className={`flex items-center gap-0.5 shrink-0 transition-opacity ${
          isHidden || isActive
            ? 'opacity-80'
            : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={onToggleHide}
          title={isHidden ? 'Show section' : 'Hide section'}
          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
        >
          {isHidden ? (
            <FiEyeOff className="w-3 h-3" />
          ) : (
            <FiEye className="w-3 h-3" />
          )}
        </button>
        {isCustom && onDeleteCustom && (
          <button
            type="button"
            onClick={onDeleteCustom}
            title="Delete custom section"
            className="p-1 rounded hover:text-red-500"
          >
            <FiTrash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function SectionReorderSidebar() {
  const {
    draft,
    activeSection,
    setActiveSection,
    setSectionOrder,
    toggleSectionVisibility,
    addCustomSection,
    removeCustomSection,
  } = useResumeEditorStore();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!draft) return null;

  const customIdSet = new Set(draft.content.customSections.map((s) => s.id));
  const hiddenSet = new Set(draft.hiddenSections);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = draft.sectionOrder.indexOf(String(active.id));
    const newIdx = draft.sectionOrder.indexOf(String(over.id));
    if (oldIdx !== -1 && newIdx !== -1) {
      setSectionOrder(arrayMove(draft.sectionOrder, oldIdx, newIdx));
    }
  };

  const handleAddCustom = () => {
    const id = `custom_${generateClientId().slice(0, 8)}`;
    addCustomSection(id, 'Additional Information');
  };

  return (
    <aside className="w-52 shrink-0 border-r border-border bg-surface flex flex-col h-full overflow-hidden">
      <div className="p-3 space-y-1 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveSection('personal')}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
            activeSection === 'personal'
              ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
              : 'text-ink hover:bg-surface-subtle'
          }`}
        >
          <FiUser className="w-3.5 h-3.5 shrink-0" />
          Personal Info
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('design')}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
            activeSection === 'design'
              ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
              : 'text-ink hover:bg-surface-subtle'
          }`}
        >
          <FiLayout className="w-3.5 h-3.5 shrink-0" />
          Template &amp; Style
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <p className="px-2 mb-2 text-[10px] font-semibold uppercase tracking-wider text-subtle">
          Sections
        </p>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={draft.sectionOrder}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-0.5">
              {draft.sectionOrder.map((sectionId) => (
                <SortableSectionItem
                  key={sectionId}
                  id={sectionId}
                  label={getSectionDisplayTitle(sectionId, draft.content)}
                  isActive={activeSection === sectionId}
                  isHidden={hiddenSet.has(sectionId)}
                  isCustom={customIdSet.has(sectionId)}
                  onSelect={() => setActiveSection(sectionId)}
                  onToggleHide={() => toggleSectionVisibility(sectionId)}
                  onDeleteCustom={
                    customIdSet.has(sectionId)
                      ? () => removeCustomSection(sectionId)
                      : undefined
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <div className="p-3 border-t border-border">
        <button
          type="button"
          onClick={handleAddCustom}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-muted hover:text-ink border border-dashed border-border hover:bg-surface-subtle transition-colors"
        >
          <FiPlus className="w-3.5 h-3.5" />
          Add Section
        </button>
      </div>
    </aside>
  );
}
