import {
	useMultilingualCardControllerGetCardsByLanguagePair,
	useLanguageControllerFindAll,
	useDeckControllerGetResource,
	useDeckControllerGetDecksTree,
	useSubjectControllerFindAll,
	type MultilingualCardResponseDto,
	type LanguageResponseDto,
	type DeckResponseDto,
	type LanguageCode,
	type SubjectResponseDto,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import { useCreateSelectOptions, usePagination } from '@esm-front/shared/hooks';
import {
	DeckDrawer,
	DeckHeader,
	DeckTreeTable,
	DynamicBreadcrumbs,
	Form,
	Pagination,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
	VocabularyProvider,
	VocabularyCardHeader,
	CardTable,
	CardDrawer,
} from '@esm-front/shared-ui';
import {
	multilingualCardFormSchema,
	deckFormSchema,
	type MultilingualCardFormSchemaType,
	type DeckFormSchemaType,
} from '@esm-front/shared/schema';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../store/useUserDataStore';

const creatorTypeParser = parseAsStringLiteral([
	'ADMINISTRATION',
	'CLIENT',
] as const).withDefault('ADMINISTRATION');

function AdminVocabularyDecks() {
	const { userData } = useUserStore();
	const [open, setOpen] = useState(false);
	const { take, page } = usePagination();

	const abortControllerRef = useRef<AbortController | null>(null);

	const { t } = useTranslation();

	const adminCreatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Administratsiya') },
			{ value: 'CLIENT', label: t('Filiallar') },
		],
		[t],
	);

	const form = useForm<DeckFormSchemaType>({
		resolver: zodResolver(deckFormSchema(t, 'ADMINISTRATION')),
		mode: 'onChange',
		defaultValues: {
			name: '',
			description: '',
			course_id: undefined,
			branches: userData?.active_branch_id ? [userData.active_branch_id] : [],
			subject_id: undefined,
			parent_deck_id: undefined,
		},
	});

	// URL state with nuqs
	const [searchTerm, setSearchTerm] = useQueryState(
		'search',
		parseAsString.withDefault(''),
	);
	const [creatorType, setCreatorType] = useQueryState(
		'creator_type',
		creatorTypeParser,
	);
	const [subjectId, setSubjectId] = useQueryState('subject_id', parseAsString);

	const deferredQuery = useDeferredValue(searchTerm);

	const { data: subjects } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(undefined, { query: { enabled: true, queryKey: ['subject'] } });

	const subjectOptions = useCreateSelectOptions(subjects, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const queryOptions = {
		search: deferredQuery || undefined,
		creator_type: creatorType || undefined,
		subject_id: subjectId || undefined,
		page: String(page),
		take: String(take),
	};

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take, abortControllerRef, creatorType]);

	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	const { data: treeResponse, isLoading: deckLoadingState } =
		useDeckControllerGetDecksTree<APIResponse<DeckResponseDto>>(queryOptions, {
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['/api/vocabulary-deck/tree', removeFalseFields(queryOptions)],
			},
		});

	const treeData = treeResponse?.data;
	const total = treeResponse?.meta?.total ?? 0;

	return (
		<Form {...form}>
			<Wrapper>
				<DeckHeader
					setOpen={setOpen}
					total={total}
					setSearchTerm={setSearchTerm}
					creatorType={creatorType}
					setCreatorType={setCreatorType}
					subjectId={subjectId}
					onSubjectChange={(value) => setSubjectId(value || null)}
					subjectOptions={subjectOptions}
					creatorTypeOptions={adminCreatorTypeOptions}
				/>
				<DeckTreeTable
					setOpen={setOpen}
					isLoading={deckLoadingState}
					data={treeData}
				/>
				<Pagination total={total} />
				<DeckDrawer open={open} setOpen={setOpen} />
			</Wrapper>
		</Form>
	);
}

function AdminVocabularyCards() {
	const { take, page } = usePagination();
	const [open, setOpen] = useState(false);
	const { t } = useTranslation();

	const adminCreatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Administratsiya') },
			{ value: 'CLIENT', label: t('Filiallar') },
		],
		[t],
	);

	// URL state with nuqs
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

	// Get languages for filters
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

	// Get all decks for filter dropdown
	const { data: decksResponse } = useDeckControllerGetResource<
		APIResponse<DeckResponseDto>
	>(
		{
			creator_type: creatorType || undefined,
			pageable: false,
		} as Parameters<typeof useDeckControllerGetResource>[0],
		{
			query: {
				queryKey: ['/api/vocabulary-deck', creatorType, 'all'],
			},
		},
	);

	const decks = decksResponse?.data || [];
	const deckOptions = useCreateSelectOptions(decks, {
		labelKey: 'name',
		valueKey: 'id',
	});
	const editableDeckIds = (decks as DeckResponseDto[]).map((d) => d.id);

	// Query options for fetching cards
	const queryOptions = {
		source_language_code: (sourceLanguage || undefined) as
			| LanguageCode
			| undefined,
		target_language_code: (targetLanguage || undefined) as
			| LanguageCode
			| undefined,
		page: String(page),
		take: String(take),
		creator_type: creatorType || undefined,
		deck_id: deckId || undefined,
	};

	// Fetch cards using GET query
	const { data: cardsResponse, isLoading } =
		useMultilingualCardControllerGetCardsByLanguagePair<{
			data: MultilingualCardResponseDto[];
			meta: { total: number };
		}>(queryOptions, {
			query: {
				queryKey: [
					'/api/vocabulary/multilingual-cards',
					removeFalseFields(queryOptions),
				],
			},
		});

	const cards =
		cardsResponse?.data || (Array.isArray(cardsResponse) ? cardsResponse : []);
	const total = cardsResponse?.meta?.total ?? cards.length;

	return (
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
					creatorTypeOptions={adminCreatorTypeOptions}
				/>
				<CardTable
					setOpen={setOpen}
					setCardId={setCardId}
					isLoading={isLoading}
					data={cards}
					editableDeckIds={editableDeckIds}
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
	);
}

export default function VocabularyCardsPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const navigate = useNavigate();
	const [currentTab, setCurrentTab] = useQueryState('tab', parseAsString);
	const [, setDeckId] = useQueryState('deck_id', parseAsString.withDefault(''));

	if (!userData) return null;

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/vocabulary-cards',
							title: t("Lug'at kartochkalari"),
						},
					]}
				/>
			</div>
			<VocabularyProvider
				creatorType="ADMINISTRATION"
				userData={userData}
				onAddCards={() => navigate('/vocabulary-cards/create')}
				deckCreateUrl="/vocabulary-cards"
				onViewDeckCards={(deckId) => {
					setCurrentTab('cards');
					setDeckId(deckId);
				}}
				courseCreateUrl="/courses"
				branchCreateUrl="/branches"
			>
				<Tabs
					defaultValue={currentTab || 'decks'}
					value={currentTab || 'decks'}
					onValueChange={(value) => setCurrentTab(value)}
				>
					<TabsList className="mx-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
						<TabsTrigger value="decks">{t("To'plamlar")}</TabsTrigger>
						<TabsTrigger value="cards">{t('Kartochkalar')}</TabsTrigger>
					</TabsList>
					<TabsContent value="decks">
						<AdminVocabularyDecks />
					</TabsContent>
					<TabsContent value="cards">
						<AdminVocabularyCards />
					</TabsContent>
				</Tabs>
			</VocabularyProvider>
		</>
	);
}
