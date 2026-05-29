import { create } from "zustand";

interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
}

interface UIState {
  language: "en" | "np";
  theme: "light" | "dark" | "system";
  toasts: Toast[];
  setLanguage: (lang: "en" | "np") => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  language: "np",
  theme: "light",
  toasts: [],
  setLanguage: (language) => set({ language }),
  setTheme: (theme) => set({ theme }),
  addToast: (toast) =>
    set((s) => ({
      toasts: [...s.toasts, { ...toast, id: crypto.randomUUID() }],
    })),
  removeToast: (id) =>
    set((s) => ({
      toasts: s.toasts.filter((t) => t.id !== id),
    })),
}));
