import { Button, DataTable } from '@esm-front/shared-ui';
import type { ExtendedAccessorColumnDef } from '@esm-front/shared/interface';
import { Check, MinusIcon, TrashIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TransformattedQuestions } from './transformRowsToQuestionPayload';

interface Props {
	questions: TransformattedQuestions[];
	removeQuestion: (index: number) => void;
}

export default function UploadedQuestionsView({
	questions,
	removeQuestion,
}: Props) {
	const { t } = useTranslation();

	const columns: ExtendedAccessorColumnDef<TransformattedQuestions, string>[] = [
		{
			accessorKey: 'id',
			header: '№',
			cell: ({ row }) => (
				<div className="text-sm font-normal">{row.index + 1}</div>
			),
			cellId: '0',
			width: 50,
			fixed: 'left',
		},
		{
			accessorKey: 'name',
			header: t('Savol'),
			cell: ({ row }) => {
				const value = row.original.name;
				return <div className="text-sm font-normal">{value || <MinusIcon />}</div>;
			},
			cellId: '1',
			width: 200,
		},

		{
			accessorKey: 'variant',
			header: t('Variantlar'),
			cell: ({ row }) => {
				const value = row.original.test_variants;
				return (
					<div className="flex flex-col gap-1 text-sm">
						{value?.map((v, i) => (
							<div key={i} className="flex items-center gap-1">
								<span className="text-muted-foreground text-xs">{i + 1})</span>
								<span>{v.name || <MinusIcon className="w-4 h-4" />}</span>
								{v.name && v.is_correct && <Check className="w-4 h-4 text-green-500" />}
							</div>
						))}
					</div>
				);
			},
			cellId: '4',
			width: 240,
		},

		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cell: ({ row }) => (
				<Button
					variant="ghost"
					size="icon"
					className="text-destructive hover:bg-destructive/10 hover:text-destructive border border-destructive hover:border-destructive/10"
					onClick={() => removeQuestion(row.index)}
				>
					<TrashIcon />
				</Button>
			),
			cellId: '7',
			width: 90,
			fixed: 'right',
		},
	];

	if (!questions.length) {
		return null;
	}

	return (
		<div className="w-full max-w-[1170px]">
			<DataTable columns={columns} data={questions || []} />
		</div>
	);
}
