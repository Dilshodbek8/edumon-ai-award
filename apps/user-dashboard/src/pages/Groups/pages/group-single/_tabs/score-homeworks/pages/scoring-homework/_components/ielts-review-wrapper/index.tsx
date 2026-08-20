import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkResultResponseDto,
	TestResponseDto,
	TestSectionEntity,
} from '@esm-front/shared';
import {
	Card,
	IELTSListeningReview,
	IELTSReadingReview,
	IELTSSpeakingReview,
	IELTSWritingReview,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import { FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	getSkillIcon,
	getSkillLabel,
	type SectionScoreData,
	type SkillType,
} from '../../types';
import { IELTSResultsSummary } from './ielts-results-summary';

interface IELTSReviewWrapperProps {
	result: StudentHomeworkResultResponseDto;
	test: TestResponseDto;
	onScoreSubmit: (
		score: number,
		feedback: string,
		sectionScores?: Record<string, SectionScoreData>,
		skillScores?: Record<
			string,
			number | Record<string, { score: number; feedback?: string }>
		>,
	) => Promise<void>;
	isSubmitting?: boolean;
}

export function IELTSReviewWrapper({
	result,
	test,
	onScoreSubmit,
	isSubmitting = false,
}: IELTSReviewWrapperProps) {
	const { t } = useTranslation();
	const [activeSkill, setActiveSkill] = useState<SkillType>('RESULTS');

	const studentAnswers = result.student_answers || [];
	const studentHomework = result.student_homework;
	const homework = studentHomework?.homework as
		| {
				selected_section_ids?: string[];
		  }
		| undefined;

	// Build student answers map
	const studentAnswersMap = useMemo(() => {
		const answersMap = new Map<string, StudentAnswerWithQuestionDto>();
		studentAnswers.forEach((answer) => {
			if (answer.test_question_id) {
				answersMap.set(answer.test_question_id, answer);
			}
		});
		return answersMap;
	}, [studentAnswers]);

	// Filter sections to only those selected for this homework
	const selectedSections = useMemo(() => {
		const selectedIds = homework?.selected_section_ids;
		if (!selectedIds || selectedIds.length === 0) {
			// If no selected sections, return all sections
			return test?.sections || [];
		}
		return (test?.sections || []).filter((section) =>
			selectedIds.includes(section.id),
		);
	}, [test?.sections, homework?.selected_section_ids]);

	// Get available skills from selected sections
	const availableSkills = useMemo(() => {
		const skills = new Set<SkillType>();
		selectedSections.forEach((section) => {
			if (section.skill_type) {
				skills.add(section.skill_type as SkillType);
			}
		});
		return Array.from(skills);
	}, [selectedSections]);

	// Get sections for each skill (from selected sections only)
	const sectionsBySkill = useMemo(() => {
		const sectionsResult: Record<string, TestSectionEntity[]> = {};
		selectedSections.forEach((section) => {
			const skill = section.skill_type || 'OTHER';
			if (!sectionsResult[skill]) {
				sectionsResult[skill] = [];
			}
			sectionsResult[skill]!.push(section);
		});
		return sectionsResult;
	}, [selectedSections]);

	// Calculate scores per skill (from selected sections only)
	const skillScores = useMemo(() => {
		const scores: Record<string, { correct: number; total: number }> = {};

		selectedSections.forEach((section) => {
			const skill = section.skill_type || 'OTHER';
			if (!scores[skill]) {
				scores[skill] = { correct: 0, total: 0 };
			}

			section.question_groups?.forEach((group) => {
				group.questions?.forEach((question: { id: string }) => {
					scores[skill]!.total++;
					const answer = studentAnswersMap.get(question.id);
					if (answer?.is_correct) {
						scores[skill]!.correct++;
					}
				});
			});
		});

		return scores;
	}, [selectedSections, studentAnswersMap]);

	if (!test) {
		return (
			<Card className="p-8">
				<div className="text-center text-muted-foreground">
					{t('No test data available')}
				</div>
			</Card>
		);
	}

	return (
		<div className="space-y-4">
			{/* Skill tabs */}
			<Tabs
				value={activeSkill}
				onValueChange={(v) => setActiveSkill(v as SkillType)}
			>
				<TabsList
					className="grid w-full"
					style={{
						gridTemplateColumns: `repeat(${availableSkills.length + 1}, 1fr)`,
					}}
				>
					<TabsTrigger value="RESULTS" className="gap-2">
						<FileText className="h-4 w-4" />
						{t('Summary')}
					</TabsTrigger>
					{availableSkills.map((skill) => (
						<TabsTrigger key={skill} value={skill} className="gap-2">
							{getSkillIcon(skill)}
							{getSkillLabel(skill, t)}
							{skill !== 'WRITING' && skill !== 'SPEAKING' && skillScores[skill] && (
								<span className="text-xs opacity-70">
									({skillScores[skill].correct}/{skillScores[skill].total})
								</span>
							)}
						</TabsTrigger>
					))}
				</TabsList>

				{/* Results Summary Tab */}
				<TabsContent value="RESULTS" className="mt-4">
					<IELTSResultsSummary
						studentHomework={studentHomework}
						skillScores={skillScores}
						onSkillClick={(skill) => setActiveSkill(skill)}
					/>
				</TabsContent>

				{/* Reading Tab */}
				{availableSkills.includes('READING') && (
					<TabsContent value="READING" className="mt-4">
						<IELTSReadingReview
							sections={sectionsBySkill.READING || []}
							studentAnswersMap={studentAnswersMap}
							test={test}
						/>
					</TabsContent>
				)}

				{/* Listening Tab */}
				{availableSkills.includes('LISTENING') && (
					<TabsContent value="LISTENING" className="mt-4">
						<IELTSListeningReview
							sections={sectionsBySkill.LISTENING || []}
							studentAnswersMap={studentAnswersMap}
							test={test}
						/>
					</TabsContent>
				)}

				{/* Writing Tab - With teacher feedback */}
				{availableSkills.includes('WRITING') && (
					<TabsContent value="WRITING" className="mt-4 h-[calc(100vh-200px)]">
						<IELTSWritingReview
							sections={sectionsBySkill.WRITING || []}
							studentAnswersMap={studentAnswersMap}
							studentHomework={studentHomework}
							isTeacherMode={true}
							onScoreSubmit={onScoreSubmit}
							isSubmitting={isSubmitting}
						/>
					</TabsContent>
				)}

				{/* Speaking Tab - With teacher feedback */}
				{availableSkills.includes('SPEAKING') && (
					<TabsContent value="SPEAKING" className="mt-4">
						<IELTSSpeakingReview
							sections={sectionsBySkill.SPEAKING || []}
							studentAnswersMap={studentAnswersMap}
							studentHomework={studentHomework}
							testConfig={
								test?.config as {
									speakingTips?: {
										usefulVocabulary?: string;
										tips?: string;
										commonMistakes?: string;
									};
								}
							}
							isTeacherMode={true}
							onScoreSubmit={onScoreSubmit}
							isSubmitting={isSubmitting}
						/>
					</TabsContent>
				)}
			</Tabs>
		</div>
	);
}
