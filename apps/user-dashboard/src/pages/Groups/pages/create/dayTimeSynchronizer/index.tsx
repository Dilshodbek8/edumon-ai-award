import {
	Button,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { t } from 'i18next';
import { CopyIcon } from 'lucide-react';
import type { UseFieldArrayUpdate } from 'react-hook-form';
import type { GroupFormSchemaType } from '../../../schema';

interface Props {
	readonly classDays: GroupFormSchemaType['class_days'];
	readonly update: UseFieldArrayUpdate<GroupFormSchemaType, 'class_days'>;
}

export default function DayTimeSynchronizer({ classDays, update }: Props) {
	function handleSync() {
		if (!classDays?.[0]?.end_time || !classDays?.[0]?.start_time) return;

		const firstDayTimes = {
			start_time: classDays[0].start_time,
			end_time: classDays[0].end_time,
		};

		classDays.forEach((_, index) => {
			if (index === 0) return;
			update(index, {
				...classDays[index],
				start_time: firstDayTimes.start_time,
				end_time: firstDayTimes.end_time,
			});
		});
	}

	const isDisabled = !classDays?.[0]?.end_time || !classDays?.[0]?.start_time;

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<div className="flex gap-2 items-center justify-center p-2">
					<Button
						onClick={handleSync}
						disabled={isDisabled}
						type="button"
						size="icon"
						variant="ghost"
					>
						<CopyIcon className="h-6 w-6" />
					</Button>
				</div>
			</TooltipTrigger>
			<TooltipContent side="bottom" align="start">
				<p>{t('Boshqa kunlarga ham tadbiq etish')}</p>
			</TooltipContent>
		</Tooltip>
	);
}
