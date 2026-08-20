import { useContext } from 'react';
import { ConfirmContext } from '../context/confirm-provider';

export function useConfirm() {
	const context = useContext(ConfirmContext);

	if (!context) {
		throw new Error('useConfirm must be used within a ConfirmProvider');
	}

	return context.confirm;
}
