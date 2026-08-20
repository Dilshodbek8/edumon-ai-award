import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type { StudentActivenessType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import studentGroupIconXs from '@user-dashboard/assets/student_of_group-icon_xs.svg';
import { format } from 'date-fns';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { AttendancePill } from './attendance-pill';
import { ScoreBar } from './score-bar';

interface StudentActivenessCardProps {
	readonly activeness: StudentActivenessType;
}

const ACCENT_STRIPE_CLASSES: Record<AttendanceStatusEnum, string> = {
	[AttendanceStatusEnum.PRESENT]: 'border-l-emerald-500',
	[AttendanceStatusEnum.LATE]: 'border-l-amber-500',
	[AttendanceStatusEnum.ABSENT]: 'border-l-rose-500',
};

export const StudentActivenessCard: FC<StudentActivenessCardProps> = ({
	activeness,
}) => {
	const { t } = useTranslation();

	if (!activeness) return null;

	const status = activeness.attendance_type;
	const stripe = status ? ACCENT_STRIPE_CLASSES[status] : 'border-l-muted';

	const themeName = activeness.theme?.name || t("Dars mavzusi ko'rsatilmagan");
	const groupName = activeness.students_attendance_date?.group?.name;
	const createdAt = activeness.created_at;
	const dateLabel = `${formatDateLocal(createdAt)} · ${format(new Date(createdAt), 'HH:mm')}`;

	return (
		<article
			aria-label={themeName}
			className={`rounded-xl border border-border bg-card overflow-hidden border-l-4 ${stripe} grid grid-cols-1 md:grid-cols-[1.2fr_1fr] hover:border-foreground/20 transition-colors`}
		>
			<div className="p-5 md:border-r md:border-border/50">
				<div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
					{dateLabel}
				</div>
				<h3
					title={themeName}
					className="mt-1 text-base font-bold text-foreground leading-tight line-clamp-2"
				>
					{themeName}
				</h3>
				<div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
					{groupName && (
						<span className="flex items-center gap-1.5">
							<picture>
								<source srcSet={studentGroupIconXs} type="image/svg+xml" />
								<img src={studentGroupIconXs} alt="" className="w-3.5 h-3.5" />
							</picture>
							<span className="truncate">{groupName}</span>
						</span>
					)}
					{status && <AttendancePill status={status} />}
				</div>
			</div>
			<div className="p-5 bg-muted/40 grid gap-2.5 content-center">
				<ScoreBar
					label={t('Faollik')}
					value={activeness.score_for_activeness}
					color="emerald"
					animationDelayMs={0}
				/>
				<ScoreBar
					label={t('Uy vazifasi')}
					value={activeness.score_for_homework}
					color="sky"
					animationDelayMs={60}
				/>
				<ScoreBar
					label={t('Amaliyot')}
					value={activeness.score_for_practice}
					color="amber"
					animationDelayMs={120}
				/>
			</div>
		</article>
	);
};
