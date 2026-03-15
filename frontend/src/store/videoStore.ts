import { create } from 'zustand';

interface Video {
  id: number;
  section_id: number;
  title: string;
  description: string;
  youtube_url: string;
  order_index: number;
  duration_seconds: number;
  is_completed: boolean;
  unlocked: boolean;
  last_position_seconds: number;
}

interface Section {
  id: number;
  subject_id: number;
  title: string;
  order_index: number;
  videos: Video[];
}

interface SubjectTree {
  id: number;
  title: string;
  slug: string;
  description: string;
}

interface VideoState {
  subject: SubjectTree | null;
  sections: Section[];
  currentVideo: Video | null;
  setTree: (subject: SubjectTree, sections: Section[]) => void;
  setCurrentVideo: (video: Video) => void;
  markCompleted: (videoId: number, lastPosition: number) => void;
  autoNext: () => Video | null;
}

export const useVideoStore = create<VideoState>((set, get) => ({
  subject: null,
  sections: [],
  currentVideo: null,
  setTree: (subject, sections) => set({ subject, sections }),
  setCurrentVideo: (video) => set({ currentVideo: video }),
  markCompleted: (videoId, lastPosition) => {
    set((state) => {
      let nextUnlocked = false;
      const newSections = state.sections.map(sec => ({
        ...sec,
        videos: sec.videos.map(v => {
          if (v.id === videoId) {
            nextUnlocked = true;
            return { ...v, is_completed: true, last_position_seconds: lastPosition };
          }
          if (nextUnlocked && !v.unlocked) {
            nextUnlocked = false;
            return { ...v, unlocked: true };
          }
          return v;
        })
      }));
      return { sections: newSections };
    });
  },
  autoNext: () => {
    const { sections, currentVideo } = get();
    if (!currentVideo) return null;
    let foundCurrent = false;
    for (const sec of sections) {
      for (const v of sec.videos) {
        if (foundCurrent) {
          if (v.unlocked) {
            set({ currentVideo: v });
            return v;
          }
          return null;
        }
        if (v.id === currentVideo.id) {
          foundCurrent = true;
        }
      }
    }
    return null;
  }
}));
