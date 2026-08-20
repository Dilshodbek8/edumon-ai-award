import { Button } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GroupStudent } from '@esm-front/shared/types';
import { Plus, UsersIcon } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import SendSmsToGroup from '../../../send-sms-to-group';
type Props = {
	setActions: SetPageActions;
	total: number;
	groupStudents: Array<GroupStudent>;
};
export function GroupOfStudentsHeader(props: Props) {
	const { setActions, total, groupStudents } = props;
	const { t } = useTranslation();
	const { reset } = useFormContext();

	function handleAddStudent() {
		setActions({ isOpen: true, type: 'create' });
		reset({
			student_id: undefined,
			started_date: undefined,
			status_in_group: undefined,
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<UsersIcon className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<h1 className="text-lg font-semibold tracking-tight md:text-xl">
						{t("Talabalar ro'yhati")}
					</h1>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{total > 0 ? `${total} ${t('talaba')}` : t('Mavjud emas')}
					</p>
				</div>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<SendSmsToGroup groupStudents={groupStudents} />
				<Button
					aria-label={t("Talaba qo'shish")}
					onClick={handleAddStudent}
					className="gap-2 rounded-xl"
				>
					<Plus className="h-4 w-4" />
					{t("Talaba qo'shish")}
				</Button>
			</div>
		</header>
	);
}
