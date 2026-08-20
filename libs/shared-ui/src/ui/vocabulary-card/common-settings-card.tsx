import type { DeckResponseDto, LanguageResponseDto } from '@esm-front/shared';
import { Card, CardContent } from '../card';
import { ReactSelect } from '../react-select';
import { TreeSelect } from '../tree-select';
import { buildHierarchyNodes } from '../../lib/build-hierarchy-nodes';
import { CEFR_LEVEL_OPTIONS } from '../../constants/vocabulary-options';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '../form';
import { HintCoverInfo } from '../hint-cover';
import type { BatchCardFormSchemaType } from '@esm-front/shared/schema';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { Layers } from 'lucide-react';
import { useVocabularyContext } from './vocabulary-context';

interface CommonSettingsCardProps {
	languages: LanguageResponseDto[];
	decks: DeckResponseDto[];
}

export function CommonSettingsCard({
	languages,
	decks,
}: CommonSettingsCardProps) {
	const { t, i18n } = useTranslation();
	const { control } = useFormContext<BatchCardFormSchemaType>();
	const { deckCreateUrl } = useVocabularyContext();

	const languageOptions = languages.map((lang) => {
		const name =
			i18n.language === 'ru'
				? lang.name_ru
				: i18n.language === 'en'
					? lang.name_en
					: lang.name_uz;
		return {
			value: lang.code,
			label: `${name} (${lang.code.toUpperCase()})`,
		};
	});

	// Decks nest via parent_deck_id, so show the hierarchy: a flat list rendered
	// a child deck with no indication of the deck it belongs to.
	const deckNodes = useMemo(
		() =>
			buildHierarchyNodes(decks, {
				getParentId: (deck) => deck.parent_deck_id,
				getMeta: (deck) => {
					const count = (deck._count as { deck_cards?: number } | undefined)
						?.deck_cards;
					return count ? `${count} ${t('ta karta')}` : undefined;
				},
				icon: Layers,
			}),
		[decks, t],
	);

	return (
		<Card>
			<CardContent className="pt-6">
				<div className="grid gap-4 md:grid-cols-4">
					<FormField
						control={control}
						name="deck_id"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("To'plam")} *</FormLabel>
								<FormControl>
									<TreeSelect
										data={deckNodes}
										value={field.value || undefined}
										onChange={(value) => field.onChange(value ?? '')}
										placeholder={t("To'plamni tanlang")}
										footer={
											deckCreateUrl ? (
												<div className="border-t p-1">
													<a
														href={deckCreateUrl}
														className="block rounded-sm px-2 py-1.5 text-sm text-primary hover:bg-accent"
													>
														+ {t("Yangi to'plam yaratish")}
													</a>
												</div>
											) : null
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="source_language_code"
						render={({ field }) => (
							<FormItem>
								<FormLabel className="flex items-center gap-1">
									{t('Manba tili')} *
									<HintCoverInfo
										suggestText={t(
											"Manba tili - bu so'zning asl tili, masalan ingliz tilida so'z o'rganayotgan bo'lsangiz ingliz tilini tanlang",
										)}
									/>
								</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										onChange={field.onChange}
										options={languageOptions}
										placeholder={t('Tilni tanlang')}
										isClearable
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="target_language_code"
						render={({ field }) => (
							<FormItem>
								<FormLabel className="flex items-center gap-1">
									{t('Maqsad tili')} *
									<HintCoverInfo
										suggestText={t(
											"Maqsad tili - bu so'zning tarjima qilinadigan tili, masalan o'zbek tilida tarjima ko'rmoqchi bo'lsangiz o'zbek tilini tanlang",
										)}
									/>
								</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										onChange={field.onChange}
										options={languageOptions}
										placeholder={t('Tilni tanlang')}
										isClearable
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name="cefr_level"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('CEFR daraja')}</FormLabel>
								<FormControl>
									<ReactSelect
										value={field.value}
										onChange={field.onChange}
										options={CEFR_LEVEL_OPTIONS}
										placeholder={t('Darajani tanlang')}
										isClearable
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</CardContent>
		</Card>
	);
}
