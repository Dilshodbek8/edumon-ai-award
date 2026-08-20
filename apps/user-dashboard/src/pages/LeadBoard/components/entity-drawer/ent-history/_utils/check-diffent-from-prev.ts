import type { EntHistoryType } from '@esm-front/shared/types';

const checkIfDifferentFromPrevious = (
	currentRow: EntHistoryType,
	prevRow: EntHistoryType,
	accessorKey: keyof EntHistoryType,
): boolean => {
	if (!prevRow) return false;

	const currentValue = currentRow[accessorKey];
	const prevValue = prevRow[accessorKey];

	// Handle null or undefined values
	if (currentValue == null || prevValue == null) {
		return currentValue !== prevValue;
	}

	// Handle objects (including arrays)
	if (typeof currentValue === 'object' && typeof prevValue === 'object') {
		return JSON.stringify(currentValue) !== JSON.stringify(prevValue);
	}

	// Handle primitive types
	return currentValue !== prevValue;
};

export default checkIfDifferentFromPrevious;
