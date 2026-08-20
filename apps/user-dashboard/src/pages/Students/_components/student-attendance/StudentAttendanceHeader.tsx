import {
	Button,
	Calendar,
	cn,
	Input,
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@esm-front/shared-ui';
import { format as dfFormat } from 'date-fns';
import { CalendarIcon, DoorOpen, LogOut, UserX, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StudentAttendanceHeaderProps {
	selectedDate: Date;
	setSelectedDate: (date: Date) => void;
	search: string;
	onSearchChange: (v: string) => void;
	insideCount: number;
	leftCount: number;
	absentCount: number;
	totalStudents: number;
}

export const StudentAttendanceHeader = ({
	selectedDate,
	setSelectedDate,
	search,
	onSearchChange,
	insideCount,
	leftCount,
	absentCount,
	totalStudents,
}: StudentAttendanceHeaderProps) => {
	const { t } = useTranslation();

	const stats = [
		{
			label: t('Jami talabalar'),
			value: totalStudents,
			icon: Users,
			color: 'text-blue-600',
			bgColor: 'bg-blue-50',
		},
		{
			label: t('Ichkarida'),
			value: insideCount,
			icon: DoorOpen,
			color: 'text-green-600',
			bgColor: 'bg-green-50',
		},
		{
			label: t('Chiqib ketgan'),
			value: leftCount,
			icon: LogOut,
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
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2 className="text-2xl font-bold">{t('Talabalar davomati')}</h2>
				<div className="flex items-center gap-2">
					<Input
						className="max-w-xs"
						placeholder={t('Talaba qidirish...')}
						value={search}
						onChange={(e) => onSearchChange(e.target.value)}
					/>
					<Popover>
						<PopoverTrigger asChild>
							<Button
								variant="outline"
								className={cn(
									'w-[200px] justify-start text-left font-normal',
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
