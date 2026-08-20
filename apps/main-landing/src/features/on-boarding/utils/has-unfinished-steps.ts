export function hasUnfinishedSteps(isDirty: boolean, isValid: boolean) {
	return !isDirty || !isValid;
}
