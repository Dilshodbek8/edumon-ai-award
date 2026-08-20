import type { UserDataProps } from '@esm-front/shared/types';
import { create } from 'zustand';

type UserStoreProps = {
	userData: UserDataProps | undefined;
	saveUserData: (userData: UserDataProps | undefined) => void;
};

const useUserStore = create<UserStoreProps>((set) => ({
	userData: undefined,
	saveUserData: (userData: UserDataProps | undefined) => set({ userData }),
}));

export default useUserStore;
