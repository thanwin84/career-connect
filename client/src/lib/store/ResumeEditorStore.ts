import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  Resume,
  ResumeContent,
  ResumeTemplateId,
  ResumeThemeConfig,
  RESUME_TEMPLATE_LIST,
} from '@/lib/types';

export type SaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';

type ResumeEditorState = {
  draft: Resume | null;
  activeSection: string;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;

  initDraft: (resume: Resume) => void;
  clearDraft: () => void;
  setActiveSection: (section: string) => void;
  setSaveStatus: (status: SaveStatus) => void;
  markSaved: (updatedAt?: string) => void;

  setTitle: (title: string) => void;
  setTemplateId: (templateId: ResumeTemplateId) => void;
  updateThemeConfig: (patch: Partial<ResumeThemeConfig>) => void;
  setPhotoUrl: (photoUrl: string | null) => void;
  setSectionOrder: (sectionOrder: string[]) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  updateContent: (updater: (content: ResumeContent) => void) => void;
  addCustomSection: (id: string, title?: string) => void;
  removeCustomSection: (sectionId: string) => void;
};

export const useResumeEditorStore = create<ResumeEditorState>()(
  immer((set) => ({
    draft: null,
    activeSection: 'personal',
    saveStatus: 'idle',
    lastSavedAt: null,

    initDraft: (resume) =>
      set((state) => {
        state.draft = structuredClone(resume);
        state.saveStatus = 'saved';
        state.lastSavedAt = resume.updatedAt;
      }),

    clearDraft: () =>
      set((state) => {
        state.draft = null;
        state.activeSection = 'personal';
        state.saveStatus = 'idle';
        state.lastSavedAt = null;
      }),

    setActiveSection: (section) =>
      set((state) => {
        state.activeSection = section;
      }),

    setSaveStatus: (status) =>
      set((state) => {
        state.saveStatus = status;
      }),

    markSaved: (updatedAt) =>
      set((state) => {
        state.saveStatus = 'saved';
        state.lastSavedAt = updatedAt ?? new Date().toISOString();
        if (state.draft && updatedAt) {
          state.draft.updatedAt = updatedAt;
        }
      }),

    setTitle: (title) =>
      set((state) => {
        if (!state.draft) return;
        state.draft.title = title;
        state.saveStatus = 'unsaved';
      }),

    setTemplateId: (templateId) =>
      set((state) => {
        if (!state.draft) return;
        state.draft.templateId = templateId;
        const meta = RESUME_TEMPLATE_LIST.find((t) => t.id === templateId);
        if (meta) {
          if (
            !meta.supportedPhotoPositions.includes(
              state.draft.themeConfig.photoPosition
            )
          ) {
            state.draft.themeConfig.photoPosition = meta.defaultPhotoPosition;
          }
          // Keep user's content intact; adapt subtle defaults only when switching into/out of ATS
          if (templateId === 'traditional_bd') {
            state.draft.themeConfig.photoShape =
              state.draft.themeConfig.photoShape === 'circle'
                ? 'rectangle'
                : state.draft.themeConfig.photoShape;
          }
        }
        state.saveStatus = 'unsaved';
      }),

    updateThemeConfig: (patch) =>
      set((state) => {
        if (!state.draft) return;
        state.draft.themeConfig = {
          ...state.draft.themeConfig,
          ...patch,
        };
        state.saveStatus = 'unsaved';
      }),

    setPhotoUrl: (photoUrl) =>
      set((state) => {
        if (!state.draft) return;
        state.draft.photoUrl = photoUrl;
        if (photoUrl) {
          state.draft.themeConfig.showPhoto = true;
        }
      }),

    setSectionOrder: (sectionOrder) =>
      set((state) => {
        if (!state.draft) return;
        state.draft.sectionOrder = sectionOrder;
        state.saveStatus = 'unsaved';
      }),

    toggleSectionVisibility: (sectionId) =>
      set((state) => {
        if (!state.draft) return;
        const idx = state.draft.hiddenSections.indexOf(sectionId);
        if (idx >= 0) {
          state.draft.hiddenSections.splice(idx, 1);
        } else {
          state.draft.hiddenSections.push(sectionId);
        }
        state.saveStatus = 'unsaved';
      }),

    updateContent: (updater) =>
      set((state) => {
        if (!state.draft) return;
        updater(state.draft.content);
        state.saveStatus = 'unsaved';
      }),

    addCustomSection: (id, title = 'Custom Section') =>
      set((state) => {
        if (!state.draft) return;
        state.draft.content.customSections.push({
          id,
          title,
          items: [],
        });
        state.draft.sectionOrder.push(id);
        state.activeSection = id;
        state.saveStatus = 'unsaved';
      }),

    removeCustomSection: (sectionId) =>
      set((state) => {
        if (!state.draft) return;
        state.draft.content.customSections =
          state.draft.content.customSections.filter((s) => s.id !== sectionId);
        state.draft.sectionOrder = state.draft.sectionOrder.filter(
          (id) => id !== sectionId
        );
        state.draft.hiddenSections = state.draft.hiddenSections.filter(
          (id) => id !== sectionId
        );
        if (state.activeSection === sectionId) {
          state.activeSection = 'personal';
        }
        state.saveStatus = 'unsaved';
      }),
  }))
);
