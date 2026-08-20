import type { StaffType } from '@esm-front/shared/types';
import { create } from 'zustand';

interface StaffDataType {
	staffs: StaffType[];
	setStaffs: (staffs: StaffType[]) => void;
}

const useStaffsData = create<StaffDataType>((set) => ({
	staffs: [],
	setStaffs: (staffs: StaffType[]) => set({ staffs }),
}));

export default useStaffsData;
