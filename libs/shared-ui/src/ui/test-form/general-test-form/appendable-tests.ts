/** Keep only GENERAL tests — the only type the AI append flow supports. */
export function filterGeneralTests<T extends { test_type?: string }>(
	tests: T[] | undefined,
): T[] {
	return (tests ?? []).filter((test) => test.test_type === 'GENERAL');
}
