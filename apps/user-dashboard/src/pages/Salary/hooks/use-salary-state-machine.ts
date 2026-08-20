import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

type PayrollStatus = 'DRAFT' | 'APPROVED' | 'PAID';

const PAYROLL_STATUS_TRANSITIONS: Record<PayrollStatus, PayrollStatus[]> = {
	DRAFT: ['APPROVED'],
	APPROVED: ['PAID'],
	PAID: [],
};

const STATUS_ACTION_LABELS: Record<string, string> = {
	APPROVED: 'Tasdiqlash',
	PAID: "To'langan deb belgilash",
};

type UseSalaryStateMachineProps = {
	currentStatus: PayrollStatus;
	// Return `false` (or `{ deferred: true }`) to suppress the auto-toast — the
	// handler is opening a modal / its own confirmation flow that will own the
	// success message.
	onTransition: (
		newStatus: PayrollStatus,
	) => Promise<void | boolean | { deferred: true }>;
};

export function useSalaryStateMachine({
	currentStatus,
	onTransition,
}: UseSalaryStateMachineProps) {
	const { t } = useTranslation();

	const availableTransitions = useMemo(
		() => PAYROLL_STATUS_TRANSITIONS[currentStatus] ?? [],
		[currentStatus],
	);

	const transitionTo = useCallback(
		async (targetStatus: PayrollStatus) => {
			if (!availableTransitions.includes(targetStatus)) {
				toast.error(
					t("Bu holatga o'tish mumkin emas: {{status}}", { status: targetStatus }),
				);
				return false;
			}

			try {
				const result = await onTransition(targetStatus);
				const deferred =
					result === false ||
					(typeof result === 'object' && result?.deferred === true);
				if (!deferred) {
					toast.success(
						t("Holat muvaffaqiyatli o'zgartirildi: {{status}}", {
							status: t(STATUS_ACTION_LABELS[targetStatus] ?? targetStatus),
						}),
					);
				}
				return true;
			} catch {
				toast.error(t("Holatni o'zgartirishda xatolik yuz berdi"));
				return false;
			}
		},
		[availableTransitions, onTransition, t],
	);

	const actions = useMemo(
		() =>
			availableTransitions.map((status) => ({
				status,
				label: t(STATUS_ACTION_LABELS[status] ?? status),
				isPrimary: true,
			})),
		[availableTransitions, t],
	);

	return { actions, transitionTo };
}
