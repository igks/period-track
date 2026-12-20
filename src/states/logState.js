import { create } from "zustand";
import { api } from "../services/api";

export const useLog = create((set) => ({
  table: [],
  sortedData: [],
  setTable: (table) => set({ table }),
  setSortedData: (data) => set({ sortedData: data }),
  resetLog: () => set({ table: [], sortedData: [] }),
  fetchPeriods: async () => {
    const records = await api.getPeriods();
    set({ sortedData: records });
    return records;
  },
  addPeriod: async (logDate) => {
    const saved = await api.addPeriod(logDate);
    set((state) => ({ sortedData: [saved, ...state.sortedData] }));
    return saved;
  },
}));
