import { create } from 'zustand';
import type { TAutoCoin } from '@esm-front/shared/types';

type AutoCoinStore = {
	autoCoinData: TAutoCoin[] | null;
	setAutoCoinData: (data: TAutoCoin[]) => void;
};

const useAutoCoinStore = create<AutoCoinStore>((set) => ({
	autoCoinData: null,
	setAutoCoinData: (data) => set({ autoCoinData: data }),
}));

export default useAutoCoinStore;
