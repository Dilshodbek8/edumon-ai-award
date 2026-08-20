import { cn } from '@esm-front/shared-ui';
import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import { Check, Clock, X } from 'lucide-react';
import type { FC } from 'react';

type AttendanceIconProps = {
	attendance_type: AttendanceStatusEnum;
};

const iconConfig = {
	[AttendanceStatusEnum.PRESENT]: {
		Icon: Check,
		classes:
			'border-emerald-300 bg-emerald-50 text-emerald-600 shadow-sm shadow-emerald-100 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 dark:shadow-emerald-900/20',
	},
	[AttendanceStatusEnum.ABSENT]: {
		Icon: X,
		classes:
			'border-rose-300 bg-rose-50 text-rose-600 shadow-sm shadow-rose-100 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-400 dark:shadow-rose-900/20',
	},
	[AttendanceStatusEnum.LATE]: {
		Icon: Clock,
		classes:
			'border-amber-300 bg-amber-50 text-amber-600 shadow-sm shadow-amber-100 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-400 dark:shadow-amber-900/20',
	},
};

export const AttendanceIcon: FC<AttendanceIconProps> = ({
	attendance_type,
}) => {
	const config = iconConfig[attendance_type];
	if (!config) return <Circle />;
	const { Icon, classes } = config;

	return (
		<span className="flex w-full items-center justify-center">
			<span
				className={cn(
					'flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform hover:scale-110',
					classes,
				)}
			>
				<Icon size={13} strokeWidth={2.5} />
			</span>
		</span>
	);
};

export const Circle: FC = () => {
	return (
		<span className="flex w-full items-center justify-center">
			<span className="flex h-7 w-7 rounded-full border-2 border-dashed border-muted-foreground/25" />
		</span>
	);
};
