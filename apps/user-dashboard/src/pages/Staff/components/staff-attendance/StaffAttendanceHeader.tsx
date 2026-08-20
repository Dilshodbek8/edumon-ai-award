import {
	Button,
	Calendar,
	cn,
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@esm-front/shared-ui';
import { format as dfFormat } from 'date-fns';
import { CalendarIcon, UserCheck, UserMinus, UserX, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StaffAttendanceHeaderProps {
	selectedDate: Date;
	setSelectedDate: (date: Date) => void;
	presentCount: number;
	absentCount: number;
	lateCount: number;
	totalWorkers: number;
}

export const StaffAttendanceHeader = ({
	selectedDate,
	setSelectedDate,
	presentCount,
	absentCount,
	lateCount,
	totalWorkers,
}: StaffAttendanceHeaderProps) => {
	const { t } = useTranslation();

	const stats = [
		{
			label: t('Jami xodimlar'),
			value: totalWorkers,
			icon: Users,
			color: 'text-blue-600',
			bgColor: 'bg-blue-50',
		},
		{
			label: t("O'z vaqtida"),
			value: presentCount - lateCount,
			icon: UserCheck,
			color: 'text-green-600',
			bgColor: 'bg-green-50',
		},
		{
			label: t('Kech qolgan'),
			value: lateCount,
			icon: UserMinus,
			color: 'text-orange-600',
			bgColor: 'bg-orange-50',
		},
		{
			label: t('Kelmagan'),
			value: absentCount,
			icon: UserX,
			color: 'text-red-600',
			bgColor: 'bg-red-50',
		},
	];

	return (
		<div className="space-y-4 p-4">
			<div className="flex items-center justify-between">
				<h2 className="text-2xl font-bold">{t('Xodimlar davomati')}</h2>
				<Popover>
					<PopoverTrigger asChild>
						<Button
							variant="outline"
							className={cn(
								'w-[240px] justify-start text-left font-normal',
								!selectedDate && 'text-muted-foreground',
							)}
						>
							<CalendarIcon className="mr-2 h-4 w-4" />
							{selectedDate ? (
								dfFormat(selectedDate, 'dd.MM.yyyy')
							) : (
								<span>{t('Sanani tanlang')}</span>
							)}
						</Button>
					</PopoverTrigger>
					<PopoverContent className="w-auto p-0" align="end">
						<Calendar
							mode="single"
							selected={selectedDate}
							onSelect={(date) => date && setSelectedDate(date)}
							initialFocus
						/>
					</PopoverContent>
				</Popover>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
				{stats.map((stat) => (
					<div
						key={stat.label}
						className="flex items-center gap-4 rounded-lg border bg-card p-4"
					>
						<div className={cn('rounded-full p-3', stat.bgColor)}>
							<stat.icon className={cn('h-6 w-6', stat.color)} />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">{stat.label}</p>
							<p className="text-2xl font-bold">{stat.value}</p>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};
