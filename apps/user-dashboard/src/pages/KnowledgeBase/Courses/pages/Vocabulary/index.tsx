import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	VocabularyProvider,
} from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';
import CourseVocabularyDecks from './course-vocabulary-decks';
import CourseMultilingualCards from './course-multilingual-cards';
import VocabularySettings from './vocabulary-settings';
import VocabularyCardCreate from './vocabulary-card-create';

type VocabTabValue = 'decks' | 'cards' | 'settings';

interface CourseVocabularyProps {
	courseId: string;
	subjectId?: string;
}

export default function CourseVocabulary({
	courseId,
	subjectId,
}: CourseVocabularyProps) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [currentTab, setCurrentTab] = useQueryState('vocabTab', parseAsString);
	const [vocabView, setVocabView] = useQueryState('vocabView', parseAsString);
	const [, setDeckId] = useQueryState('deck_id', parseAsString.withDefault(''));

	if (!userData) return null;

	if (vocabView === 'create') {
		return (
			<VocabularyCardCreate
				courseId={courseId}
				onBack={() => {
					setVocabView(null);
					setCurrentTab('cards');
				}}
			/>
		);
	}

	return (
		<Tabs
			defaultValue={(currentTab as VocabTabValue) || 'decks'}
			value={(currentTab as VocabTabValue) || 'decks'}
			onValueChange={(value) => setCurrentTab(value)}
		>
			<TabsList className="m-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
				<TabsTrigger value="decks">{t("Lug'at to'plamlari")}</TabsTrigger>
				<TabsTrigger value="cards">{t("Lug'at kartochkalari")}</TabsTrigger>
				<TabsTrigger value="settings">{t('Sozlamalar')}</TabsTrigger>
			</TabsList>
			<TabsContent value="decks">
				<VocabularyProvider
					creatorType="CLIENT"
					userData={userData}
					onViewDeckCards={(deckId) => {
						setCurrentTab('cards');
						setDeckId(deckId);
					}}
					courseCreateUrl="/learning-hub?current=courses"
					branchCreateUrl="/branches"
					deckCreateUrl={`/learning-hub/courses/${courseId}?tab=vocabulary&vocabTab=decks`}
					coursePreset={{ course_id: courseId, subject_id: subjectId }}
				>
					<CourseVocabularyDecks courseId={courseId} subjectId={subjectId} />
				</VocabularyProvider>
			</TabsContent>
			<TabsContent value="cards">
				<CourseMultilingualCards
					courseId={courseId}
					subjectId={subjectId}
					onAddCards={() => setVocabView('create')}
				/>
			</TabsContent>
			<TabsContent value="settings">
				<VocabularySettings />
			</TabsContent>
		</Tabs>
	);
}
