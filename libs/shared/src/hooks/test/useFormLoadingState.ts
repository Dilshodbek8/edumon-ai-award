import { useEffect, useState } from 'react';

export function useFormLoadingState(
	isLoadingData: boolean,
	isEditMode: boolean,
	hasData: boolean,
) {
	const [isFormReady, setIsFormReady] = useState(false);

	useEffect(() => {
		if (isEditMode && hasData) {
			// Data has loaded, but form is not ready yet
			setIsFormReady(false);

			// Small delay to ensure React has time to render the form
			const timer = setTimeout(() => {
				setIsFormReady(true);
			}, 100);

			return () => clearTimeout(timer);
		} else if (!isEditMode) {
			// For new forms (not edit mode), form is immediately ready
			setIsFormReady(true);
		}
	}, [isEditMode, hasData]);

	// Determine if we should show loading state
	const showLoading = isEditMode && (isLoadingData || !isFormReady);

	return { isFormReady, showLoading };
}
