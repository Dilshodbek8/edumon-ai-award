import { useEffect, useMemo, useState, type FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Button,
	Checkbox,
	Badge,
	Input,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import {
	useVocabularyCardControllerGetCardsByDecks,
	type VocabularyCardResponseDto,
} from '@esm-front/shared';

// Helper to get text from card (handles multilingual structure)
const getSourceText = (card: VocabularyCardResponseDto): string => {
	return card.source_lexeme?.text || '';
};

const getTargetText = (card: VocabularyCardResponseDto): string => {
	return card.target_lexeme?.text || '';
};

const getExampleSentence = (
	card: VocabularyCardResponseDto,
): string | undefined => {
	const definitions = card.source_lexeme?.definitions;
	const example = definitions?.[0] as { sentence?: string } | undefined;
	return example?.sentence;
};

const getWordType = (card: VocabularyCardResponseDto): string | undefined => {
	return card.source_lexeme?.word_type || undefined;
};

interface Props {
	readonly isOpen: boolean;
	readonly onClose: () => void;
	readonly selectedDeckIds: string[];
	readonly cardIdsFieldName: string;
}

export const VocabularyCardSelectionModal: FC<Props> = ({
	isOpen,
	onClose,
	selectedDeckIds,
	cardIdsFieldName,
}) => {
	const { t } = useTranslation();
	const { setValue, watch } = useFormContext();

	const [cards, setCards] = useState<VocabularyCardResponseDto[]>([]);
	const [selectedCardIds, setSelectedCardIds] = useState<string[]>([]);
	const [searchTerm, setSearchTerm] = useState('');

	// Watch current vocabulary_card_ids from form
	const currentVocabularyCardIds = watch(cardIdsFieldName) || [];

	// Use the generated mutation hook
	const { mutate: fetchCards, isPending: isLoading } =
		useVocabularyCardControllerGetCardsByDecks({
			mutation: {
				onSuccess: (response) => {
					setCards(response);

					// If there are existing selected cards, use them; otherwise select all cards
					if (currentVocabularyCardIds.length > 0) {
						setSelectedCardIds(currentVocabularyCardIds);
					} else {
						// Select all cards by default
						setSelectedCardIds(response.map((card) => card.id));
					}
				},
				onError: () => {
					setCards([]);
					setSelectedCardIds([]);
				},
			},
		});

	// Fetch cards when modal opens or deck selection changes
	useEffect(() => {
		if (isOpen && selectedDeckIds.length > 0) {
			fetchCards({
				data: {
					deck_ids: selectedDeckIds,
				},
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen, selectedDeckIds]);

	const handleToggleCard = (cardId: string) => {
		setSelectedCardIds((prev) =>
			prev.includes(cardId)
				? prev.filter((id) => id !== cardId)
				: [...prev, cardId],
		);
	};

	const handleToggleAll = () => {
		if (selectedCardIds.length === filteredCards.length) {
			setSelectedCardIds([]);
		} else {
			setSelectedCardIds(filteredCards.map((card) => card.id));
		}
	};

	const handleConfirm = () => {
		setValue(cardIdsFieldName, selectedCardIds, {
			shouldValidate: true,
		});
		onClose();
	};

	const handleCancel = () => {
		// Reset to current form values
		setSelectedCardIds(currentVocabularyCardIds);
		setSearchTerm('');
		onClose();
	};

	// Filter cards by search term
	const filteredCards = useMemo(() => {
		return cards.filter((card) => {
			const searchLower = searchTerm.toLowerCase();
			const sourceText = getSourceText(card);
			const targetText = getTargetText(card);
			const example = getExampleSentence(card);
			return (
				sourceText.toLowerCase().includes(searchLower) ||
				targetText.toLowerCase().includes(searchLower) ||
				example?.toLowerCase().includes(searchLower)
			);
		});
	}, [cards, searchTerm]);

	// Define table columns
	const columns: ExtendedColumnDef<VocabularyCardResponseDto, string[]>[] =
		useMemo(
			() => [
				{
					id: 'select',
					cellId: 'select',
					header: () => (
						<Checkbox
							checked={
								selectedCardIds.length === filteredCards.length &&
								filteredCards.length > 0
							}
							onCheckedChange={handleToggleAll}
						/>
					),
					cell: ({ row }) => (
						<Checkbox
							checked={selectedCardIds.includes(row.original.id)}
							onCheckedChange={() => handleToggleCard(row.original.id)}
							onClick={(e) => e.stopPropagation()}
						/>
					),
					width: 50,
				},
				{
					cellId: 'deck',
					accessorKey: 'deck.name',
					header: t("To'plam"),
					cell: ({ row }) => (
						<span className="font-medium text-sm text-muted-foreground">
							{row.original.decks?.[0]?.name || t('Boshqa')}
						</span>
					),
					width: 150,
				},
				{
					cellId: 'source',
					accessorKey: 'source_lexeme.text',
					header: t("So'z"),
					cell: ({ row }) => (
						<span className="font-medium">{getSourceText(row.original)}</span>
					),
					width: 200,
				},
				{
					cellId: 'target',
					accessorKey: 'target_lexeme.text',
					header: t('Tarjima'),
					cell: ({ row }) => <span>{getTargetText(row.original)}</span>,
					width: 200,
				},
				{
					cellId: 'example',
					accessorKey: 'source_lexeme.examples',
					header: t('Misol'),
					cell: ({ row }) => (
						<span className="text-sm text-muted-foreground italic truncate block max-w-[300px]">
							{getExampleSentence(row.original) || '-'}
						</span>
					),
				},
				{
					cellId: 'type',
					accessorKey: 'source_lexeme.word_type',
					header: t('Tur'),
					cell: ({ row }) => {
						const wordType = getWordType(row.original);
						return wordType ? (
							<Badge variant="secondary" className="text-xs">
								{wordType}
							</Badge>
						) : (
							'-'
						);
					},
					width: 100,
				},
				{
					cellId: 'difficulty',
					accessorKey: 'difficulty_level',
					header: t('Daraja'),
					cell: ({ row }) =>
						row.original.difficulty_level ? (
							<Badge variant="outline" className="text-xs">
								{row.original.difficulty_level}
							</Badge>
						) : (
							'-'
						),
					width: 120,
				},
			],
			[selectedCardIds, filteredCards, t, handleToggleAll, handleToggleCard],
		);

	return (
		<Dialog open={isOpen} onOpenChange={handleCancel}>
			<DialogContent className="max-w-4xl max-h-[90vh]">
				<DialogHeader>
					<DialogTitle>{t("Lug'at so'zlarini tanlash")}</DialogTitle>
					<DialogDescription>
						{t("To'plamlardan so'zlarni tanlang yoki olib tashlang")}
					</DialogDescription>
				</DialogHeader>

				{isLoading ? (
					<div className="flex items-center justify-center py-8">
						<div className="text-muted-foreground">{t('Yuklanmoqda...')}</div>
					</div>
				) : (
					<>
						<div className="space-y-4">
							{/* Search and Select All */}
							<div className="flex items-center gap-3">
								<Input
									placeholder={t("So'zlarni qidirish...")}
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="flex-1"
								/>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={handleToggleAll}
								>
									{selectedCardIds.length === filteredCards.length
										? t('Hammasini olib tashlash')
										: t('Hammasini tanlash')}
								</Button>
								<Badge variant="secondary" className="whitespace-nowrap px-3">
									{selectedCardIds.length} / {filteredCards.length}
								</Badge>
							</div>

							{/* Cards DataTable */}
							<div className="border rounded-md">
								<DataTable
									columns={columns}
									data={filteredCards}
									isLoading={isLoading}
									onRowClick={(row) => handleToggleCard(row.id)}
									empty={{
										title: t("So'zlar topilmadi"),
										subtitle: t("Tanlangan to'plamlarda so'zlar yo'q"),
									}}
								/>
							</div>
						</div>

						<DialogFooter>
							<Button type="button" variant="outline" onClick={handleCancel}>
								{t('Bekor qilish')}
							</Button>
							<Button
								type="button"
								onClick={handleConfirm}
								disabled={selectedCardIds.length === 0}
							>
								{t('Tasdiqlash')} ({selectedCardIds.length} {t("so'z")})
							</Button>
						</DialogFooter>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
};
