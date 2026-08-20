import {
	handleApiError,
	useStudentCheckInControllerCheckIn,
	useStudentCheckInControllerCheckOut,
	type StudentAttendanceRowDto,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import { format as dfFormat, isSameDay } from 'date-fns';
import { ClipboardList, Clock, LogIn, LogOut, User2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { ClockEntriesModal } from './ClockEntriesModal';

interface StudentAttendanceTableProps {
	students: StudentAttendanceRowDto[];
	isLoading: boolean;
	selectedDate: string;
	branch_id: string;
	refetch: () => void;
}

export const StudentAttendanceTable = ({
	students,
	isLoading,
	selectedDate,
	branch_id,
	refetch,
}: StudentAttendanceTableProps) => {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const [selectedStudent, setSelectedStudent] = useState<{
		student_id: string;
		student_name: string;
	} | null>(null);

	const checkInMutation = useStudentCheckInControllerCheckIn({
		mutation: {
			onSuccess: () => {
				toast.success(t('Talaba kirdi deb belgilandi'));
				queryClient.invalidateQueries({
					queryKey: ['student-attendance-roster'],
				});
				refetch();
			},
			onError: (error) => handleApiError(error),
		},
	});

	const checkOutMutation = useStudentCheckInControllerCheckOut({
		mutation: {
			onSuccess: () => {
				toast.success(t('Talaba chiqdi deb belgilandi'));
				queryClient.invalidateQueries({
					queryKey: ['student-attendance-roster'],
				});
				refetch();
			},
			onError: (error) => handleApiError(error),
		},
	});

	const [pendingStudentId, setPendingStudentId] = useState<string | null>(null);

	const handleCheckIn = useCallback(
		(student_id: string) => {
			setPendingStudentId(student_id);
			checkInMutation.mutate(
				{
					data: {
						student_id,
						branch_id,
						method: 'MANUAL',
					},
				},
				{ onSettled: () => setPendingStudentId(null) },
			);
		},
		[checkInMutation, branch_id],
	);

	const handleCheckOut = useCallback(
		(student_id: string) => {
			setPendingStudentId(student_id);
			checkOutMutation.mutate(
				{
					data: {
						student_id,
						branch_id,
						method: 'MANUAL',
					},
				},
				{ onSettled: () => setPendingStudentId(null) },
			);
		},
		[checkOutMutation, branch_id],
	);

	const isToday = isSameDay(new Date(selectedDate), new Date());

	const columns: ExtendedColumnDef<StudentAttendanceRowDto, string>[] =
		useMemo(() => {
			const getStatusBadge = (row: StudentAttendanceRowDto) => {
				if (row.is_currently_inside) {
					return (
						<Badge variant="default" className="bg-green-500">
							{t('Ichkarida')}
						</Badge>
					);
				}
				if (row.attendance_id) {
					return (
						<Badge variant="default" className="bg-orange-500">
							{t('Chiqib ketgan')}
						</Badge>
					);
				}
				return <Badge variant="destructive">{t('Kelmagan')}</Badge>;
			};

			const formatTime = (date: Date | string | null) => {
				if (!date) return '-';
				return dfFormat(new Date(date), 'HH:mm');
			};

			const formatHours = (hours: number | null | undefined) => {
				if (hours == null || hours === 0) return '-';
				return `${hours.toFixed(2)} ${t('soat')}`;
			};

			return [
				{
					header: t('Talaba'),
					accessorKey: 'student_name',
					cell: ({ row }) => (
						<div className="flex items-center gap-2">
							{row.original.photo ? (
								<img
									src={row.original.photo}
									alt={row.original.student_name}
									className="h-8 w-8 rounded-full object-cover"
								/>
							) : (
								<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
									<User2 className="h-4 w-4 text-primary" />
								</div>
							)}
							<span className="font-medium">{row.original.student_name}</span>
						</div>
					),
				},
				{
					header: t('Holat'),
					accessorKey: 'status',
					cell: ({ row }) => getStatusBadge(row.original),
				},
				{
					header: t('Birinchi kirish'),
					accessorKey: 'first_entry_at',
					cell: ({ row }) => (
						<div className="flex items-center gap-1">
							<Clock className="h-4 w-4 text-muted-foreground" />
							<span>{formatTime(row.original.first_entry_at)}</span>
						</div>
					),
				},
				{
					header: t('Oxirgi chiqish'),
					accessorKey: 'last_exit_at',
					cell: ({ row }) => (
						<div className="flex items-center gap-1">
							<Clock className="h-4 w-4 text-muted-foreground" />
							<span>{formatTime(row.original.last_exit_at)}</span>
						</div>
					),
				},
				{
					header: t('Ichkarida boʻlgan vaqt'),
					accessorKey: 'total_hours_inside',
					cell: ({ row }) => formatHours(row.original.total_hours_inside),
				},
				{
					header: t('Kirish/chiqish'),
					id: 'clock_entries',
					cell: ({ row }) => {
						if (!row.original.attendance_id) {
							return <span className="text-sm text-muted-foreground">-</span>;
						}
						return (
							<Button
								size="sm"
								variant="ghost"
								onClick={() =>
									setSelectedStudent({
										student_id: row.original.student_id,
										student_name: row.original.student_name,
									})
								}
								className="gap-1"
							>
								<ClipboardList className="h-4 w-4" />
								{t("Ko'rish")}
							</Button>
						);
					},
				},
				{
					header: t('Amallar'),
					id: 'actions',
					cell: ({ row }) => {
						if (!isToday) {
							return <span className="text-sm text-muted-foreground">-</span>;
						}
						const isCurrentlyInside = row.original.is_currently_inside;

						if (isCurrentlyInside) {
							return (
								<Button
									size="sm"
									variant="outline"
									onClick={() => handleCheckOut(row.original.student_id)}
									disabled={pendingStudentId === row.original.student_id}
									className="gap-1"
								>
									<LogOut className="h-4 w-4" />
									{t('Chiqdi')}
								</Button>
							);
						}
						return (
							<Button
								size="sm"
								onClick={() => handleCheckIn(row.original.student_id)}
								disabled={pendingStudentId === row.original.student_id}
								className="gap-1"
							>
								<LogIn className="h-4 w-4" />
								{t('Kirdi')}
							</Button>
						);
					},
				},
			];
		}, [t, isToday, handleCheckIn, handleCheckOut, pendingStudentId]);

	return (
		<>
			<div className="p-4">
				<DataTable
					columns={columns}
					data={students}
					isLoading={isLoading}
					empty={{
						title: t("Talabalar ro'yhati mavjud emas"),
						subtitle: t('Ushbu filialda hech qanday talaba topilmadi'),
						icon: (
							<Button
								variant="outline"
								size="icon"
								className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
							>
								<User2 className="h-6 w-6" />
							</Button>
						),
					}}
				/>
			</div>

			{selectedStudent && (
				<ClockEntriesModal
					student_id={selectedStudent.student_id}
					date={selectedDate}
					onClose={() => setSelectedStudent(null)}
				/>
			)}
		</>
	);
};
