import {
	useDeckControllerGetResource,
	useLanguageControllerFindAll,
	type DeckResponseDto,
	type LanguageResponseDto,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import {
	Button,
	Form,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
	VocabularyProvider,
	ManualCreateTab,
	AICreateTab,
} from '@esm-front/shared-ui';
import {
	batchCardFormSchema,
	type BatchCardFormSchemaType,
} from '@esm-front/shared/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Bot, PenLine } from 'lucide-react';
import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../../../store/useUserDataStore';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';

type TabValue = 'manual' | 'ai';

interface VocabularyCardCreateProps {
	courseId: string;
	onBack: () => void;
}

export default function VocabularyCardCreate({
	courseId,
	onBack,
}: VocabularyCardCreateProps) {
	const { t } = useTranslation();
	const [createTab, setCreateTab] = useQueryState('createTab', parseAsString);
	const { userData } = useUserStore();
	const { course } = useSingleCourseStore();
	const subjectLanguageCode = course?.subject?.language_code || '';

	const currentTab = (createTab as TabValue) || 'manual';

	// Get languages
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

	// Get decks (only CLIENT decks for this branch, no pagination for select)
	const { data: decksResponse } = useDeckControllerGetResource<
		APIResponse<DeckResponseDto>
	>(
		{
			org_id: userData?.active_org_id as string,
			branch_id: userData?.active_branch_id as string,
			creator_type: 'CLIENT',
			pageable: false,
		},
		{
			query: {
				enabled: !!userData?.active_org_id && !!userData?.active_branch_id,
				queryKey: [
					'/api/vocabulary-deck',
					userData?.active_branch_id,
					'CLIENT',
					'all',
				],
			},
		},
	);

	const decks = (decksResponse?.data || []).filter(
		(d: DeckResponseDto) => d.creator_type === 'CLIENT',
	);

	const form = useForm<BatchCardFormSchemaType>({
		resolver: zodResolver(batchCardFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			deck_id: '',
			source_language_code: subjectLanguageCode,
			target_language_code: '',
			cards: [
				{
					source_text: '',
					target_text: '',
					source_pronunciation: '',
					target_pronunciation: '',
					word_type: '',
					source_definition: '',
					target_definition: '',
					examples: [],
					source_audio: undefined,
					target_audio: undefined,
					image: undefined,
				},
			],
			// AI generation fields
			ai_topic: '',
			ai_words: [],
			ai_count: 10,
			ai_with_voice: true,
			ai_with_image: true,
			ai_with_definition: true,
		},
	});

	// Auto-set source language from subject when course data loads
	useEffect(() => {
		if (subjectLanguageCode && !form.getValues('source_language_code')) {
			form.setValue('source_language_code', subjectLanguageCode);
		}
	}, [subjectLanguageCode, form]);

	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'cards',
	});

	if (!userData) return null;

	return (
		<VocabularyProvider
			creatorType="CLIENT"
			userData={userData}
			onBatchCreateSuccess={onBack}
			deckCreateUrl={`/learning-hub/courses/${courseId}?tab=vocabulary&vocabTab=decks`}
		>
			<Wrapper className="flex h-full flex-col overflow-hidden">
				{/* Fixed Header */}
				<div className="flex-shrink-0 pb-4">
					<div className="mb-6 flex items-center gap-4">
						<Button
							variant="outline"
							size="icon"
							onClick={onBack}
							className="h-10 w-10"
						>
							<ArrowLeft className="h-5 w-5" />
						</Button>
						<div>
							<h1 className="text-xl font-semibold">
								{t("Lug'at kartochkalarini qo'shish")}
							</h1>
							<p className="text-sm text-muted-foreground">
								{t("Bir nechta kartochkalarni bir vaqtda qo'shing")}
							</p>
						</div>
					</div>

					<Form {...form}>
						<Tabs
							defaultValue={currentTab}
							value={currentTab}
							onValueChange={(value) => setCreateTab(value)}
						>
							<TabsList className="grid w-full grid-cols-2">
								<TabsTrigger value="manual" className="gap-2">
									<PenLine className="h-4 w-4" />
									{t("Qo'lda yaratish")}
								</TabsTrigger>
								<TabsTrigger value="ai" className="gap-2">
									<Bot className="h-4 w-4" />
									{t('AI orqali yaratish')}
								</TabsTrigger>
							</TabsList>
						</Tabs>
					</Form>
				</div>

				{/* Content Area */}
				<div className="flex-1 overflow-hidden">
					<Form {...form}>
						<Tabs value={currentTab} className="flex h-full flex-col">
							<TabsContent value="manual" className="mt-0 flex-1 overflow-hidden">
								<ManualCreateTab
									languages={languages}
									decks={decks}
									fields={fields}
									append={append}
									remove={remove}
								/>
							</TabsContent>

							<TabsContent value="ai" className="mt-0 flex-1 overflow-hidden">
								<AICreateTab
									languages={languages}
									decks={decks}
									fields={fields}
									append={append}
									remove={remove}
								/>
							</TabsContent>
						</Tabs>
					</Form>
				</div>
			</Wrapper>
		</VocabularyProvider>
	);
}
