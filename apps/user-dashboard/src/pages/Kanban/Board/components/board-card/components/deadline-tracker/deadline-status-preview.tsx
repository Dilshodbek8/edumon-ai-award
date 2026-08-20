import { useLocale } from '@esm-front/shared/hooks';
import { format } from 'date-fns';
import { ClockIcon } from 'lucide-react';

export default function DeadlineStatusPreview({
	deadline,
}: {
	deadline: string;
}) {
	const { currentLocale } = useLocale();
	if (!deadline) return null;

	const today = new Date();
	today.setHours(0, 0, 0, 0);

	const tomorrow = new Date(today);
	tomorrow.setDate(today.getDate() + 1);

	const deadlineDate = new Date(deadline);
	deadlineDate.setHours(0, 0, 0, 0);

	const isPastDue = deadlineDate < today;
	const isToday = deadlineDate.getTime() === today.getTime();
	const isTomorrow = deadlineDate.getTime() === tomorrow.getTime();

	let statusStyles = {
		bgColor: 'bg-gray-400',
		textColor: 'text-black',
		showPing: false,
	};

	if (isPastDue || isToday) {
		statusStyles = {
			bgColor: 'bg-[#5D1F1A]',
			textColor: 'text-[#FD9891]',
			showPing: isToday,
		};
	} else if (isTomorrow) {
		statusStyles = {
			bgColor: 'bg-[#F5CD47]',
			textColor: 'text-black',
			showPing: false,
		};
	}

	const day = format(deadline, 'dd', { locale: currentLocale });
	const month = format(deadline, 'LLL', { locale: currentLocale });

	return (
		<div className="relative flex items-center justify-center w-fit">
			<div
				className={`${statusStyles.bgColor} ${statusStyles.textColor} p-0.5 relative z-10 rounded text-xs flex gap-1 items-center justify-center`}
			>
				<ClockIcon className="w-3 h-3" />
				{`${month} ${day}`}
			</div>

			{statusStyles.showPing && (
				<span className="absolute inset-x-3 inset-y-px rounded border-2 border-[#FD9891] opacity-50" />
			)}
		</div>
	);
}
