import type { ClockEntryDto } from '@esm-front/shared';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { differenceInMinutes, format as dfFormat } from 'date-fns';
import { Clock } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface ClockEntriesModalProps {
	isOpen: boolean;
	onClose: () => void;
	workerName: string;
	date: string;
	clockEntries: ClockEntryDto[];
}

export const ClockEntriesModal = ({
	isOpen,
	onClose,
	workerName,
	date,
	clockEntries,
}: ClockEntriesModalProps) => {
	const { t } = useTranslation();

	const formatTime = (date: Date | string | null) => {
		if (!date) return '-';
		return dfFormat(new Date(date), 'HH:mm');
	};

	const calculateDuration = (
		clockIn: Date | string,
		clockOut: Date | string | null,
	) => {
		if (!clockOut) {
			return t('Hozirda ishlamoqda');
		}
		const duration = differenceInMinutes(new Date(clockOut), new Date(clockIn));
		const hours = Math.floor(duration / 60);
		const minutes = duration % 60;
		return `${hours}${t('s')} ${minutes}${t('d')}`;
	};

	const columns: ExtendedColumnDef<ClockEntryDto, string>[] = useMemo(
		() => [
			{
				header: '#',
				id: 'index',
				cell: ({ row }) => (
					<span className="font-medium">
						{clockEntries.findIndex((e) => e.id === row.original.id) + 1}
					</span>
				),
			},
			{
				header: t('Kelgan vaqt'),
				accessorKey: 'clock_in',
				cell: ({ row }) => (
					<div className="flex items-center gap-1">
						<Clock className="h-4 w-4 text-green-600" />
						<span className="font-medium text-green-600">
							{formatTime(row.original.clock_in)}
						</span>
					</div>
				),
			},
			{
				header: t('Ketgan vaqt'),
				accessorKey: 'clock_out',
				cell: ({ row }) => (
					<div className="flex items-center gap-1">
						<Clock className="h-4 w-4 text-red-600" />
						<span className="font-medium text-red-600">
							{formatTime(row.original.clock_out)}
						</span>
					</div>
				),
			},
			{
				header: t('Davomiyligi'),
				id: 'duration',
				cell: ({ row }) => (
					<span className="text-muted-foreground">
						{calculateDuration(row.original.clock_in, row.original.clock_out)}
					</span>
				),
			},
		],
		[t, clockEntries],
	);

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-3xl">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Clock className="h-5 w-5" />
						{t('Kirish/chiqish vaqtlari')}
					</DialogTitle>
					<div className="text-sm text-muted-foreground">
						{workerName} - {dfFormat(new Date(date), 'dd.MM.yyyy')}
					</div>
				</DialogHeader>
				<div className="mt-4">
					<DataTable
						columns={columns}
						data={clockEntries}
						isLoading={false}
						empty={{
							title: t('Kirish/chiqish vaqtlari topilmadi'),
							subtitle: t('Ushbu sana uchun kirish/chiqish vaqtlari mavjud emas'),
							icon: (
								<div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
									<Clock className="h-6 w-6 text-muted-foreground" />
								</div>
							),
						}}
					/>
				</div>
			</DialogContent>
		</Dialog>
	);
};
