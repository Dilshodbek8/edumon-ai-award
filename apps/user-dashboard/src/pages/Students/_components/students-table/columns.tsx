import { usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	Balance,
	Button,
	EllipsesText,
	GroupOfStudentBadge,
	renderStudentTags,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { StudentType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { ArchiveIcon, CheckCircle2, MinusIcon, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useStudentArchiveActions } from '../archived-students/use-student-archive-actions';

export const studentDataTableColumns = () => {
	const { t } = useTranslation();

	const { page, take } = usePagination();

	const { archiveStudent, isPending } = useStudentArchiveActions();

	// Render student name
	const renderStudentName = (row: Partial<StudentType>) =>
		`${row?.first_name ?? ''} ${row?.last_name ?? ''}`;

	const { renderTags } = renderStudentTags();
	// Render phone number with conditional prefix
	const renderPhoneNumber = (phoneNumber?: string) =>
		phoneNumber?.includes('+')
			? `${formatPhoneNumberIntl(phoneNumber as string)}`
			: `+${formatPhoneNumberIntl(phoneNumber as string)}`;

	// Render student statuses — a student may hold several statuses across groups
	const renderStatuses = (statuses?: string[]) => {
		if (!statuses?.length) return <MinusIcon />;
		return (
			<div className="flex flex-wrap gap-1">
				{statuses.map((status) => (
					<GroupOfStudentBadge key={status} status={status as GroupOfStudentEnum} />
				))}
			</div>
		);
	};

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
			width: 250,
		},
		{
			accessorKey: 'status',
			header: t('Holati'),
			cell: ({ row }) => renderStatuses(row?.original?.status),
			cellId: '2',
			width: 260,
		},
		{
			accessorKey: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => renderPhoneNumber(row?.original?.phone_number),
			cellId: '3',
			width: 230,
		},
		{
			accessorKey: 'balance',
			header: t('Balans'),
			cell: ({ row }) => <Balance amount={row?.original?.balance} />,
			cellId: '4',
			width: 230,
		},
		{
			accessorKey: 'coins',
			header: t('Tangalar'),
			cell: ({ row }) => (
				<p
					className={`${row?.original?.coins! < 0 ? 'text-destructive' : 'text-green-500'} font-bold`}
				>
					{formatNumberWithSpace(row?.original?.coins as number)}
				</p>
			),
			cellId: '5',
			width: 230,
		},
		{
			accessorKey: 'tags',
			header: t('Teglari'),
			cell: ({ row }) => renderTags(row?.original?.tags),
			cellId: '6',
			width: 200,
		},
		{
			accessorKey: 'telegram_chat_id',
			header: 'Telegram',
			cell: ({ row }) => {
				const isConnected = !!row?.original?.telegram_chat_id;
				return (
					<Badge
						variant={isConnected ? 'default' : 'destructive'}
						className={`flex items-center gap-1 w-fit ${isConnected ? 'bg-green-500 hover:bg-green-600' : ''}`}
					>
						{isConnected ? (
							<>
								<CheckCircle2 className="h-3 w-3" />
								{t('Ulangan')}
							</>
						) : (
							<>
								<XCircle className="h-3 w-3" />
								{t('Ulanmagan')}
							</>
						)}
					</Badge>
				);
			},
			cellId: '7',
			width: 170,
			fixed: 'right',
		},
		{
			accessorKey: 'archive-action',
			header: t('Amallar'),
			cell: ({ row }) => {
				const student = row?.original;
				const name =
					`${student?.first_name ?? ''} ${student?.last_name ?? ''}`.trim();
				return (
					// The whole DataTable row has an onClick that navigates to the
					// student. Stopping propagation here — rather than on each
					// button — keeps that true for any button added later.
					<div onClick={(event) => event.stopPropagation()}>
						<Button
							variant="ghost"
							size="sm"
							disabled={isPending}
							// Reversible: the student moves to the Arxiv tab and is only
							// deleted for good after the retention window.
							onClick={() => archiveStudent(student?.id as string, name)}
						>
							<ArchiveIcon className="mr-1 h-3 w-3" />
							{t('Arxivlash')}
						</Button>
					</div>
				);
			},
			cellId: '8',
			width: 150,
			fixed: 'right',
		},
	];

	return { columns };
};
