import type { UseFormReset } from 'react-hook-form';
import { create } from 'zustand';

interface TouchedFieldsProps {
	isTouched: boolean;
	setIsTouched: (isTouched: boolean) => void;
	hookFormReset: UseFormReset<any> | undefined;
	setHookFormReset: (hookFormReset: UseFormReset<any>) => void;
}

export const useCheckTouchedFields = create<TouchedFieldsProps>((set) => ({
	isTouched: false,
	setIsTouched: (isTouched) => {
		set((_state) => ({ isTouched: isTouched }));
	},
	hookFormReset: undefined,
	setHookFormReset: (hookFormReset) => {
		set((_state) => ({ hookFormReset: hookFormReset }));
	},
}));
