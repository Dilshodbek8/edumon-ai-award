import { create } from 'zustand';

interface LeaderboardRefreshType {
	nonce: number;
	// Bump to force the leaderboard SSE stream to reconnect and re-fetch
	// (used after actions that don't emit a leadboard_update, e.g. Excel import).
	refresh: () => void;
}

const useLeaderboardRefresh = create<LeaderboardRefreshType>((set) => ({
	nonce: 0,
	refresh: () => set((state) => ({ nonce: state.nonce + 1 })),
}));

export default useLeaderboardRefresh;
