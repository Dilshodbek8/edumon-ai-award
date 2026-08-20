import { createContext, useCallback, useState, type ReactNode } from 'react';
import { ConfirmModal } from '../components/confirm-modal';
import type { ConfirmParams } from '../types/confirm-params';

type ConfirmContextType = {
	confirm: (params: ConfirmParams) => Promise<boolean>;
};

export const ConfirmContext = createContext<ConfirmContextType | undefined>(
	undefined,
);

export function ConfirmProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<{
		isOpen: boolean;
		params: ConfirmParams | null;
		resolve: ((value: boolean) => void) | null;
		reject: ((value: boolean) => void) | null;
		cancelActionDisabled?: boolean;
	}>({
		isOpen: false,
		params: null,
		resolve: null,
		reject: null,
		cancelActionDisabled: false,
	});

	const confirm = useCallback((params: ConfirmParams) => {
		return new Promise<boolean>((resolve, reject) => {
			setState({
				isOpen: true,
				params,
				resolve,
				reject,
				cancelActionDisabled: params.cancelActionDisabled,
			});
		});
	}, []);

	const handleConfirm = useCallback(() => {
		if (state.resolve) {
			state.resolve(true);
		}
		setState((prev) => ({ ...prev, isOpen: false }));
	}, [state]);

	const handleCancel = useCallback(() => {
		if (state.reject) {
			state.reject(false);
		}
		setState((prev) => ({ ...prev, isOpen: false }));
	}, [state]);

	return (
		<ConfirmContext.Provider value={{ confirm }}>
			{children}
			<ConfirmModal
				params={state.params as ConfirmParams}
				onConfirm={handleConfirm}
				onCancel={handleCancel}
				isOpen={state.isOpen}
			/>
		</ConfirmContext.Provider>
	);
}
