import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface AttendancePillProps {
	readonly status: AttendanceStatusEnum;
}

const STATUS_CLASSES: Record<AttendanceStatusEnum, string> = {
	[AttendanceStatusEnum.PRESENT]:
		'bg-emerald-50 text-emerald-700 border-emerald-200',
	[AttendanceStatusEnum.LATE]: 'bg-amber-50 text-amber-700 border-amber-200',
	[AttendanceStatusEnum.ABSENT]: 'bg-rose-50 text-rose-700 border-rose-200',
};

const DOT_CLASSES: Record<AttendanceStatusEnum, string> = {
	[AttendanceStatusEnum.PRESENT]: 'bg-emerald-500',
	[AttendanceStatusEnum.LATE]: 'bg-amber-500',
	[AttendanceStatusEnum.ABSENT]: 'bg-rose-500',
};

const STATUS_LABEL_KEYS: Record<AttendanceStatusEnum, string> = {
	[AttendanceStatusEnum.PRESENT]: 'Keldi',
	[AttendanceStatusEnum.LATE]: 'Kechikdi',
	[AttendanceStatusEnum.ABSENT]: 'Kelmadi',
};

export const AttendancePill: FC<AttendancePillProps> = ({ status }) => {
	const { t } = useTranslation();
	const label = t(STATUS_LABEL_KEYS[status]);

	return (
		<span
			aria-label={label}
			className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border ${STATUS_CLASSES[status]}`}
		>
			<span
				aria-hidden="true"
				className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[status]}`}
			/>
			{label}
		</span>
	);
};
