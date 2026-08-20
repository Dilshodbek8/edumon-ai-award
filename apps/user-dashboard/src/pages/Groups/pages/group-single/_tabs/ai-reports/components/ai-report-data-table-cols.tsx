import { StudentStatus } from '@esm-front/shared';
import {
	type ExtendedColumnDef,
	GroupOfStudentBadge,
	StudentNameCell,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { GroupStudent } from '@esm-front/shared/types';
import { MoreHorizontalIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { StudentInsightsDialog } from './student-insights-dialog';

export default function aiReportDataTableColumns() {
	const { t } = useTranslation();

	const columns: ExtendedColumnDef<GroupStudent, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 20,
			cell: ({ row }) => (
				<span className="text-xs text-muted-foreground">{row.index + 1}</span>
			),
		},
		{
			cellId: '1',
			width: 200,
			accessorKey: 'first_name',
			header: t('FIO'),
			cell: ({ row }) => {
				const student = row.original.student;
				return (
					<StudentNameCell
						firstName={student?.first_name}
						lastName={student?.last_name}
					/>
				);
			},
		},
		{
			width: 200,
			cellId: '2',
			accessorKey: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => {
				const student = row.original.student;
				return <p>{formatPhoneNumberIntl(student?.phone_number as string)}</p>;
			},
		},
		{
			width: 150,
			cellId: '3',
			accessorKey: 'status_in_group',
			header: t('Holati'),
			cell: ({ row }) => {
				return (
					<GroupOfStudentBadge
						status={row.original.status_in_group as GroupOfStudentEnum}
					/>
				);
			},
		},
		{
			cellId: '4',
			accessorKey: 'student_id',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cell: ({ row }) => {
				const identifier = row.original.student_id;
				const disableAiReports =
					row.original.status_in_group === StudentStatus.NOT_ACTIVE;
				return (
					<div className="relative flex items-center justify-center">
						<MoreHorizontalIcon className="h-4 w-4 text-muted-foreground/40 transition-opacity duration-150 group-hover:opacity-0" />
						<div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-150 group-hover:opacity-100">
							<StudentInsightsDialog
								studentIdentifier={identifier}
								disableAiReports={disableAiReports}
							/>
						</div>
					</div>
				);
			},
		},
	];

	return columns;
}
