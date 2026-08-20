export interface GeneralAiCanSearchParams {
	topic: string;
	selectedTypesCount: number;
	/** True when an existing test is the target (testId present) — relaxes name/folder. */
	hasTargetTest: boolean;
	testName?: string;
	testFolderId?: string;
	isPending: boolean;
}

/**
 * Whether the "Savollarni yaratish" (generate) button is enabled.
 * New-test mode requires name + folder; append/edit mode (an existing test
 * target) only needs a topic and at least one question type.
 */
export function computeGeneralAiCanSearch(
	params: GeneralAiCanSearchParams,
): boolean {
	const {
		topic,
		selectedTypesCount,
		hasTargetTest,
		testName,
		testFolderId,
		isPending,
	} = params;

	if (isPending) return false;
	if (topic.trim().length === 0) return false;
	if (selectedTypesCount === 0) return false;
	if (hasTargetTest) return true;
	return !!testName?.trim() && !!testFolderId;
}
