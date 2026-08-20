export function calculatePaginatedRowIndex({
	rowIndex,
	take,
	page,
	oneBasedPage = false,
}: {
	rowIndex: number;
	take: string;
	page: string;
	oneBasedPage?: boolean;
}) {
	// Convert take and page to numbers if they're strings
	const takeNum = typeof take === 'string' ? Number.parseInt(take, 10) : take;
	let pageNum = typeof page === 'string' ? Number.parseInt(page, 10) : page;

	// Adjust page number if it's 1-based
	if (oneBasedPage) {
		pageNum = pageNum - 1;
	}

	return takeNum * pageNum + rowIndex + 1;
}
