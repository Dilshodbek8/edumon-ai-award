import {
	ScrollArea,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { AttendanceDateActionsStatus } from '@esm-front/shared/enum';
import { t } from 'i18next';
import { CalendarMinus } from 'lucide-react';

interface Props {
	readonly fallback?: string;
	readonly description: string;
}

export function getCanceledLectureNotifyFeedback(status: string): string {
	switch (status) {
		case AttendanceDateActionsStatus.CANCELED:
			return t('Dars bekor qilingan');
		case AttendanceDateActionsStatus.MOVED:
			return t("Dars boshqa kunga ko'chirilgan");
		default:
			return '';
	}
}

export default function CancelLectureNotify(props: Props) {
	const { fallback, description } = props;
	return (
		<Tooltip>
			<TooltipTrigger className="cursor-pointer font-normal text-sm" asChild>
				<div className="flex items-center gap-2">
					<CalendarMinus size={16} />
				</div>
			</TooltipTrigger>
			<TooltipContent className="text-sm w-full border shadow-xl max-w-sm border-gray-800">
				<span className="text-sm pb-2 mb-3 font-bold">{fallback}</span>
				<ScrollArea
					className="max-h-52 overflow-y-auto"
					scrollbarClassName="bg-gray-500"
				>
					<p className="text-sm font-normal">{description}</p>
				</ScrollArea>
			</TooltipContent>
		</Tooltip>
	);
}
