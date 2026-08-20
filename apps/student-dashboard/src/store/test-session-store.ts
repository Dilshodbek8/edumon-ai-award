import { create } from 'zustand';

interface TestSessionState {
	isTestActive: boolean;
	startTest: () => void;
	endTest: () => void;
}

export const useTestSessionStore = create<TestSessionState>((set) => ({
	isTestActive: false,
	startTest: () => set({ isTestActive: true }),
	endTest: () => set({ isTestActive: false }),
}));
