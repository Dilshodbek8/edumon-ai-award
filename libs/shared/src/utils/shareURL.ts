export const shareSubmissionURL = (
	shareURL: string | null,
	activeBranchId: string,
): string =>
	`${window.location.origin}/submit/${shareURL}?activeBranchId=${activeBranchId}`;
