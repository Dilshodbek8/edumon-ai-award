import type { MultilingualCardResponseDto } from '@esm-front/shared';
import { useVocabularyCardControllerBatchMoveCardsToDeck } from '@esm-front/shared';
import {
	DataTable,
	DataTableActions,
	type DataTableAction,
} from '../data-table';
import type { ExtendedColumnDef } from '../../types';
import { Badge } from '../badge';
import { Button } from '../button/button';
import { Checkbox } from '../checkbox';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from '../dialog';
import { ReactSelect } from '../react-select';
import { formatDateLocal } from '@esm-front/shared/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Edit, Eye, FolderInput, Trash2, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useVocabularyContext } from '@esm-front/shared/hooks';
import { useCardDelete } from './useCardDelete';
import { CardPreviewDialog } from './card-preview-dialog';

import type { OptionType, TSelectEvent } from '../../types';

interface CardTableProps {
	setOpen: (open: boolean) => void;
	setCardId: (id: string | null) => void;
	isLoading: boolean;
	data: MultilingualCardResponseDto[];
	editableDeckIds?: string[];
	deckOptions?: OptionType[];
}

export function CardTable({
	setOpen,
	setCardId,
	isLoading,
	data,
	editableDeckIds,
	deckOptions = [],
}: CardTableProps) {
	const { t } = useTranslation();
	const { creatorType, userData } = useVocabularyContext();
	const { handleDeleteCard } = useCardDelete();
	const queryClient = useQueryClient();
	const [previewCardId, setPreviewCardId] = useState<string | null>(null);
	const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
	const [moveDialogOpen, setMoveDialogOpen] = useState(false);
	const [targetDeckId, setTargetDeckId] = useState<string>('');
	const [isMoving, setIsMoving] = useState(false);
	const { mutateAsync: batchMove } = useVocabularyCardControllerBatchMoveCardsToDeck();

	const toggleSelect = useCallback((id: string) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	}, []);

	const toggleSelectAll = useCallback(() => {
		if (selectedIds.size === data.length) {
			setSelectedIds(new Set());
		} else {
			setSelectedIds(new Set(data.map((card) => card.id)));
		}
	}, [data, selectedIds.size]);

	const clearSelection = useCallback(() => {
		setSelectedIds(new Set());
	}, []);

	const handleMoveCards = useCallback(async () => {
		if (!targetDeckId || selectedIds.size === 0) return;
		setIsMoving(true);
		try {
			await batchMove({
				data: {
					card_ids: Array.from(selectedIds),
					target_deck_id: String(targetDeckId),
					added_by: userData.id,
				},
			});
			queryClient.invalidateQueries({ queryKey: ['/api/vocabulary/multilingual-cards'] });
			setSelectedIds(new Set());
			setMoveDialogOpen(false);
			setTargetDeckId('');
		} finally {
			setIsMoving(false);
		}
	}, [targetDeckId, selectedIds, batchMove, userData.id, queryClient]);

	const handleEdit = (row: MultilingualCardResponseDto) => {
		setCardId(row.id);
		setOpen(true);
	};

	const previewAction: DataTableAction<MultilingualCardResponseDto> = {
		icon: Eye,
		label: t("Ko'rish"),
		onClick: (row) => setPreviewCardId(row.id),
	};

	const getActionsForRow = (
		row: MultilingualCardResponseDto,
	): DataTableAction<MultilingualCardResponseDto>[] => {
		// In admin-dashboard: admin cards get Preview/Edit/Delete
		// In user-dashboard: non-CLIENT cards with no link get preview only
		if (row.creator_type !== 'CLIENT' && creatorType !== 'ADMINISTRATION') {
			return [previewAction];
		}

		// If editableDeckIds is provided, only allow editing cards in those decks
		if (
			editableDeckIds &&
			row.deck_ids?.[0] &&
			!editableDeckIds.includes(row.deck_ids[0])
		) {
			return [previewAction];
		}

		return [
			previewAction,
			{
				icon: Edit,
				label: t('Tahrirlash'),
				onClick: () => handleEdit(row),
			},
			{
				icon: Trash2,
				label: t("O'chirish"),
				onClick: () => handleDeleteCard(row.id),
				variant: 'destructive',
			},
		];
	};

	const columns: ExtendedColumnDef<MultilingualCardResponseDto, unknown>[] = [
		{
			id: 'select',
			cellId: 'select',
			header: () => (
				<Checkbox
					checked={data.length > 0 && selectedIds.size === data.length}
					onCheckedChange={toggleSelectAll}
				/>
			),
			width: 32,
			cell: ({ row }) => (
				<Checkbox
					checked={selectedIds.has(row.original.id)}
					onCheckedChange={() => toggleSelect(row.original.id)}
				/>
			),
		},
		{
			cellId: '0',
			accessorKey: 'source_text',
			header: t('Manba'),
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="font-semibold">
						{row.original.source_lexeme?.text || '-'}
					</span>
					{row.original.source_lexeme?.pronunciation && (
						<span className="text-xs text-muted-foreground">
							{row.original.source_lexeme.pronunciation}
						</span>
					)}
				</div>
			),
		},
		{
			cellId: '1',
			accessorKey: 'target_text',
			header: t('Maqsad'),
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="font-semibold">
						{row.original.target_lexeme?.text || '-'}
					</span>
					{row.original.target_lexeme?.pronunciation && (
						<span className="text-xs text-muted-foreground">
							{row.original.target_lexeme.pronunciation}
						</span>
					)}
				</div>
			),
		},
		{
			cellId: '2',
			accessorKey: 'languages',
			header: t('Tillar'),
			cell: ({ row }) => (
				<div className="flex items-center gap-1">
					<Badge variant="outline">
						{row.original.source_lexeme?.language?.code?.toUpperCase() ||
							row.original.source_language_code?.toUpperCase() ||
							'?'}
					</Badge>
					<span>→</span>
					<Badge variant="outline">
						{row.original.target_lexeme?.language?.code?.toUpperCase() ||
							row.original.target_language_code?.toUpperCase() ||
							'?'}
					</Badge>
				</div>
			),
		},
		{
			cellId: '3',
			accessorKey: 'word_type',
			header: t("So'z turi"),
			cell: ({ row }) => (
				<Badge variant="secondary">
					{row.original.source_lexeme?.word_type || '-'}
				</Badge>
			),
		},
		{
			cellId: '4',
			accessorKey: 'created_at',
			header: t('Yaratilgan'),
			cell: ({ row }) => formatDateLocal(row.original.created_at),
		},
		{
			id: 'actions',
			cellId: '5',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 120,
			fixed: 'right',
			cell: ({ row }) => {
				const actions = getActionsForRow(row.original);

				// Don't render anything if no actions available
				if (actions.length === 0) {
					return <span className="text-muted-foreground">-</span>;
				}

				return <DataTableActions actions={actions} row={row} variant="inline" />;
			},
		},
	];

	return (
		<>
			<DataTable
				columns={columns}
				data={data}
				isLoading={isLoading}
				empty={{ title: t('Kartochkalar topilmadi') }}
			/>
			<CardPreviewDialog
				cardId={previewCardId}
				open={!!previewCardId}
				onOpenChange={(open) => {
					if (!open) setPreviewCardId(null);
				}}
			/>
			<Dialog open={moveDialogOpen} onOpenChange={setMoveDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{t("To'plamni o'zgartirish")}</DialogTitle>
						<DialogDescription>
							{t("Tanlangan {{count}} ta kartochkaning to'plamini o'zgartiring", {
								count: selectedIds.size,
							})}
						</DialogDescription>
					</DialogHeader>
					<div className="py-4">
						<ReactSelect
							value={targetDeckId}
							onChange={(val: TSelectEvent) => setTargetDeckId(String(val ?? ''))}
							options={deckOptions}
							placeholder={t("To'plamni tanlang")}
						/>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setMoveDialogOpen(false)}
							disabled={isMoving}
						>
							{t('Bekor qilish')}
						</Button>
						<Button
							onClick={handleMoveCards}
							disabled={!targetDeckId || isMoving}
						>
							{isMoving ? t("Ko'chirilmoqda...") : t("Ko'chirish")}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<AnimatePresence>
				{selectedIds.size > 0 && (
					<motion.div
						initial={{ y: 80, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						exit={{ y: 80, opacity: 0 }}
						transition={{ type: 'spring', damping: 25, stiffness: 350 }}
						className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
					>
						<div className="flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-2 py-1.5 shadow-xl shadow-black/10 backdrop-blur-xl dark:bg-background/70 dark:shadow-black/30">
							<div className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1">
								<Check className="h-3.5 w-3.5 text-primary-foreground" />
								<span className="text-xs font-semibold tabular-nums text-primary-foreground">
									{selectedIds.size}
								</span>
							</div>

							<div className="mx-0.5 h-5 w-px bg-border/60" />

							<Button
								size="sm"
								variant="ghost"
								className="rounded-full gap-1.5 text-xs font-medium h-8 px-3 hover:bg-primary/10"
								onClick={() => setMoveDialogOpen(true)}
								disabled={deckOptions.length === 0}
							>
								<FolderInput className="h-3.5 w-3.5" />
								{t("To'plamni o'zgartirish")}
							</Button>

							<div className="mx-0.5 h-5 w-px bg-border/60" />

							<Button
								size="icon"
								variant="ghost"
								className="rounded-full h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
								onClick={clearSelection}
							>
								<X className="h-3.5 w-3.5" />
							</Button>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}
