import { create } from "zustand";

interface Branch {
  id: string;
  name: string;
  code: string;
}

interface FiscalYear {
  id: string;
  label: string;
  bsYear: number;
  isLocked: boolean;
  isActive: boolean;
}

interface OrganizationState {
  currentBranch: Branch | null;
  branches: Branch[];
  currentFiscalYear: FiscalYear | null;
  fiscalYears: FiscalYear[];
  sidebarOpen: boolean;
  setCurrentBranch: (branch: Branch | null) => void;
  setBranches: (branches: Branch[]) => void;
  setCurrentFiscalYear: (fy: FiscalYear | null) => void;
  setFiscalYears: (fys: FiscalYear[]) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useOrganizationStore = create<OrganizationState>((set) => ({
  currentBranch: null,
  branches: [],
  currentFiscalYear: null,
  fiscalYears: [],
  sidebarOpen: true,
  setCurrentBranch: (currentBranch) => set({ currentBranch }),
  setBranches: (branches) => set({ branches }),
  setCurrentFiscalYear: (currentFiscalYear) => set({ currentFiscalYear }),
  setFiscalYears: (fiscalYears) => set({ fiscalYears }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
