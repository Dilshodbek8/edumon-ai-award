import type { ResultSingleGroupData } from '@esm-front/shared/types';
import { create } from 'zustand';

interface GroupInfoType {
	groupInfo: ResultSingleGroupData | undefined;
	setGroupInfo: (groupInfo: ResultSingleGroupData | undefined) => void;
}

const useGroupInfo = create<GroupInfoType>((set) => ({
	groupInfo: undefined,
	setGroupInfo: (groupInfo: ResultSingleGroupData | undefined) => {
		set({ groupInfo });
	},
}));

export default useGroupInfo;
