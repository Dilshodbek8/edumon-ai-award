/**
 * Mirrors ARCHIVE_RETENTION_DAYS in the backend retention scheduler
 * (esm-back apps/user-microservice/.../student-retention.scheduler.service.ts).
 * The backend is the source of truth — if it changes, change this too.
 */
export const ARCHIVE_RETENTION_DAYS = 60;

/**
 * Whole days left before the nightly sweep permanently deletes this archived
 * student. Clamped at 0, so an overdue row reads "0 kun" rather than a
 * negative — it is simply awaiting the next sweep.
 */
export function daysRemaining(
	archivedAt: string | Date,
	retentionDays = ARCHIVE_RETENTION_DAYS,
): number {
	const archived = new Date(archivedAt).getTime();
	if (Number.isNaN(archived)) return retentionDays;

	const elapsedDays = (Date.now() - archived) / 86_400_000;
	return Math.max(0, Math.ceil(retentionDays - elapsedDays));
}
