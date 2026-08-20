import type { StaffType } from '@esm-front/shared/types';
import { create } from 'zustand';

type Props = {
	readonly membersData: Array<StaffType>;
	readonly setMembersData: (boardData: Array<StaffType>) => void;
	readonly exclude: (id: string) => void;
	readonly attachMember: (member: StaffType) => void;
};

const useMembersStore = create<Props>((set) => ({
	membersData: [],
	setMembersData: (membersData: Array<StaffType>) => set({ membersData }),
	exclude: (id: string) =>
		set((state) => ({
			membersData: state.membersData.filter((member) => member.id !== id),
		})),
	attachMember: (member: StaffType) =>
		set((state) => ({
			membersData: [...state.membersData, member],
		})),
}));

export default useMembersStore;
