import { useTestControllerCheckDuplicateSectionTitle } from '@esm-front/shared';
import type { CheckDuplicateSectionTitleResponseDto } from '@esm-front/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTestContext } from './test-context';

interface UseDuplicateSectionTitleCheckOptions {
	skillType?: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING';
	excludeTestId?: string;
	debounceMs?: number;
}

interface DuplicateCheckResult {
	isChecking: boolean;
	duplicateData: CheckDuplicateSectionTitleResponseDto | null;
	checkTitle: (title: string) => void;
	clearDuplicate: () => void;
}

/**
 * Hook to check for duplicate section titles with debouncing.
 * Checks if a section with the given title already exists in the user's branch or in public tests.
 */
export function useDuplicateSectionTitleCheck(
	options: UseDuplicateSectionTitleCheckOptions = {},
): DuplicateCheckResult {
	const { skillType, excludeTestId, debounceMs = 500 } = options;
	const { userData } = useTestContext();

	const [isChecking, setIsChecking] = useState(false);
	const [duplicateData, setDuplicateData] =
		useState<CheckDuplicateSectionTitleResponseDto | null>(null);

	const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
	const lastCheckedTitleRef = useRef<string>('');

	const { mutateAsync: checkDuplicate } =
		useTestControllerCheckDuplicateSectionTitle();

	const checkTitle = useCallback(
		(title: string) => {
			// Clear any existing timer
			if (debounceTimerRef.current) {
				clearTimeout(debounceTimerRef.current);
			}

			// Don't check empty titles or titles shorter than 3 characters
			if (!title || title.trim().length < 3) {
				setDuplicateData(null);
				setIsChecking(false);
				return;
			}

			// Don't re-check the same title
			if (title.trim() === lastCheckedTitleRef.current) {
				return;
			}

			setIsChecking(true);

			// Debounce the API call
			debounceTimerRef.current = setTimeout(async () => {
				if (!userData?.active_branch_id) {
					setIsChecking(false);
					return;
				}

				try {
					const response = await checkDuplicate({
						data: {
							title: title.trim(),
							branch_id: userData.active_branch_id,
							skill_type: skillType,
							exclude_test_id: excludeTestId,
						},
					});

					lastCheckedTitleRef.current = title.trim();
					setDuplicateData(response);
				} catch (error) {
					console.error('Failed to check duplicate section title:', error);
					setDuplicateData(null);
				} finally {
					setIsChecking(false);
				}
			}, debounceMs);
		},
		[
			checkDuplicate,
			userData?.active_branch_id,
			skillType,
			excludeTestId,
			debounceMs,
		],
	);

	const clearDuplicate = useCallback(() => {
		setDuplicateData(null);
		lastCheckedTitleRef.current = '';
	}, []);

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			if (debounceTimerRef.current) {
				clearTimeout(debounceTimerRef.current);
			}
		};
	}, []);

	return {
		isChecking,
		duplicateData,
		checkTitle,
		clearDuplicate,
	};
}
