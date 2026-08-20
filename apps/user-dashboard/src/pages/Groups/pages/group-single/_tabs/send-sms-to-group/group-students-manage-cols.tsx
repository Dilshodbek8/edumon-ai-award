import { Badge, Switch, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { GroupStudent } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';

interface Props {
	toggleStudentSelection(studentId: string): void;
	selectedStudents: Record<string, boolean>;
	messageType: 'sms' | 'telegram';
}

export default function groupStudentsManageCols({
	toggleStudentSelection,
	selectedStudents,
	messageType,
}: Props) {
	const { t } = useTranslation();

	const columns: ExtendedColumnDef<GroupStudent, string>[] = [
		{
			accessorKey: 'order',
			header: '№',
			cell: ({ row }) => row.index + 1,
			cellId: '0',
			width: 20,
			fixed: 'left',
		},
		{
			accessorKey: 'student_id',
			header: 'F.I.SH',
			cell: ({ row }) => (
				<p className="font-normal text-sm">
					{row.original.student.first_name} {row.original.student.last_name}
				</p>
			),
			cellId: '1',
			width: 250,
		},
		{
			accessorKey: 'student.telegram_chat_id',
			header: t('Telegram'),
			cell: ({ row }) =>
				row.original?.student?.telegram_chat_id ? (
					<Badge
						variant="outline"
						className="bg-green-500 text-white font-normal text-sm"
					>
						✅ {t('Mavjud')}
					</Badge>
				) : (
					<Badge
						variant="destructive"
						className="bg-red-500 text-white font-normal text-sm"
					>
						{t('Mavjud emas')}
					</Badge>
				),
			cellId: '2',
			width: 250,
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cell: ({ row }) => (
				<Switch
					disabled={
						messageType === 'telegram' && !row.original?.student?.telegram_chat_id
					}
					checked={selectedStudents[row.original?.student?.id]}
					onCheckedChange={() => toggleStudentSelection(row.original?.student?.id)}
				/>
			),
			cellId: '3',
			width: 100,
			fixed: 'right',
		},
	];

	return columns;
}
