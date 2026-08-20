import { useState, useEffect, type FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDeckControllerGetResource } from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Button,
	Badge,
	Checkbox,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import useUserStore from '../../store/useUserDataStore';
import { VocabularyCardSelectionModal } from './vocabulary-card-selection-modal';

interface DeckType {
	id: string;
	name: string;
	description?: string;
	course_id?: string;
	_count?: {
		vocabulary_cards: number;
	};
}

interface Props {
	readonly cardIdsFieldName: string;
	readonly selectedDeckIdsFieldName: string;
	readonly courseId?: string;
	readonly isRequired?: boolean;
}

export const VocabularyDeckSelector: FC<Props> = ({
	cardIdsFieldName,
	selectedDeckIdsFieldName,
	courseId,
	isRequired = false,
}) => {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const { watch, setValue, control } = useFormContext();

	const cardIds = watch(cardIdsFieldName) || [];
	const formSelectedDeckIds = watch(selectedDeckIdsFieldName) || [];

	const [selectedDeckIds, setSelectedDeckIds] =
		useState<string[]>(formSelectedDeckIds);
	const [isModalOpen, setIsModalOpen] = useState(false);

	useEffect(() => {
		if (formSelectedDeckIds.length > 0) {
			setSelectedDeckIds(formSelectedDeckIds);
		}
	}, [formSelectedDeckIds]);

	const branchId = userData?.active_branch_id;

	const { data, isLoading } = useDeckControllerGetResource<
		APIResponse<DeckType>
	>(
		{
			course_id: courseId,
			branch_id: branchId,
			page: '0',
			take: '100',
		},
		{
			query: {
				enabled: !!branchId,
			},
		},
	);

	const handleDeckToggle = (deckId: string) => {
		setSelectedDeckIds((prev) => {
			const newSelection = prev.includes(deckId)
				? prev.filter((id) => id !== deckId)
				: [...prev, deckId];

			setValue(selectedDeckIdsFieldName, newSelection);

			return newSelection;
		});
	};

	return (
		<>
			<div className="space-y-4">
				<FormField
					control={control}
					name={cardIdsFieldName}
					render={() => (
						<FormItem className="w-full space-y-1">
							<FormLabel isRequired={isRequired}>{t("Lug'at to'plamlari")}</FormLabel>
							<FormControl>
								<div className="space-y-2">
									{isLoading ? (
										<div className="text-sm text-muted-foreground">
											{t('Yuklanmoqda...')}
										</div>
									) : data?.data && data.data.length > 0 ? (
										<>
											<div className="border rounded-md p-4 space-y-3 max-h-60 overflow-y-auto">
												{data.data.map((deck) => (
													<div key={deck.id} className="flex items-center space-x-2">
														<Checkbox
															id={`deck-${deck.id}`}
															checked={selectedDeckIds.includes(deck.id)}
															onCheckedChange={() => handleDeckToggle(deck.id)}
														/>
														<label
															htmlFor={`deck-${deck.id}`}
															className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
														>
															{deck.name}
															<span className="text-muted-foreground ml-2">
																(
																{(
																	deck._count as {
																		deck_cards?: number;
																		vocabulary_cards?: number;
																	}
																)?.deck_cards ??
																	(deck._count as { vocabulary_cards?: number })
																		?.vocabulary_cards ??
																	0}{' '}
																{t("so'z")})
															</span>
														</label>
													</div>
												))}
											</div>

											{selectedDeckIds.length > 0 && (
												<div className="flex items-center gap-2 flex-wrap">
													<Button
														type="button"
														variant="outline"
														size="sm"
														onClick={() => setIsModalOpen(true)}
													>
														{t("So'zlarni ko'rish va tanlash")}
													</Button>
													{cardIds.length > 0 && (
														<Badge variant="secondary">
															{cardIds.length} {t("so'z tanlandi")}
														</Badge>
													)}
												</div>
											)}
										</>
									) : (
										<div className="bg-muted p-4 text-center rounded-md">
											<span className="text-muted-foreground text-sm">
												{t('Malumotlar topilmadi')}
											</span>
										</div>
									)}
								</div>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			{/* Vocabulary Card Selection Modal */}
			<VocabularyCardSelectionModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				selectedDeckIds={selectedDeckIds}
				cardIdsFieldName={cardIdsFieldName}
			/>
		</>
	);
};
