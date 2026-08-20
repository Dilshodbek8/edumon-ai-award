import type { DeckResponseDto } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	BookOpen,
	EditIcon,
	MinusIcon,
	MoreVertical,
	Trash2Icon,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useDeckDelete } from './useDeckDelete';

interface Props {
	decks: DeckResponseDto[];
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const DeckResponsiveCard: FC<Props> = ({ decks, setOpen }) => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString.withDefault(''));

	const handleUpdateDeck = (id: string) => {
		setOpen(true);
		setId(id);
	};

	const { handleDeleteDeck } = useDeckDelete();

	const { take, page } = usePagination();

	if (!decks) return null;

	return (
		<>
			{decks.map((deck, index) => {
				return (
					<Card key={deck.id} className="my-2 w-full">
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									<span className="mr-1">№</span>
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger
											onClick={(e) => e.stopPropagation()}
											asChild
										>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical size={ACTIONS_ICON_SIZE} />
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											side="right"
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>
												{t('Amallar')}
											</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleUpdateDeck(deck.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDeleteDeck(deck.id, (deck._count as { deck_cards?: number })?.deck_cards);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<Trash2Icon size={ACTIONS_ICON_SIZE} />
												{t("O'chirish")}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText
											side="bottom"
											align="center"
											name={deck?.name}
										/>
									}
									label={t("To'plam nomi")}
								/>
								<CardListSection
									content={
										deck?.description ? (
											<EllipsesText
												side="bottom"
												align="center"
												name={deck?.description}
											/>
										) : (
											<MinusIcon size={ACTIONS_ICON_SIZE} />
										)
									}
									label={t('Tavsif')}
								/>
								<CardListSection
									content={
										<div className="flex items-center gap-1">
											<BookOpen size={ACTIONS_ICON_SIZE} />
											<span>
												{(deck._count as { deck_cards?: number })?.deck_cards ||
													0}{' '}
												{t('kartochka')}
											</span>
										</div>
									}
									label={t('Kartochkalar soni')}
								/>
								<CardListSection
									content={formatDateLocal(
										deck?.created_at || '',
									)}
									label={t('Yaratilgan sana')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};
