import type {
	StudentGroupAssignmentType,
	StudentGroupThemesHomeworkType,
} from '@esm-front/shared/types';
import type { TFunction } from 'i18next';

type ScoreResult = {
	title: string;
	value: string;
	unit: string;
};

export const processScores = (
	studentAssignments: Array<StudentGroupThemesHomeworkType>,
	t: TFunction,
): ScoreResult[] => {
	const allScores = studentAssignments.flatMap(
		(assignment) =>
			assignment.homeworks
				?.map((hw) => hw.score)
				.filter((s) => typeof s === 'number') ?? [],
	);

	if (allScores.length === 0) {
		return [];
	}

	const minScore = Math.min(...allScores);
	const maxScore = Math.max(...allScores);

	return [
		{ title: t('Min'), value: minScore.toString(), unit: 'ball' },
		{ title: t('Max'), value: maxScore.toString(), unit: 'ball' },
	];
};

export const calculateSubmittedHomeworks = (
	studentAssignments: Array<StudentGroupThemesHomeworkType>,
): number | undefined => {
	let count = 0;

	for (const studentAssignment of studentAssignments) {
		if (!studentAssignment?.homeworks?.length) {
			continue;
		}

		const submittedHomeworks: Array<StudentGroupAssignmentType> =
			studentAssignment.homeworks.filter((homework) => {
				return homework?.score > 0;
			});

		const submittedCount = submittedHomeworks?.length || 0;
		count += submittedCount;
	}

	return count > 0 ? count : 0;
};
