import type { BoardType, List } from '@esm-front/shared/types';
import { create } from 'zustand';

type BoardStoreProps = {
	boardData: BoardType | undefined;
	setBoardData: (boardData: BoardType | undefined) => void;
	setLists: (lists: List[]) => void;
};

const useBoardStore = create<BoardStoreProps>((set) => ({
	boardData: undefined,
	setBoardData: (boardData: BoardType | undefined) => set({ boardData }),
	setLists: (lists: List[]) =>
		set((state) => {
			if (!state.boardData) return state;
			return { boardData: { ...state.boardData, lists } };
		}),
}));

export default useBoardStore;
