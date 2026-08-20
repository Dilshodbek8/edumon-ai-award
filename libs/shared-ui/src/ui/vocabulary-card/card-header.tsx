import type { LanguageResponseDto } from '@esm-front/shared';
import { Button } from '../button';
import { ReactSelect } from '../react-select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible';
import { CREATOR_TYPE_OPTIONS } from '../../constants/vocabulary-options';
import type { OptionType } from '../../types/react-select';
import { useVocabularyContext } from './vocabulary-context';
import { Filter, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

type CreatorTypeValue = 'ADMINISTRATION' | 'CLIENT';

interface CardHeaderProps {
	readonly total: number;
	readonly languages: LanguageResponseDto[];
	readonly sourceLanguage: string;
	readonly targetLanguage: string;
	readonly setSourceLanguage: (lang: string | null) => void;
	readonly setTargetLanguage: (lang: string | null) => void;
	readonly creatorType: CreatorTypeValue;
	readonly setCreatorType: (value: CreatorTypeValue | null) => void;
	readonly deckId?: string;
	readonly setDeckId?: (value: string | null) => void;
	readonly deckOptions?: OptionType[];
	readonly creatorTypeOptions?: OptionType[];
}

export function VocabularyCardHeader({
	total,
	languages,
	sourceLanguage,
	targetLanguage,
	setSourceLanguage,
	setTargetLanguage,
	creatorType,
	setCreatorType,
	deckId,
	setDeckId,
	deckOptions = [],
	creatorTypeOptions,
}: CardHeaderProps) {
	const { t, i18n } = useTranslation();
	const { onAddCards } = useVocabularyContext();
	const [filtersOpen, setFiltersOpen] = useState(
		!!(sourceLanguage || targetLanguage || deckId || creatorType),
	);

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

	const activeFilterCount = useMemo(() => {
		let count = 0;
		if (sourceLanguage) count++;
		if (targetLanguage) count++;
		if (deckId) count++;
		if (creatorType) count++;
		return count;
	}, [sourceLanguage, targetLanguage, deckId, creatorType]);

	const clearAllFilters = () => {
		setSourceLanguage(null);
		setTargetLanguage(null);
		setDeckId?.(null);
	};

	return (
		<div className="rounded-xl border px-4 py-4">
			<div className="flex items-center justify-between gap-4">
				<div className="flex items-center gap-2 flex-wrap">
					<h1 className="text-lg font-medium md:text-xl">
						{t("Lug'at kartochkalari")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 text-xs font-medium text-primary md:text-sm"
						aria-live="polite"
					>
						{total ? `${total} ${t('ta kartochka')}` : `${t('Mavjud emas')}`}
					</span>
				</div>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => setFiltersOpen((prev) => !prev)}
						className="shrink-0 gap-2"
					>
						<Filter className="h-4 w-4" />
						{t('Filter')}
						{activeFilterCount > 0 && (
							<span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
								{activeFilterCount}
							</span>
						)}
					</Button>
					<Button
						onClick={() => onAddCards?.()}
						icon={<Plus className="h-5 w-5" />}
						className="shrink-0"
					>
						{t("Kartochka qo'shish")}
					</Button>
				</div>
			</div>

			<Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
				<CollapsibleContent>
					<div className="mt-3 border-t pt-3">
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
							<div className="space-y-1">
								<label className="text-xs font-medium text-muted-foreground">
									{t('Manba tili')}
								</label>
								<ReactSelect
									value={sourceLanguage || undefined}
									onChange={(val) => setSourceLanguage((val as string) || null)}
									options={languageOptions}
									placeholder={t('Tanlang')}
									isClearable
								/>
							</div>
							<div className="space-y-1">
								<label className="text-xs font-medium text-muted-foreground">
									{t('Maqsad tili')}
								</label>
								<ReactSelect
									value={targetLanguage || undefined}
									onChange={(val) => setTargetLanguage((val as string) || null)}
									options={languageOptions}
									placeholder={t('Tanlang')}
									isClearable
								/>
							</div>
							<div className="space-y-1">
								<label className="text-xs font-medium text-muted-foreground">
									{t('Manba')}
								</label>
								<ReactSelect
									options={creatorTypeOptions || CREATOR_TYPE_OPTIONS}
									value={creatorType || undefined}
									onChange={(value) => {
										setCreatorType((value as CreatorTypeValue) || null);
										setDeckId?.(null);
									}}
									placeholder={t('Tanlang')}
									isClearable
								/>
							</div>
							<div className="space-y-1">
								<label className="text-xs font-medium text-muted-foreground">
									{t("To'plam")}
								</label>
								<ReactSelect
									options={deckOptions}
									value={deckId || undefined}
									onChange={(value) => {
										setDeckId?.((value as string) || null);
									}}
									placeholder={t('Tanlang')}
									isClearable
									isSearchable
								/>
							</div>
						</div>
						{activeFilterCount > 0 && (
							<div className="mt-3 flex justify-end">
								<Button
									variant="ghost"
									size="sm"
									onClick={clearAllFilters}
									className="gap-1.5 text-muted-foreground hover:text-foreground"
								>
									<X className="h-3.5 w-3.5" />
									{t('Tozalash')}
								</Button>
							</div>
						)}
					</div>
				</CollapsibleContent>
			</Collapsible>
		</div>
	);
}
