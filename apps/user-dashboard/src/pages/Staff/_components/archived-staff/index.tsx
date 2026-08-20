import { useOrgStaffControllerGetOrgStaff } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { StaffType } from '@esm-front/shared/types';
import {
	Badge,
	Button,
	DataTable,
	type ExtendedColumnDef,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../../store/useUserDataStore';
import {
	ARCHIVE_RETENTION_DAYS,
	daysRemaining,
} from '../../../Students/_components/archived-students/days-remaining';
import { useStaffArchiveActions } from './use-staff-archive-actions';

export const ArchivedStaff = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { page, take } = usePagination();
	const { userData } = useUserStore();
	const { restoreStaff, deleteStaff, isPending } = useStaffArchiveActions();

	const { data, isLoading } = useOrgStaffControllerGetOrgStaff<StaffType[]>(
		{
			page,
			take,
			branch_id: userData?.active_branch_id as string,
			org_id: userData?.active_org_id as string,
			archived: true,
		} as never,
		{
			query: {
				queryKey: ['archived-staff', { page, take }],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const columns: ExtendedColumnDef<Partial<StaffType>, string>[] = [
		{
			accessorKey: 'first_name',
			header: t('Xodim ismi'),
			cellId: '0',
			width: 200,
		},
		{
			accessorKey: 'last_name',
			header: t('Xodim familyasi'),
			cellId: '1',
			width: 200,
		},
		{
			accessorKey: 'phone_number',
			header: t('Xodim telefon raqami'),
			cell: ({ row }) =>
				row?.original?.phone_number
					? formatPhoneNumberIntl(row.original.phone_number)
					: '—',
			cellId: '2',
			width: 180,
		},
		{
			accessorKey: 'archived_at',
			header: t('Oʻchirilishiga qoldi'),
			cell: ({ row }) => {
				const archivedAt = (row?.original as StaffType & { archived_at?: string })
					?.archived_at;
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
				const staff = row?.original;
				const name = `${staff?.first_name ?? ''} ${staff?.last_name ?? ''}`.trim();
				return (
					// The whole DataTable row has an onClick that navigates to the
					// staff member's page (same as the active staff table). Stopping
					// propagation here keeps that from also firing on button clicks.
					<div className="flex gap-2" onClick={(event) => event.stopPropagation()}>
						<Button
							variant="outline"
							size="sm"
							disabled={isPending}
							onClick={() => restoreStaff(staff?.id as string, name)}
						>
							<RotateCcw className="mr-1 h-3 w-3" />
							{t('Tiklash')}
						</Button>
						<Button
							variant="destructive"
							size="sm"
							disabled={isPending}
							onClick={() => deleteStaff(staff?.id as string, name)}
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
						{t('Arxivdagi xodimlar {{days}} kundan keyin butunlay oʻchiriladi', {
							days: ARCHIVE_RETENTION_DAYS,
						})}
					</p>
					<p className="mt-1 text-muted-foreground">
						{t(
							'Oʻchirilgan xodimning ruxsatlari va davomati qaytarilmaydi. Ish haqi tarixi va u yaratgan materiallar saqlanib qoladi. Xodim boshqa filialda ishlayotgan boʻlsa, u yerda oʻzgarishsiz qoladi',
						)}
					</p>
				</div>
			</div>

			<DataTable
				columns={columns}
				data={data ?? []}
				isLoading={isLoading}
				onRowClick={(row) => navigate(`/staff/${row.id}`)}
			/>
			<Pagination total={data?.length ?? 0} />
		</Wrapper>
	);
};
