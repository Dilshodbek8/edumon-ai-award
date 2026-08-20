import { useLocale } from '@esm-front/shared/hooks';
import { EllipsesText, Skeleton } from '@esm-front/shared-ui';
import type { TCourse } from '@esm-front/shared/types';
import { capitalize, formatCurrency } from '@esm-front/shared/utils';
import { BookOpen, Calendar, CreditCard, GraduationCap } from 'lucide-react';
import { type FC, type ReactNode, memo } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	course: TCourse | undefined;
}

function InfoItem({
	icon,
	label,
	children,
}: {
	icon: ReactNode;
	label: string;
	children: ReactNode;
}) {
	return (
		<div className="flex items-center gap-3 min-w-0">
			<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
				{icon}
			</div>
			<div className="min-w-0">
				<p className="text-xs text-muted-foreground">{label}</p>
				<div className="text-sm font-medium text-foreground">{children}</div>
			</div>
		</div>
	);
}

export const AdditionalInformation: FC<Props> = memo(({ course }) => {
	const { t } = useTranslation();
	const { currentLocalDateStringLang } = useLocale();

	if (!course) {
		return (
			<div className="mx-4 grid grid-cols-2 gap-4 rounded-lg border bg-card p-4 md:grid-cols-4">
				{Array.from({ length: 4 }).map((_, i) => (
					<div key={i} className="flex items-center gap-3">
						<Skeleton className="h-9 w-9 rounded-lg" />
						<div className="space-y-1.5">
							<Skeleton className="h-3 w-16" />
							<Skeleton className="h-4 w-24" />
						</div>
					</div>
				))}
			</div>
		);
	}

	return (
		<div className="mx-4 grid grid-cols-2 gap-4 rounded-lg border bg-card p-4 md:grid-cols-4">
			<InfoItem icon={<BookOpen size={18} />} label={t('Kurs nomi')}>
				<EllipsesText
					side="bottom"
					className="max-w-full md:max-w-52"
					align="center"
					name={course.name}
				/>
			</InfoItem>

			<InfoItem icon={<GraduationCap size={18} />} label={t('Kurs turi')}>
				{capitalize(course.course_type)}
			</InfoItem>

			<InfoItem icon={<Calendar size={18} />} label={t('Davomiyligi')}>
				{course.course_duration} {t('Oy')}
			</InfoItem>

			<InfoItem icon={<CreditCard size={18} />} label={t('Narxi')}>
				{formatCurrency(course.cost || 0, currentLocalDateStringLang, 'UZS', 0)}
			</InfoItem>
		</div>
	);
});
