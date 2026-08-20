export function checkDeadlineOverYet(
	deadline: string,
	headDeadline?: boolean,
): boolean {
	const currentDate = new Date();
	if (headDeadline) {
		const deadlineDate = new Date(deadline);
		return deadlineDate < currentDate;
	}
	return false;
}
