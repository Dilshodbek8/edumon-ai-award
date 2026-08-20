import {
	useMultilingualCardControllerGetCardsByLanguagePair,
	useLanguageControllerFindAll,
	useDeckControllerGetResource,
	type MultilingualCardResponseDto,
	type LanguageResponseDto,
	type DeckResponseDto,
	type LanguageCode,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import { useCreateSelectOptions, usePagination } from '@esm-front/shared/hooks';
import {
	Form,
	Pagination,
	Wrapper,
	VocabularyProvider,
	VocabularyCardHeader,
	CardTable,
	CardDrawer,
} from '@esm-front/shared-ui';
import {
	multilingualCardFormSchema,
	type MultilingualCardFormSchemaType,
} from '@esm-front/shared/schema';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';

const creatorTypeParser = parseAsStringLiteral([
	'ADMINISTRATION',
	'CLIENT',
] as const).withDefault('CLIENT');

interface CourseMultilingualCardsProps {
	courseId: string;
	subjectId?: string;
	onAddCards: () => void;
}

export default function CourseMultilingualCards({
	courseId,
	subjectId,
	onAddCards,
}: CourseMultilingualCardsProps) {
	const { take, page } = usePagination();
	const { userData } = useUserStore();
	const [open, setOpen] = useState(false);
	const { t } = useTranslation();

	const [sourceLanguage, setSourceLanguage] = useQueryState(
		'source_lang',
		parseAsString.withDefault(''),
	);
	const [targetLanguage, setTargetLanguage] = useQueryState(
		'target_lang',
		parseAsString.withDefault(''),
	);
	const [creatorType, setCreatorType] = useQueryState(
		'creator_type',
		creatorTypeParser,
	);
	const [deckId, setDeckId] = useQueryState(
		'deck_id',
		parseAsString.withDefault(''),
	);
	const [cardId, setCardId] = useQueryState('id', parseAsString.withDefault(''));

	const form = useForm<MultilingualCardFormSchemaType>({
		resolver: zodResolver(multilingualCardFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			source_language_code: '',
			target_language_code: '',
			source_text: '',
			target_text: '',
			source_pronunciation: '',
			target_pronunciation: '',
			word_type: '',
			cefr_level: undefined,
			source_definition: '',
			target_definition: '',
			examples: [],
			tags: [],
			deck_id: '',
		},
	});

	const { data: languagesResponse } = useLanguageControllerFindAll<
		LanguageResponseDto[]
	>({
		query: {
			queryKey: ['/api/vocabulary/languages'],
		},
	});

	const languages = Array.isArray(languagesResponse)
		? languagesResponse
		: (languagesResponse as unknown as { data?: LanguageResponseDto[] })?.data ||
			[];

	const { data: decksResponse } = useDeckControllerGetResource<
		APIResponse<DeckResponseDto>
	>(
		{
			org_id: userData?.active_org_id as string,
			branch_id: userData?.active_branch_id,
			creator_type: creatorType || undefined,
			subject_id: subjectId || undefined,
			pageable: false,
		} as Parameters<typeof useDeckControllerGetResource>[0],
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: [
					'/api/vocabulary-deck',
					userData?.active_org_id,
					userData?.active_branch_id,
					creatorType,
					subjectId,
					'all',
				],
			},
		},
	);

	const decks = decksResponse?.data || [];
	const deckOptions = useCreateSelectOptions(decks, {
		labelKey: 'name',
		valueKey: 'id',
	});
	const editableDeckIds = (decks as DeckResponseDto[]).map((d) => d.id);

	const queryOptions = {
		source_language_code: (sourceLanguage || undefined) as
			| LanguageCode
			| undefined,
		target_language_code: (targetLanguage || undefined) as
			| LanguageCode
			| undefined,
		page: String(page),
		take: String(take),
		...(!deckId && { creator_type: creatorType || undefined }),
		branch_id: userData?.active_branch_id,
		deck_id: deckId || undefined,
	};

	const {
		data: cardsResponse,
		isLoading,
		isFetching,
	} = useMultilingualCardControllerGetCardsByLanguagePair<{
		data: MultilingualCardResponseDto[];
		meta: { total: number };
	}>(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: [
				'/api/vocabulary/multilingual-cards',
				removeFalseFields(queryOptions),
			],
		},
	});

	const cards =
		cardsResponse?.data || (Array.isArray(cardsResponse) ? cardsResponse : []);
	const total = cardsResponse?.meta?.total ?? cards.length;

	if (!userData) return null;

	return (
		<VocabularyProvider
			creatorType="CLIENT"
			userData={userData}
			onAddCards={onAddCards}
			deckCreateUrl={`/learning-hub/courses/${courseId}?tab=vocabulary&vocabTab=decks`}
		>
			<Form {...form}>
				<Wrapper>
					<VocabularyCardHeader
						total={total}
						languages={languages}
						sourceLanguage={sourceLanguage}
						targetLanguage={targetLanguage}
						setSourceLanguage={setSourceLanguage}
						setTargetLanguage={setTargetLanguage}
						creatorType={creatorType}
						setCreatorType={setCreatorType}
						deckId={deckId}
						setDeckId={setDeckId}
						deckOptions={deckOptions}
					/>
					<CardTable
						setOpen={setOpen}
						setCardId={setCardId}
						isLoading={isLoading || isFetching}
						data={cards}
						editableDeckIds={editableDeckIds}
						deckOptions={deckOptions}
					/>
					<Pagination total={total} />
					<CardDrawer
						open={open}
						setOpen={setOpen}
						languages={languages}
						cardId={cardId}
						setCardId={setCardId}
					/>
				</Wrapper>
			</Form>
		</VocabularyProvider>
	);
}
