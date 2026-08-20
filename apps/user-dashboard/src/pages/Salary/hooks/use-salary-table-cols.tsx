import { usePagination } from '@esm-front/shared/hooks';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
	Button,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SalaryType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	customFetcherEsm,
	formatDateLocal,
	formatUtcCalendarDate,
} from '@esm-front/shared/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { EyeIcon, MinusIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PayrollStatusBadge } from '../components/payroll-status-badge';

export function useSalaryTableCols() {
	const { page, take } = usePagination();
	const navigate = useNavigate();
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const deleteMutation = useMutation({
		mutationFn: (id: string) =>
			customFetcherEsm<{ id: string; deleted: boolean }>({
				url: `/api/salary/${id}`,
				method: 'DELETE',
			}),
		onSuccess: () => {
			toast.success(t("Qoralama ma'osh o'chirildi"));
			queryClient.invalidateQueries({ queryKey: ['salary'] });
		},
		onError: (err: unknown) => {
			const message =
				(err as { response?: { data?: { message?: string } } })?.response?.data
					?.message ?? t("O'chirishda xatolik");
			toast.error(message);
		},
	});

	const cols: ExtendedColumnDef<SalaryType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},

		{
			cellId: '1',
			accessorKey: 'from_date',
			width: 200,
			header: () => {
				return (
					<span>
						{t('Dan')} - {t('Gacha')}
					</span>
				);
			},
			cell: ({ row }) => {
				return (
					<div className="flex gap-2">
						<span>{formatUtcCalendarDate(row.original.from_date)}</span>
						<span>{formatUtcCalendarDate(row.original.to_date)}</span>
					</div>
				);
			},
		},

		{
			cellId: '2',
			width: 150,
			accessorKey: 'created_at',
			header: () => {
				return <span>{t('Yaratilgan sana')}</span>;
			},
			cell: ({ row }) => {
				if (row?.original?.created_at) {
					return <span>{formatDateLocal(row?.original?.created_at)}</span>;
				}
				return <MinusIcon />;
			},
		},

		{
			cellId: '3',
			width: 200,
			accessorKey: 'createdBy',
			header: () => {
				return <span>{t('Tomonidan tasdiqlangan')}</span>;
			},
			cell: ({ row }) => {
				if (row?.original?.createdBy) {
					return (
						<span>
							{row?.original?.createdBy?.first_name}{' '}
							{row?.original?.createdBy?.last_name}
						</span>
					);
				}
				return <MinusIcon />;
			},
		},

		{
			cellId: '4',
			accessorKey: 'approved_at',
			header: () => {
				return <span>{t('Tasdiqlangan sana')}</span>;
			},
			cell: ({ row }) => {
				if (row?.original?.approved_at) {
					return <span>{formatDateLocal(row?.original?.approved_at)}</span>;
				}
				return <MinusIcon />;
			},
			width: 150,
		},

		{
			cellId: 'status',
			accessorKey: 'payroll_status',
			header: t('Holati'),
			width: 140,
			cell: ({ row }) => {
				const status = (row?.original?.payroll_status ?? 'DRAFT') as
					| 'DRAFT'
					| 'APPROVED'
					| 'PAID';
				return <PayrollStatusBadge status={status} />;
			},
		},
		{
			cellId: '5',
			accessorKey: 'actions',
			header: t('Amallar'),
			width: 120,
			cell: ({ row }) => {
				const id = row?.original?.id;
				const isDraft = row?.original?.payroll_status === 'DRAFT';
				return (
					<div className="flex items-center gap-1">
						<Button
							onClick={(e) => {
								e.stopPropagation();
								navigate(`/salary/${id}`);
							}}
							size="icon"
							variant="ghost"
							className="h-max w-max"
						>
							<EyeIcon className="size-4" />
						</Button>
						{isDraft && (
							<Button
								onClick={(e) => {
									e.stopPropagation();
									navigate(`/salary/${id}?action=edit`);
								}}
								size="icon"
								variant="ghost"
								className="h-max w-max"
							>
								<PencilIcon className="size-4" />
							</Button>
						)}
						{isDraft && (
							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button
										size="icon"
										variant="ghost"
										className="h-max w-max text-destructive hover:text-destructive"
										onClick={(e) => e.stopPropagation()}
									>
										<Trash2Icon className="size-4" />
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent onClick={(e) => e.stopPropagation()}>
									<AlertDialogHeader>
										<AlertDialogTitle>
											{t("Qoralama ma'oshni o'chirish")}
										</AlertDialogTitle>
										<AlertDialogDescription>
											{t(
												"Bu amal qaytarib bo'lmaydi. Qoralama va unga bog'liq xodimlar ro'yxati butunlay o'chiriladi.",
											)}
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>{t('Bekor qilish')}</AlertDialogCancel>
										<AlertDialogAction
											onClick={() => id && deleteMutation.mutate(id)}
											disabled={deleteMutation.isPending}
											className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
										>
											{t("O'chirish")}
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						)}
					</div>
				);
			},
		},
	];

	return cols;
}
