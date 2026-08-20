import type { UpdateUserDto } from '@esm-front/shared';
import type { UserDataProps } from '@esm-front/shared/types';
import { create } from 'zustand';

type UserStoreProps = {
	userData?: UserDataProps;
	saveUserData: (userData?: UserDataProps) => void;
	userUpdate: (update: Partial<UserDataProps>) => void;
	updateUserInfo: (update: UpdateUserDto) => void;
	isTelegramConnectionRequired: boolean;
	setIsTelegramConnectionRequired: (
		isTelegramConnectionRequired: boolean,
	) => void;
};

const useUserStore = create<UserStoreProps>((set, get) => ({
	userData: undefined,

	saveUserData: (userData) => {
		set({ userData });
	},

	userUpdate: (update) => {
		const { userData } = get();
		if (!userData) return;
		set({ userData: { ...userData, ...update } });
	},

	updateUserInfo: (update) => {
		const { userData } = get();
		if (!userData) return;
		set({ userData: { ...userData, ...(update as unknown as UserDataProps) } });
	},

	isTelegramConnectionRequired: false,
	setIsTelegramConnectionRequired: (isTelegramConnectionRequired) => {
		set({ isTelegramConnectionRequired });
	},
}));

export default useUserStore;
