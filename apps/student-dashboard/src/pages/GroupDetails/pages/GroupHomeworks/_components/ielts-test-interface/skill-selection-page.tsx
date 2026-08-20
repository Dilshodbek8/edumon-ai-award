import { TestSectionEntitySkillType } from '@esm-front/shared';
import { Badge, Button, Card } from '@esm-front/shared-ui';
import { ArrowLeft, BookOpen, Headphones, Mic, PenTool } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

type SkillType =
	| typeof TestSectionEntitySkillType.READING
	| typeof TestSectionEntitySkillType.LISTENING
	| typeof TestSectionEntitySkillType.WRITING
	| typeof TestSectionEntitySkillType.SPEAKING;

interface SkillSelectionPageProps {
	readonly onSkillSelect: (skillType: SkillType) => void;
}

export function SkillSelectionPage({ onSkillSelect }: SkillSelectionPageProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { homework, enterFullscreen, exitFullscreen } =
		useStudentHomeworkStore();
	const test = homework?.test;
	const sections = test?.sections || [];

	// Handle skill selection with fullscreen
	const handleSkillSelect = (skillType: SkillType) => {
		// Enter fullscreen mode when selecting a skill
		enterFullscreen();
		onSkillSelect(skillType);
	};

	// Group sections by skill type
	const readingSections = sections.filter(
		(s) => s.skill_type === TestSectionEntitySkillType.READING,
	);
	const listeningSections = sections.filter(
		(s) => s.skill_type === TestSectionEntitySkillType.LISTENING,
	);
	const writingSections = sections.filter(
		(s) => s.skill_type === TestSectionEntitySkillType.WRITING,
	);
	const speakingSections = sections.filter(
		(s) => s.skill_type === TestSectionEntitySkillType.SPEAKING,
	);

	// Count questions for each skill
	const countQuestions = (skillSections: typeof sections) => {
		return skillSections.reduce((total, section) => {
			const sectionQuestions =
				section.question_groups?.flatMap((g) => g.questions || []) || [];
			return total + sectionQuestions.length;
		}, 0);
	};

	const readingQuestionCount = countQuestions(readingSections);
	const listeningQuestionCount = countQuestions(listeningSections);
	const writingQuestionCount = countQuestions(writingSections);
	const speakingQuestionCount = countQuestions(speakingSections);

	// Calculate grid columns based on number of skills
	const skillCount = [
		readingSections.length > 0,
		listeningSections.length > 0,
		writingSections.length > 0,
		speakingSections.length > 0,
	].filter(Boolean).length;

	const gridCols =
		skillCount === 4
			? 'md:grid-cols-4'
			: skillCount === 3
				? 'md:grid-cols-3'
				: skillCount === 2
					? 'md:grid-cols-2'
					: 'md:grid-cols-1 max-w-md mx-auto';

	return (
		<Card className="min-h-screen flex flex-col">
			{/* Header */}
			<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 border-b bg-muted/30 px-3 sm:px-6 py-2 sm:py-3">
				<div className="flex items-center gap-2 sm:gap-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => {
							exitFullscreen();
							navigate(-1);
						}}
						className="gap-1 sm:gap-2 px-2 sm:px-3"
					>
						<ArrowLeft className="h-4 w-4" />
						<span className="text-sm">{t('Orqaga')}</span>
					</Button>
					<div className="flex items-center gap-1 sm:gap-2">
						<Badge variant="outline" className="text-xs sm:text-sm">
							IELTS Academic Test
						</Badge>
						<span className="text-muted-foreground text-xs sm:text-sm">
							ID: {homework?.id?.slice(0, 8)}
						</span>
					</div>
				</div>
			</div>

			{/* Skill Selection Content */}
			<div className="flex-1 flex items-center justify-center p-4 sm:p-8">
				<div className="max-w-5xl w-full">
					<div className="text-center mb-6 sm:mb-12">
						<h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 sm:mb-3">
							{t('Select a skill to begin')}
						</h1>
						<p className="text-muted-foreground text-sm sm:text-base md:text-lg">
							{t(
								'This test contains multiple skills. Please choose which skill you would like to complete first.',
							)}
						</p>
					</div>

					<div
						className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-3 sm:gap-6`}
					>
						{/* Reading Skill Card */}
						{readingSections.length > 0 && (
							<Card
								className="p-4 sm:p-8 hover:border-primary transition-all cursor-pointer group"
								onClick={() => handleSkillSelect(TestSectionEntitySkillType.READING)}
							>
								<div className="flex flex-col items-center text-center space-y-2 sm:space-y-4">
									<div className="p-3 sm:p-4 rounded-full bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
										<BookOpen className="h-8 w-8 sm:h-12 sm:w-12" />
									</div>
									<h2 className="text-lg sm:text-2xl font-semibold">{t('Reading')}</h2>
									<div className="space-y-1 sm:space-y-2 text-muted-foreground text-sm sm:text-base">
										<p>
											{readingSections.length}{' '}
											{readingSections.length === 1 ? t('section') : t('sections')}
										</p>
										<p>
											{readingQuestionCount}{' '}
											{readingQuestionCount === 1 ? t('question') : t('questions')}
										</p>
									</div>
									<Button className="mt-2 sm:mt-4" size="default">
										{t('Start Reading')}
									</Button>
								</div>
							</Card>
						)}

						{/* Listening Skill Card */}
						{listeningSections.length > 0 && (
							<Card
								className="p-4 sm:p-8 hover:border-primary transition-all cursor-pointer group"
								onClick={() => handleSkillSelect(TestSectionEntitySkillType.LISTENING)}
							>
								<div className="flex flex-col items-center text-center space-y-2 sm:space-y-4">
									<div className="p-3 sm:p-4 rounded-full bg-green-100 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
										<Headphones className="h-8 w-8 sm:h-12 sm:w-12" />
									</div>
									<h2 className="text-lg sm:text-2xl font-semibold">{t('Listening')}</h2>
									<div className="space-y-1 sm:space-y-2 text-muted-foreground text-sm sm:text-base">
										<p>
											{listeningSections.length}{' '}
											{listeningSections.length === 1 ? t('section') : t('sections')}
										</p>
										<p>
											{listeningQuestionCount}{' '}
											{listeningQuestionCount === 1 ? t('question') : t('questions')}
										</p>
									</div>
									<Button className="mt-2 sm:mt-4" size="default">
										{t('Start Listening')}
									</Button>
								</div>
							</Card>
						)}

						{/* Writing Skill Card */}
						{writingSections.length > 0 && (
							<Card
								className="p-4 sm:p-8 hover:border-primary transition-all cursor-pointer group"
								onClick={() => handleSkillSelect(TestSectionEntitySkillType.WRITING)}
							>
								<div className="flex flex-col items-center text-center space-y-2 sm:space-y-4">
									<div className="p-3 sm:p-4 rounded-full bg-purple-100 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
										<PenTool className="h-8 w-8 sm:h-12 sm:w-12" />
									</div>
									<h2 className="text-lg sm:text-2xl font-semibold">{t('Writing')}</h2>
									<div className="space-y-1 sm:space-y-2 text-muted-foreground text-sm sm:text-base">
										<p>
											{writingSections.length}{' '}
											{writingSections.length === 1 ? t('task') : t('tasks')}
										</p>
										<p>
											{writingSections.map((s, i) => (
												<span key={s.id}>
													{i > 0 && ' + '}
													{s.part_number === 1 ? '150+' : '250+'} words
												</span>
											))}
										</p>
									</div>
									<Button
										className="mt-2 sm:mt-4 bg-purple-600 hover:bg-purple-700"
										size="default"
									>
										{t('Start Writing')}
									</Button>
								</div>
							</Card>
						)}

						{/* Speaking Skill Card */}
						{speakingSections.length > 0 && (
							<Card
								className="p-4 sm:p-8 hover:border-primary transition-all cursor-pointer group"
								onClick={() => handleSkillSelect(TestSectionEntitySkillType.SPEAKING)}
							>
								<div className="flex flex-col items-center text-center space-y-2 sm:space-y-4">
									<div className="p-3 sm:p-4 rounded-full bg-orange-100 text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
										<Mic className="h-8 w-8 sm:h-12 sm:w-12" />
									</div>
									<h2 className="text-lg sm:text-2xl font-semibold">{t('Speaking')}</h2>
									<div className="space-y-1 sm:space-y-2 text-muted-foreground text-sm sm:text-base">
										<p>
											{speakingSections.length}{' '}
											{speakingSections.length === 1 ? t('part') : t('parts')}
										</p>
										<p>
											{speakingQuestionCount}{' '}
											{speakingQuestionCount === 1 ? t('question') : t('questions')}
										</p>
									</div>
									<Button
										className="mt-2 sm:mt-4 bg-orange-600 hover:bg-orange-700"
										size="default"
									>
										{t('Start Speaking')}
									</Button>
								</div>
							</Card>
						)}
					</div>

					<div className="mt-4 sm:mt-8 text-center text-muted-foreground text-xs sm:text-sm">
						<p>
							{t(
								'You can complete the skills in any order. Your progress will be saved.',
							)}
						</p>
					</div>
				</div>
			</div>
		</Card>
	);
}
