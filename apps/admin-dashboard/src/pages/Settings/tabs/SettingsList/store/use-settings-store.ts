import type { TAdminTrationSettings } from '@esm-front/shared/types';
import { create } from 'zustand';

type Store = {
	settings: TAdminTrationSettings | null;
	saveSettingsToStore: (settings: TAdminTrationSettings | null) => void;
};

export const useSettingsStore = create<Store>((set) => ({
	settings: null,
	saveSettingsToStore: (settings) => set({ settings }),
}));
