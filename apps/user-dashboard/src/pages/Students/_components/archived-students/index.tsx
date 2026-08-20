import { useStudentUserControllerGetStudents } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse, StudentType } from '@esm-front/shared/types';
import {
	Badge,
	Button,
	type ExtendedColumnDef,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../store/useUserDataStore';
import { StudentTable } from '../students-table';
import { ARCHIVE_RETENTION_DAYS, daysRemaining } from './days-remaining';
import { useStudentArchiveActions } from './use-student-archive-actions';

export const ArchivedStudents = () => {
	const { t } = useTranslation();
	const { page, take } = usePagination();
	const { userData } = useUserStore();
	const { restoreStudent, deleteStudent, isPending } =
		useStudentArchiveActions();

	const { data, isLoading } = useStudentUserControllerGetStudents<
		APIResponse<StudentType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			archived: true,
			page,
			take,
		} as never,
		{
			query: {
				queryKey: ['archived-students', { page, take }],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const columns: ExtendedColumnDef<Partial<StudentType>, string>[] = [
		{
			accessorKey: 'first_name',
			header: t('Ism – Familyasi'),
			cell: ({ row }) =>
				`${row?.original?.first_name ?? ''} ${row?.original?.last_name ?? ''}`.trim(),
			cellId: '1',
			width: 240,
		},
		{
			accessorKey: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => row?.original?.phone_number ?? '—',
			cellId: '2',
			width: 180,
		},
		{
			accessorKey: 'archived_at',
			header: t('Oʻchirilishiga qoldi'),
			cell: ({ row }) => {
				const archivedAt = (
					row?.original as StudentType & {
						archived_at?: string;
					}
				)?.archived_at;
				if (!archivedAt) return '—';

				const remaining = daysRemaining(archivedAt);
				// Red in the last week, when the loss becomes imminent.
				const urgent = remaining <= 7;
				return (
					<Badge variant={urgent ? 'destructive' : 'secondary'}>
						{t('{{count}} kun qoldi', { count: remaining })}
					</Badge>
				);
			},
			cellId: '3',
			width: 180,
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cell: ({ row }) => {
				const student = row?.original;
				const name =
					`${student?.first_name ?? ''} ${student?.last_name ?? ''}`.trim();
				return (
					// The whole DataTable row has an onClick that navigates to the
					// student. Stopping propagation here — rather than on each
					// button — keeps that true for any button added later.
					<div className="flex gap-2" onClick={(event) => event.stopPropagation()}>
						<Button
							variant="outline"
							size="sm"
							disabled={isPending}
							onClick={() => restoreStudent(student?.id as string, name)}
						>
							<RotateCcw className="mr-1 h-3 w-3" />
							{t('Tiklash')}
						</Button>
						<Button
							variant="destructive"
							size="sm"
							disabled={isPending}
							onClick={() => deleteStudent(student?.id as string, name)}
						>
							<Trash2 className="mr-1 h-3 w-3" />
							{t('Butunlay oʻchirish')}
						</Button>
					</div>
				);
			},
			cellId: '4',
			width: 280,
			fixed: 'right',
		},
	];

	return (
		<Wrapper>
			<div className="m-4 flex items-start gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950">
				<AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
				<div className="text-sm">
					<p className="font-medium">
						{t('Arxivdagi talabalar {{days}} kundan keyin butunlay oʻchiriladi', {
							days: ARCHIVE_RETENTION_DAYS,
						})}
					</p>
					<p className="mt-1 text-muted-foreground">
						{t(
							'Oʻchirilgan talabaning guruhlari, davomati va uy vazifalari qaytarilmaydi. Toʻlovlar tarixi saqlanib qoladi. Talaba boshqa filiallarda oʻqiyotgan boʻlsa, u yerda qoladi',
						)}
					</p>
				</div>
			</div>

			<StudentTable
				columns={columns}
				isLoading={isLoading}
				data={data?.data ?? []}
			/>
			<Pagination total={data?.meta?.total} />
		</Wrapper>
	);
};
