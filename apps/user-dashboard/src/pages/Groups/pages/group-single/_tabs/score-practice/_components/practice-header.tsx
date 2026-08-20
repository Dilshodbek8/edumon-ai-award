import { Button } from '@esm-front/shared-ui';
import { ClipboardCheckIcon, SaveIcon } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useAttendanceDaysStore from '../../../_shared/store/useAttendanceDaysStore';
import type { StudentScorePractice } from '../_schema';

interface Props {
	isPending: boolean;
}

export function PracticeHeader({ isPending }: Props) {
	const { t } = useTranslation();
	const form = useFormContext<StudentScorePractice>();
	const { days } = useAttendanceDaysStore();
	const studentCount = days?.studentsAttendances?.length ?? 0;

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<ClipboardCheckIcon className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<h1 className="text-lg font-semibold tracking-tight md:text-xl">
						{t("Talabalar ro'yhati")}
					</h1>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{studentCount > 0 ? `${studentCount} ${t('talaba')}` : t('Mavjud emas')}
					</p>
				</div>
			</div>

			<Button
				type="submit"
				loading={isPending}
				disabled={form.getValues().score_for_practice.length === 0}
				aria-label={t('Saqlash')}
				className="gap-2 rounded-xl px-5"
			>
				<SaveIcon className="h-4 w-4" />
				{t('Saqlash')}
			</Button>
		</header>
	);
}
