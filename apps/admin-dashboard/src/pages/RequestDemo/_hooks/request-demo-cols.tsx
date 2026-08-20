import { OrgType } from '@esm-front/shared';
import { useLocale, usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	Button,
	DataTableColumnHeader,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { RequestDemoResponse } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { format } from 'date-fns';
import { Edit, MinusIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useDeleteRequest } from './use-delete-request';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function useRequestDemoTableCols({ setOpen }: Props) {
	const { page, take } = usePagination();
	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();

	const handleUpdate = (requestId: string) => {
		setId(requestId);
		setOpen(true);
	};

	const { currentLocale } = useLocale();

	const { handleDeleteRequest } = useDeleteRequest();

	const organizationTypeOptions = [
		{ label: t("Mustaqil o'qituvchi"), value: OrgType.INDIVIDUAL },
		{ label: t("O'quv markazi vakili"), value: OrgType.LEGAL_ENTITY },
	];

	const cols: ExtendedColumnDef<RequestDemoResponse, string>[] = [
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
			accessorKey: 'first_name',
			header: t('FIO'),
			width: 260,
			cell: ({ row }) => {
				return (
					<span>
						{row?.original?.first_name} {row?.original?.last_name}
					</span>
				);
			},
		},

		{
			cellId: '2',
			width: 220,
			accessorKey: 'org_name',
			header: t("O'quv markazi"),
			cell: ({ row }) => {
				if (row?.original?.org_name) {
					return (
						<EllipsesText name={row.original.org_name} side="bottom" align="start" />
					);
				}
				return <MinusIcon />;
			},
		},

		{
			cellId: '3',
			width: 150,
			accessorKey: 'number_of_students',
			header: t("O'quvchilar soni"),
			cell: ({ row }) => {
				if (row?.original?.number_of_students) {
					return (
						<span className="font-mono">{row?.original?.number_of_students}</span>
					);
				}
				return <MinusIcon />;
			},
		},

		{
			cellId: '4',
			accessorKey: 'phone_number',
			header: t('Tel'),
			width: 200,
			cell: ({ row }) => {
				return formatPhoneNumberIntl(row?.original?.phone as string);
			},
		},

		{
			cellId: '5',
			accessorKey: 'slot.start_time',
			header: t('Buyurtma sanasi'),
			width: 180,
			cell: ({ row }) => {
				const formatted = format(
					new Date(row?.original?.slot?.start_time),
					'dd MMMM yyyy, HH:mm',
					{ locale: currentLocale },
				);
				return <span>{formatted}</span>;
			},
		},

		{
			cellId: '6',
			accessorKey: 'slot.moderator',
			header: t('Nazoratchi'),
			width: 220,
			cell: ({ row }) => {
				return (
					<EllipsesText
						name={`${row?.original.slot.moderator.first_name} ${row?.original.slot.moderator.last_name}`}
						side="bottom"
						align="start"
					/>
				);
			},
		},

		{
			accessorKey: 'org_type',
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t('Faoliyat turi')} />
			),
			cellId: '7',
			width: 170,
			cell: ({ row }) => {
				return (
					<Badge variant="outline">
						{
							organizationTypeOptions.find(
								(option) => option.value === row?.original?.org_type,
							)?.label
						}
					</Badge>
				);
			},
		},

		{
			cellId: '8',
			accessorKey: 'actions',
			header: t('Amallar'),
			width: 150,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<div className="flex content-center items-center gap-3">
						<Button
							onClick={() => handleUpdate(row.original.id)}
							size="icon"
							className="cursor-pointer rounded-full text-primary hover:bg-primary/10 hover:text-primary"
							variant="outline"
							type="button"
						>
							<Edit />
						</Button>
						<Button
							onClick={() => handleDeleteRequest(row.original.id)}
							size="icon"
							className="size-9 cursor-pointer rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
							variant="outline"
							type="button"
						>
							<Trash2 />
						</Button>
					</div>
				);
			},
		},
	];

	return cols;
}
