import {
	handleApiError,
	useOrganizationPolicyControllerFindOneByOrgId,
	useStaffAttendanceControllerClockIn,
	useStaffAttendanceControllerClockOut,
	useStaffAttendanceControllerGetWorkerClockEntries,
	type WorkerAttendanceStatusDto,
	type OrganizationPolicyEntity,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	DataTable,
	type ExtendedColumnDef,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import { format as dfFormat, isSameDay } from 'date-fns';
import { ClipboardList, Clock, LogIn, LogOut, User2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../store/useUserDataStore';
import { ClockEntriesModal } from './ClockEntriesModal';

interface StaffAttendanceTableProps {
	workers: WorkerAttendanceStatusDto[];
	isLoading: boolean;
	selectedDate: string;
	refetch: () => void;
}

export const StaffAttendanceTable = ({
	workers,
	isLoading,
	selectedDate,
	refetch,
}: StaffAttendanceTableProps) => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const queryClient = useQueryClient();
	const [selectedWorker, setSelectedWorker] = useState<{
		workerId: string;
		workerName: string;
	} | null>(null);

	// Fetch organization policy to check attendance settings
	const { data: organizationPolicy } =
		useOrganizationPolicyControllerFindOneByOrgId<OrganizationPolicyEntity>(
			userData?.active_org_id!,
			{
				query: {
					enabled: !!userData?.active_org_id,
					queryKey: ['organization-policy', userData?.active_org_id],
				},
			},
		);

	const clockInMutation = useStaffAttendanceControllerClockIn({
		mutation: {
			onSuccess: () => {
				toast.success(t('Xodim keldi deb belgilandi'));
				queryClient.invalidateQueries({
					queryKey: ['staff-attendance-by-date'],
				});
				refetch();
			},
			onError: (error) => handleApiError(error),
		},
	});

	const clockOutMutation = useStaffAttendanceControllerClockOut({
		mutation: {
			onSuccess: () => {
				toast.success(t('Xodim ketdi deb belgilandi'));
				queryClient.invalidateQueries({
					queryKey: ['staff-attendance-by-date'],
				});
				refetch();
			},
			onError: (error) => handleApiError(error),
		},
	});

	const handleClockIn = (workerId: string, status?: 'PRESENT' | 'LATE') => {
		clockInMutation.mutate({
			data: {
				worker_id: workerId,
				branch_id: userData?.active_branch_id as string,
				date: selectedDate,
				...(status && { status }),
			},
		});
	};

	const handleClockOut = (workerId: string) => {
		clockOutMutation.mutate({
			data: {
				worker_id: workerId,
				date: selectedDate,
			},
		});
	};

	// Fetch clock entries when a worker is selected
	const { data: clockEntriesData, isLoading: isLoadingClockEntries } =
		useStaffAttendanceControllerGetWorkerClockEntries(
			{
				worker_id: selectedWorker?.workerId as string,
				date: selectedDate,
			},
			{
				query: {
					queryKey: ['worker-clock-entries', selectedWorker?.workerId, selectedDate],
					enabled: !!selectedWorker?.workerId,
				},
			},
		);

	const getStatusBadge = (status: string | null) => {
		switch (status) {
			case 'PRESENT':
				return (
					<Badge variant="default" className="bg-green-500">
						{t("O'z vaqtida")}
					</Badge>
				);
			case 'LATE':
				return (
					<Badge variant="default" className="bg-orange-500">
						{t('Kech qoldi')}
					</Badge>
				);
			case 'ABSENT':
				return <Badge variant="destructive">{t('Kelmadi')}</Badge>;
			default:
				return <Badge variant="secondary">{t('Belgilanmagan')}</Badge>;
		}
	};

	const formatTime = (date: Date | string | null) => {
		if (!date) return '-';
		return dfFormat(new Date(date), 'HH:mm');
	};

	const formatHours = (hours: number | null) => {
		if (hours === null || hours === 0) return '-';
		return `${hours.toFixed(2)} ${t('soat')}`;
	};

	const columns: ExtendedColumnDef<WorkerAttendanceStatusDto, string>[] =
		useMemo(
			() => [
				{
					header: t('Xodim'),
					accessorKey: 'worker_name',
					cell: ({ row }) => (
						<div className="flex items-center gap-2">
							<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
								<User2 className="h-4 w-4 text-primary" />
							</div>
							<span className="font-medium">{row.original.worker_name}</span>
						</div>
					),
				},
				{
					header: t('Holat'),
					accessorKey: 'status',
					cell: ({ row }) => getStatusBadge(row.original.status),
				},
				{
					header: t('Kelgan vaqt'),
					accessorKey: 'clock_in',
					cell: ({ row }) => (
						<div className="flex items-center gap-1">
							<Clock className="h-4 w-4 text-muted-foreground" />
							<span>{formatTime(row.original.clock_in)}</span>
						</div>
					),
				},
				{
					header: t('Ketgan vaqt'),
					accessorKey: 'clock_out',
					cell: ({ row }) => (
						<div className="flex items-center gap-1">
							<Clock className="h-4 w-4 text-muted-foreground" />
							<span>{formatTime(row.original.clock_out)}</span>
						</div>
					),
				},
				{
					header: t('Umumiy soatlar'),
					accessorKey: 'total_hours',
					cell: ({ row }) => formatHours(row.original.total_hours),
				},
				{
					header: t('Sof soatlar'),
					accessorKey: 'net_hours',
					cell: ({ row }) => formatHours(row.original.net_hours),
				},
				{
					header: t('Kirish/chiqish'),
					id: 'clock_entries',
					cell: ({ row }) => {
						const hasAttendance = row.original.status !== null;

						if (!hasAttendance) {
							return <span className="text-sm text-muted-foreground">-</span>;
						}

						return (
							<Button
								size="sm"
								variant="ghost"
								onClick={() =>
									setSelectedWorker({
										workerId: row.original.worker_id,
										workerName: row.original.worker_name,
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
						const isToday = isSameDay(new Date(selectedDate), new Date());
						const isCurrentlyWorking = row.original.is_currently_working;
						const hasAttendance = row.original.status !== null;
						const isAttendanceByWorkingHours =
							organizationPolicy?.is_attendance_by_working_hours ?? true;

						if (!isToday) {
							return <span className="text-sm text-muted-foreground">-</span>;
						}

						// Show status buttons only for first clock-in (when hasAttendance is false)
						const isFirstClockIn = !hasAttendance;
						const canClockIn = !hasAttendance || !isCurrentlyWorking;

						return (
							<div className="flex flex-col gap-1">
								{canClockIn ? (
									isFirstClockIn && !isAttendanceByWorkingHours ? (
										// Two buttons - manual selection (only for first clock-in)
										<div className="flex gap-0.5 min-w-0">
											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														size="sm"
														onClick={() => handleClockIn(row.original.worker_id, 'PRESENT')}
														disabled={clockInMutation.isPending}
														className="gap-0.5 bg-green-600 hover:bg-green-700 text-[10px] px-1 py-0.5 h-6 flex-1 min-w-0"
													>
														<LogIn className="h-2.5 w-2.5 flex-shrink-0" />
														<span className="truncate">{t("O'z vaqtida")}</span>
													</Button>
												</TooltipTrigger>
												<TooltipContent>
													<p>{t("O'z vaqtida")}</p>
												</TooltipContent>
											</Tooltip>
											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														size="sm"
														onClick={() => handleClockIn(row.original.worker_id, 'LATE')}
														disabled={clockInMutation.isPending}
														className="gap-0.5 bg-orange-500 hover:bg-orange-600 text-[10px] px-1 py-0.5 h-6 flex-1 min-w-0"
													>
														<LogIn className="h-2.5 w-2.5 flex-shrink-0" />
														<span className="truncate">{t('Kech qoldi')}</span>
													</Button>
												</TooltipTrigger>
												<TooltipContent>
													<p>{t('Kech qoldi')}</p>
												</TooltipContent>
											</Tooltip>
										</div>
									) : (
										// Single button - for auto-detect OR returning from break
										<Button
											size="sm"
											onClick={() => handleClockIn(row.original.worker_id)}
											disabled={clockInMutation.isPending}
											className="gap-1"
										>
											<LogIn className="h-4 w-4" />
											{t('Keldi')}
										</Button>
									)
								) : null}
								{isCurrentlyWorking ? (
									<Button
										size="sm"
										variant="outline"
										onClick={() => handleClockOut(row.original.worker_id)}
										disabled={clockOutMutation.isPending}
										className="gap-1"
									>
										<LogOut className="h-4 w-4" />
										{t('Ketdi')}
									</Button>
								) : null}
							</div>
						);
					},
				},
			],
			[
				t,
				selectedDate,
				clockInMutation.isPending,
				clockOutMutation.isPending,
				organizationPolicy?.is_attendance_by_working_hours,
			],
		);

	return (
		<>
			<div className="p-4">
				<DataTable
					columns={columns}
					data={workers}
					isLoading={isLoading}
					empty={{
						title: t("Xodimlar ro'yhati mavjud emas"),
						subtitle: t('Ushbu filialda hech qanday xodim topilmadi'),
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

			<ClockEntriesModal
				isOpen={!!selectedWorker}
				onClose={() => setSelectedWorker(null)}
				workerName={selectedWorker?.workerName || ''}
				date={selectedDate}
				clockEntries={clockEntriesData?.clock_entries || []}
			/>
		</>
	);
};
