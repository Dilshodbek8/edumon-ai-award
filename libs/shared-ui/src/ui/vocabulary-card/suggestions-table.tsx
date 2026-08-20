import { Badge } from '../badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { Checkbox } from '../checkbox';
import { DataTable } from '../data-table';
import type { ExtendedColumnDef } from '../../types';
import type { ConceptSuggestionDto } from '@esm-front/shared/hooks';
import { CheckCircle2, Database, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

type SuggestionRow = ConceptSuggestionDto & {
	_index: number;
	_source: 'db' | 'ai';
};

interface SuggestionsTableProps {
	dbMatches: ConceptSuggestionDto[];
	aiSuggestions: ConceptSuggestionDto[];
	selectedIndices: Set<number>;
	onToggle: (index: number) => void;
	onSelectAll: () => void;
	disabled?: boolean;
}

export function SuggestionsTable({
	dbMatches,
	aiSuggestions,
	selectedIndices,
	onToggle,
	onSelectAll,
	disabled,
}: SuggestionsTableProps) {
	const { t } = useTranslation();
	const totalCount = dbMatches.length + aiSuggestions.length;
	const allItems = [...dbMatches, ...aiSuggestions];
	const selectableCount = allItems.filter((item) => !item.exists_in_branch).length;

	const data: SuggestionRow[] = useMemo(
		() => [
			...dbMatches.map((item, i) => ({
				...item,
				_index: i,
				_source: 'db' as const,
			})),
			...aiSuggestions.map((item, i) => ({
				...item,
				_index: i + dbMatches.length,
				_source: 'ai' as const,
			})),
		],
		[dbMatches, aiSuggestions],
	);

	const columns: ExtendedColumnDef<SuggestionRow, unknown>[] = useMemo(
		() => [
			{
				id: 'select',
				cellId: 'select',
				header: () => (
					<Checkbox
						checked={
							selectedIndices.size === selectableCount && selectableCount > 0
						}
						onCheckedChange={onSelectAll}
						disabled={disabled || selectableCount === 0}
					/>
				),
				cell: ({ row }) => (
					<Checkbox
						checked={selectedIndices.has(row.original._index)}
						onCheckedChange={() => onToggle(row.original._index)}
						onClick={(e) => e.stopPropagation()}
						disabled={disabled || row.original.exists_in_branch}
					/>
				),
				width: 50,
			},
			{
				cellId: 'source_text',
				accessorKey: 'source_text',
				header: t("Manba so'z"),
				cell: ({ row }) => (
					<span className={`font-medium truncate ${row.original.exists_in_branch ? 'text-muted-foreground line-through' : ''}`}>
						{row.original.source_text}
					</span>
				),
			},
			{
				cellId: 'target_text',
				accessorKey: 'target_text',
				header: t("Maqsad so'z"),
				cell: ({ row }) => (
					<span className="truncate">
						{row.original.target_text || (
							<span className="italic text-muted-foreground">
								{t('Tarjima kerak')}
							</span>
						)}
					</span>
				),
			},
			{
				cellId: 'word_type',
				accessorKey: 'word_type',
				header: t('Turi'),
				cell: ({ row }) => (
					<span className="text-xs text-muted-foreground">
						{row.original.word_type || '-'}
					</span>
				),
				width: 100,
			},
			{
				cellId: 'source_badge',
				id: 'source_badge',
				header: t('Manba'),
				cell: ({ row }) =>
					row.original.exists_in_branch ? (
						<Badge
							variant="outline"
							className="gap-1 text-xs text-amber-600 border-amber-200 bg-amber-50"
						>
							<CheckCircle2 className="h-3 w-3" />
							{t('Allaqachon mavjud')}
						</Badge>
					) : row.original._source === 'db' ? (
						<Badge
							variant="outline"
							className="gap-1 text-xs text-green-600 border-green-200 bg-green-50"
						>
							<Database className="h-3 w-3" />
							{row.original.match_type === 'FULL'
								? t('Umumiy bazadan')
								: t('Qisman')}
						</Badge>
					) : (
						<Badge
							variant="outline"
							className="gap-1 text-xs text-blue-600 border-blue-200 bg-blue-50"
						>
							<Sparkles className="h-3 w-3" />
							AI
						</Badge>
					),
				width: 200,
			},
		],
		[selectedIndices, selectableCount, onSelectAll, onToggle, disabled, t],
	);

	const dbCount = dbMatches.filter((_, i) => selectedIndices.has(i)).length;
	const aiCount = aiSuggestions.filter((_, i) =>
		selectedIndices.has(i + dbMatches.length),
	).length;

	return (
		<Card>
			<CardHeader className="pb-3">
				<CardTitle className="text-base">
					{t("Topilgan so'zlar")} ({totalCount})
				</CardTitle>
				<CardDescription className="flex items-center gap-3">
					<span className="flex items-center gap-1">
						<Database className="h-3.5 w-3.5" />
						{dbMatches.length} {t('ta umumiy bazadan')}
					</span>
					<span className="flex items-center gap-1">
						<Sparkles className="h-3.5 w-3.5" />
						{aiSuggestions.length} {t('ta AI dan')}
					</span>
				</CardDescription>
			</CardHeader>
			<CardContent>
				<DataTable
					columns={columns}
					data={data}
					empty={{
						title: t("Hech qanday so'z topilmadi"),
					}}
				/>

				{/* Selection summary */}
				{selectedIndices.size > 0 && (
					<div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
						<span>
							{selectedIndices.size} {t('ta tanlangan')}:
						</span>
						{dbCount > 0 && (
							<span className="text-green-600">
								{dbCount} {t('ta umumiy bazadan (bepul)')}
							</span>
						)}
						{aiCount > 0 && (
							<span className="text-blue-600">
								{aiCount} {t('ta AI (kredit)')}
							</span>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
