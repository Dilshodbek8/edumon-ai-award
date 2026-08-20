import { usePagination } from '@esm-front/shared/hooks';
import {
	EllipsesText,
	renderStudentTags,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';

export const studentDataTableColumns = () => {
	const { t } = useTranslation();

	const { page, take } = usePagination();

	// Render student name
	const renderStudentName = (row: Partial<StudentType>) =>
		`${row?.first_name ?? ''} ${row?.last_name ?? ''}`;

	const { renderTags } = renderStudentTags();
	// Render phone number with conditional prefix
	const renderPhoneNumber = (phoneNumber?: string) =>
		phoneNumber?.includes('+')
			? `${formatPhoneNumberIntl(phoneNumber as string)}`
			: `+${formatPhoneNumberIntl(phoneNumber as string)}`;

	// Define columns with memoization
	const columns: ExtendedColumnDef<Partial<StudentType>, string>[] = [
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
			accessorKey: 'fio',
			header: t('FIO'),
			cell: ({ row }) => (
				<EllipsesText
					name={renderStudentName(row.original)}
					side="bottom"
					align="center"
				/>
			),
			cellId: '1',
			width: 200,
		},
		{
			accessorKey: 'email',
			header: t('Email'),
			cell: ({ row }) =>
				row?.original?.email ? (
					<EllipsesText name={row?.original?.email} />
				) : (
					<MinusIcon />
				),
			cellId: '2',
			width: 200,
		},
		{
			accessorKey: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => <>{renderPhoneNumber(row?.original?.phone_number)}</>,
			cellId: '3',
			width: 200,
		},
		{
			accessorKey: 'tags',
			header: t('Teglari'),
			cell: ({ row }) => renderTags(row?.original?.tags),
			cellId: '4',
			width: 200,
		},
	];

	return columns;
};
