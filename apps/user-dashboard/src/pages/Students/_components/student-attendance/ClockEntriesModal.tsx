import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@esm-front/shared-ui';
import {
	type StudentAttendanceEntryDto,
	useStudentCheckInControllerGetByDate,
} from '@esm-front/shared';
import { useTranslation } from 'react-i18next';

interface Props {
	student_id: string;
	date: string;
	onClose: () => void;
}

export const ClockEntriesModal = ({ student_id, date, onClose }: Props) => {
	const { t } = useTranslation();
	const { data, isLoading } = useStudentCheckInControllerGetByDate({
		student_id,
		date,
	});

	const entry = data as StudentAttendanceEntryDto | undefined;
	const entries = entry?.clock_entries ?? [];

	return (
		<Dialog open onOpenChange={(o) => !o && onClose()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{t('Kirish/chiqish yozuvlari')} — {date}
					</DialogTitle>
				</DialogHeader>
				{isLoading && <div>{t('Yuklanmoqda...')}</div>}
				{!isLoading && entries.length === 0 && <div>{t('Yozuvlar topilmadi')}</div>}
				{entries.length > 0 && (
					<ul className="space-y-2">
						{entries.map((e) => (
							<li key={e.id} className="rounded border p-2">
								<div className="font-mono text-sm">
									{new Date(e.clock_in_at).toLocaleTimeString()} →{' '}
									{e.clock_out_at ? new Date(e.clock_out_at).toLocaleTimeString() : '—'}
								</div>
								<div className="text-xs text-muted-foreground">
									in: {e.check_in_method}
									{e.check_out_method ? ` / out: ${e.check_out_method}` : ''}
									{e.auto_closed ? ` • ${t('avtomatik yopilgan')}` : ''}
									{e.split_parent_entry_id ? ` • ${t('oldingi kundan davomi')}` : ''}
								</div>
							</li>
						))}
					</ul>
				)}
			</DialogContent>
		</Dialog>
	);
};
