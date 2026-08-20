import {
	handleApiError,
	useDeckControllerUpdate,
	useDeckControllerLinkDeck,
	useDeckControllerUnlinkDeck,
	type DeckResponseDto,
} from '@esm-front/shared';
import {
	Button,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
	TreeTable,
	type TreeTableColumn,
	type TreeTableItem,
} from '@esm-front/shared-ui';
import { formatDateLocal } from '@esm-front/shared/utils';
import { useVocabularyContext } from '@esm-front/shared/hooks';
import { useQueryClient } from '@tanstack/react-query';
import {
	Bookmark,
	BookmarkMinus,
	BookmarkPlus,
	BookMarked,
	EditIcon,
	FileText,
	FolderOpen,
	MoreHorizontal,
	Trash2Icon,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import {
	useCallback,
	useMemo,
	useState,
	type Dispatch,
	type SetStateAction,
} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useDeckDelete } from './useDeckDelete';

// Extend TreeTableItem with deck-specific properties
interface DeckTreeItem extends TreeTableItem {
	description?: string | null;
	course?: { id: string; name: string } | null;
	subject?: { id: string; name_uz: string } | null;
	_count?: { deck_cards?: number; card_links?: number };
	created_at?: string | Date;
	creator_type?: string;
	deck_links?: Array<{ id: string }>;
	children?: DeckTreeItem[];
}

interface Props {
	data?: DeckResponseDto[];
	isLoading?: boolean;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

// Transform flat deck response to tree structure
type DeckWithExtras = DeckResponseDto & {
	creator_type?: string;
	deck_links?: Array<{ id: string }>;
};

function transformDecksToTree(decks: DeckResponseDto[]): DeckTreeItem[] {
	const transformDeck = (deck: DeckResponseDto): DeckTreeItem => {
		const children = deck.child_decks?.map((child) =>
			transformDeck(child as DeckResponseDto),
		);

		return {
			id: deck.id,
			name: deck.name,
			description: deck.description,
			course: deck.course,
			subject: deck.subject,
			_count: deck._count as { deck_cards?: number },
			created_at: deck.created_at,
			creator_type: (deck as DeckWithExtras).creator_type,
			deck_links: (deck as DeckWithExtras).deck_links,
			icon: children && children.length > 0 ? FolderOpen : FileText,
			children: children && children.length > 0 ? children : undefined,
		};
	};

	return decks.map(transformDeck);
}

export function DeckTreeTable({ data, isLoading, setOpen }: Props) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString.withDefault(''));
	const { onViewDeckCards, userData, creatorType } = useVocabularyContext();
	const { handleDeleteDeck } = useDeckDelete();
	const updateMutation = useDeckControllerUpdate();
	const linkMutation = useDeckControllerLinkDeck();
	const unlinkMutation = useDeckControllerUnlinkDeck();
	const queryClient = useQueryClient();
	const [pendingLinkIds, setPendingLinkIds] = useState<Set<string>>(new Set());
	const [pendingUnlinkIds, setPendingUnlinkIds] = useState<Set<string>>(
		new Set(),
	);

	const invalidateDeckQueries = useCallback(() => {
		queryClient.invalidateQueries({ queryKey: ['/api/vocabulary-deck/tree'] });
		queryClient.invalidateQueries({ queryKey: ['/api/vocabulary-deck'] });
	}, [queryClient]);

	const handleLinkDeck = useCallback(
		(deckId: string) => {
			if (!userData?.active_branch_id || !userData?.id) return;
			setPendingLinkIds((prev) => new Set(prev).add(deckId));
			linkMutation.mutate(
				{
					data: {
						deck_id: deckId,
						branch_id: userData.active_branch_id,
						added_by: userData.id,
					},
				},
				{
					onSuccess: () => {
						invalidateDeckQueries();
						toast.success(t("Kutubxonaga qo'shildi"));
					},
					onError: (err) => handleApiError(err),
					onSettled: () => {
						setPendingLinkIds((prev) => {
							const next = new Set(prev);
							next.delete(deckId);
							return next;
						});
					},
				},
			);
		},
		[userData, linkMutation, invalidateDeckQueries, t],
	);

	const handleUnlinkDeck = useCallback(
		(linkId: string, deckId: string) => {
			if (!userData?.active_branch_id) return;
			setPendingUnlinkIds((prev) => new Set(prev).add(deckId));
			unlinkMutation.mutate(
				{
					id: linkId,
					params: { branch_id: userData.active_branch_id },
				},
				{
					onSuccess: () => {
						invalidateDeckQueries();
						toast.success(t("Kutubxonadan olib tashlandi"));
					},
					onError: (err) => handleApiError(err),
					onSettled: () => {
						setPendingUnlinkIds((prev) => {
							const next = new Set(prev);
							next.delete(deckId);
							return next;
						});
					},
				},
			);
		},
		[userData, unlinkMutation, invalidateDeckQueries, t],
	);

	const handleUpdateDeck = useCallback(
		(id: string) => {
			setOpen(true);
			setId(id);
		},
		[setOpen, setId],
	);

	// Handle drag and drop - update parent_deck_id
	const handleDragDrop = useCallback(
		(sourceItem: DeckTreeItem, targetItem: DeckTreeItem) => {
			// targetItem.id is empty string when dropped at root level - use null to move to root
			const newParentId = targetItem.id || null;

			updateMutation.mutate(
				{
					id: sourceItem.id,
					data: {
						parent_deck_id: newParentId as string | undefined,
					},
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/vocabulary-deck'],
							exact: false,
						});
						toast.success(t("To'plam muvaffaqiyatli ko'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		},
		[updateMutation, t, queryClient],
	);

	// Transform data to tree structure
	const treeData = useMemo(() => {
		if (!data) return [];
		return transformDecksToTree(data);
	}, [data]);

	// Define columns for the tree table
	const columns: TreeTableColumn<DeckTreeItem>[] = useMemo(
		() => [
			{
				key: 'name',
				label: t("To'plam nomi"),
				render: (item, _level, isSelected) => {
					const isLinked = (item.deck_links?.length ?? 0) > 0;
					return (
						<span className={`flex items-center gap-1.5 whitespace-nowrap ${isSelected ? 'font-semibold' : 'text-foreground'}`}>
							{item.name}
							{isLinked && (
								<Bookmark className="h-3 w-3 text-emerald-500 fill-emerald-500 shrink-0" />
							)}
						</span>
					);
				},
			},
			{
				key: 'description',
				label: t('Tavsif'),
				render: (item) =>
					item.description ? (
						<span className="flex items-center truncate whitespace-nowrap">{item.description}</span>
					) : (
						<span className="flex items-center text-muted-foreground whitespace-nowrap">{t("Tavsif yo'q")}</span>
					),
			},
			{
				key: 'course',
				label: t('Kurs'),
				render: (item) =>
					item.course ? (
						<span className="truncate">{item.course.name}</span>
					) : (
						<span className="text-muted-foreground">-</span>
					),
			},
			{
				key: 'vocabulary_cards_count',
				label: t('Kartochkalar'),
				width: 150,
				render: (item) => {
					const ownCards = item._count?.deck_cards || 0;
					const linkedCards = item.creator_type === 'ADMINISTRATION' ? 0 : (item._count?.card_links || 0);
					const count = ownCards + linkedCards;
					if (count === 0) {
						return (
							<span className="text-muted-foreground">0 {t('ta')}</span>
						);
					}
					return (
						<button
							type="button"
							className="text-primary hover:underline cursor-pointer"
							onClick={(e) => {
								e.stopPropagation();
								onViewDeckCards?.(item.id);
							}}
						>
							{count} {t('ta')}
						</button>
					);
				},
			},
			{
				key: 'created_at',
				label: t('Yaratilgan'),
				render: (item) => (
					<span className="capitalize">
						{item.created_at
							? formatDateLocal(item.created_at as string)
							: '-'}
					</span>
				),
			},
			{
				key: 'actions',
				label: t('Amallar'),
				fixed: 'right',
				render: (item) => {
					const isAdminDeck = item.creator_type === 'ADMINISTRATION';
					const isLinked = (item.deck_links?.length ?? 0) > 0;
					const linkId = item.deck_links?.[0]?.id;

					// In admin-dashboard (creatorType=ADMINISTRATION), admin decks get Edit/Delete
					// In user-dashboard (creatorType=CLIENT), admin decks get Link/Unlink
					if (isAdminDeck && creatorType === 'CLIENT') {
						return (
							<div className="flex items-center gap-1">
								{!isLinked ? (
									<TooltipProvider delayDuration={0}>
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="ghost"
													size="sm"
													disabled={pendingLinkIds.has(item.id)}
													className="h-8 gap-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
													onClick={(e) => {
														e.stopPropagation();
														handleLinkDeck(item.id);
													}}
												>
													<BookmarkPlus className="h-4 w-4" />
													{t("Qo'shish")}
												</Button>
											</TooltipTrigger>
											<TooltipContent side="left" className="max-w-60 text-xs">
												{t("Ushbu to'plamni kutubxonangizga qo'shing. To'plam va undagi barcha kartochkalar sizga ko'rinadi")}
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								) : (
									<TooltipProvider delayDuration={0}>
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="ghost"
													size="sm"
													disabled={pendingUnlinkIds.has(item.id)}
													className="h-8 gap-1 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
													onClick={(e) => {
														e.stopPropagation();
														if (linkId) handleUnlinkDeck(linkId, item.id);
													}}
												>
													<BookmarkMinus className="h-4 w-4" />
													{t("Olib tashlash")}
												</Button>
											</TooltipTrigger>
											<TooltipContent side="left" className="max-w-60 text-xs">
												{t("Ushbu to'plamni kutubxonangizdan olib tashlang. To'plam va kartochkalar endi ko'rinmaydi")}
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								)}
							</div>
						);
					}

					return (
						<div className="flex items-center justify-center">
							<MoreHorizontal className="h-4 w-4 text-muted-foreground/40 group-hover:hidden" />
							<div className="hidden items-center justify-center gap-1.5 group-hover:flex">
								<Button
									variant="ghost"
									size="icon"
									className="size-8 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
									onClick={(e) => {
										e.stopPropagation();
										handleUpdateDeck(item.id);
									}}
								>
									<EditIcon className="h-4 w-4" />
								</Button>
								<Button
									variant="ghost"
									size="icon"
									className="size-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
									onClick={(e) => {
										e.stopPropagation();
										handleDeleteDeck(item.id, item._count?.deck_cards);
									}}
								>
									<Trash2Icon className="h-4 w-4" />
								</Button>
							</div>
						</div>
					);
				},
			},
		],
		[t, handleUpdateDeck, handleDeleteDeck, handleLinkDeck, handleUnlinkDeck, onViewDeckCards, creatorType, pendingLinkIds, pendingUnlinkIds],
	);

	if (!isLoading && (!data || data.length === 0)) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center">
				<Button
					variant="outline"
					size="icon"
					className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
				>
					<BookMarked className="h-6 w-6" />
				</Button>
				<h3 className="mt-4 text-lg font-semibold">
					{t("To'plamlar ro'yhati mavjud emas")}
				</h3>
				<p className="text-sm text-muted-foreground">
					{t("Siz hali hech qanday to'plam qo'shmadingiz")}
				</p>
			</div>
		);
	}

	return (
		<TreeTable
			data={treeData}
			columns={columns}
			enableDragHandle
			isLoading={isLoading}
			onDocumentDrag={handleDragDrop}
		/>
	);
}
