export function isDataUndefinedOrEmptyArray<T>(
	data: Array<T> | undefined,
): boolean {
	if (data === undefined) return true;
	if (!Array.isArray(data) || data.length === 0) return true;
	return false;
}
