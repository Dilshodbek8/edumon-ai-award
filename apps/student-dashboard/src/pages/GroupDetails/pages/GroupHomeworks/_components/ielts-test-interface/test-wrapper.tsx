import { useState, useMemo } from 'react';
import { IELTSTestInterface } from './reading-test-interface';
import { ListeningTestInterface } from './listening-test-interface';
import { WritingTestInterface } from './writing-test-interface';
import { SpeakingTestInterface } from './speaking-test-interface';
import { SkillSelectionPage } from './skill-selection-page';
import { ListeningReviewPage } from './listening-review-page';
import { useStudentHomeworkStore } from '../../store/student-homework-store';

interface TestWrapperProps {
	readonly isDisabled: boolean;
	readonly finishesAt: string;
	readonly hasStudentEarned: boolean;
}

export function TestWrapper({
	isDisabled,
	finishesAt,
	hasStudentEarned,
}: TestWrapperProps) {
	const { homework } = useStudentHomeworkStore();

	const test = homework?.test;
	const allTestSections = test?.sections || [];

	// Get selected section IDs from homework (if specified)
	const selectedSectionIds = (
		homework as { selected_section_ids?: string[] } | undefined
	)?.selected_section_ids;

	// Filter sections to only those selected for this homework
	const allSections = useMemo(() => {
		if (!selectedSectionIds || selectedSectionIds.length === 0) {
			// If no selected sections, return all sections
			return allTestSections;
		}
		return allTestSections.filter((section) =>
			selectedSectionIds.includes(section.id),
		);
	}, [allTestSections, selectedSectionIds]);

	// Group sections by skill type
	const readingSections = useMemo(
		() => allSections.filter((s) => s.skill_type === 'READING'),
		[allSections],
	);

	const listeningSections = useMemo(
		() => allSections.filter((s) => s.skill_type === 'LISTENING'),
		[allSections],
	);

	const writingSections = useMemo(
		() => allSections.filter((s) => s.skill_type === 'WRITING'),
		[allSections],
	);

	const speakingSections = useMemo(
		() => allSections.filter((s) => s.skill_type === 'SPEAKING'),
		[allSections],
	);

	// Count how many skill types have sections
	const skillCount = [
		readingSections.length > 0,
		listeningSections.length > 0,
		writingSections.length > 0,
		speakingSections.length > 0,
	].filter(Boolean).length;

	const hasMultipleSkills = skillCount > 1;

	// Determine initial selected skill
	const getInitialSkill = ():
		| 'READING'
		| 'LISTENING'
		| 'WRITING'
		| 'SPEAKING'
		| null => {
		if (hasMultipleSkills) return null;
		if (readingSections.length > 0) return 'READING';
		if (listeningSections.length > 0) return 'LISTENING';
		if (writingSections.length > 0) return 'WRITING';
		if (speakingSections.length > 0) return 'SPEAKING';
		return null;
	};

	const [selectedSkill, setSelectedSkill] = useState<
		'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING' | null
	>(getInitialSkill());

	const [showListeningReview, setShowListeningReview] = useState(false);
	const [showListeningResults, setShowListeningResults] = useState(false);

	// Show listening review page if requested
	if (showListeningReview && selectedSkill === 'LISTENING') {
		return (
			<ListeningReviewPage
				onBack={() => setShowListeningReview(false)}
				onBackToResults={() => {
					setShowListeningReview(false);
					setShowListeningResults(true);
				}}
			/>
		);
	}

	// Show skill selection page when no skill is selected
	// (either multiple skills exist, or user navigated back from results)
	if (!selectedSkill) {
		return (
			<SkillSelectionPage onSkillSelect={(skill) => setSelectedSkill(skill)} />
		);
	}

	// Show Reading interface
	if (selectedSkill === 'READING') {
		return (
			<IELTSTestInterface
				isDisabled={isDisabled}
				finishesAt={finishesAt}
				hasStudentEarned={hasStudentEarned}
				sections={readingSections}
			/>
		);
	}

	// Show Listening interface
	if (selectedSkill === 'LISTENING') {
		return (
			<ListeningTestInterface
				isDisabled={isDisabled}
				finishesAt={finishesAt}
				hasStudentEarned={hasStudentEarned}
				sections={listeningSections}
				onShowReview={() => setShowListeningReview(true)}
				initialView={showListeningResults ? 'results' : 'test'}
			/>
		);
	}

	// Show Writing interface
	if (selectedSkill === 'WRITING') {
		return (
			<WritingTestInterface
				isDisabled={isDisabled}
				finishesAt={finishesAt}
				hasStudentEarned={hasStudentEarned}
				sections={writingSections}
				onBackToSkillSelection={() => setSelectedSkill(null)}
			/>
		);
	}

	// Show Speaking interface
	if (selectedSkill === 'SPEAKING') {
		return (
			<SpeakingTestInterface
				isDisabled={isDisabled}
				finishesAt={finishesAt}
				hasStudentEarned={hasStudentEarned}
				sections={speakingSections}
				onBackToSkillSelection={() => setSelectedSkill(null)}
			/>
		);
	}

	return null;
}
