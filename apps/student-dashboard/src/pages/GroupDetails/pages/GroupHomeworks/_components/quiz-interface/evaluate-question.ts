import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkTestQuestionDto,
} from '@esm-front/shared';

type QuestionResult = {
	questionId: string;
	isCorrect: boolean;
	studentAnswerIds: string[];
	correctAnswerIds: string[];
	questionType?: string;
	studentBlankAnswers?: { id: string; answer: string }[];
	correctBlankAnswers?: { id: string; correct_answers: string[] }[];
};

export function evaluateQuestion(
	question: StudentHomeworkTestQuestionDto,
	studentAnswers: StudentAnswerWithQuestionDto[],
): QuestionResult {
	const questionType = (question as any).question_type;
	// Handle FILL_IN_BLANK questions
	if (questionType === 'FILL_IN_BLANK') {
		const studentAnswer = studentAnswers.find(
			(a) => a.test_question_id === question.id,
		);
		const studentBlankAnswers = (studentAnswer?.answer_data as any)?.blanks || [];

		// Get correct blanks from student answer's test_question if available, otherwise from question
		const correctBlanks =
			(studentAnswer as any)?.test_question?.question_config?.blanks ||
			(question as any).question_config?.blanks ||
			[];

		// Check if all blanks are answered correctly
		let correctCount = 0;
		const correctBlankAnswers = correctBlanks.map((blank: any) => ({
			id: blank.id,
			correct_answers: blank.correctAnswers || blank.correct_answers || [],
		}));

		correctBlanks.forEach((blank: any) => {
			const studentBlank = studentBlankAnswers.find(
				(sb: any) => sb.id === blank.id,
			);
			const studentAnswerText = studentBlank?.answer?.trim().toLowerCase() || '';
			const correctAnswers = blank.correctAnswers || blank.correct_answers || [];

			// Check if student answer matches any correct answer (case-insensitive)
			const isBlankCorrect = correctAnswers.some(
				(correctAns: string) =>
					correctAns.trim().toLowerCase() === studentAnswerText,
			);

			if (isBlankCorrect) correctCount++;
		});

		// Use backend's is_correct if available, otherwise evaluate manually
		let isCorrect = false;
		if (studentAnswer && typeof (studentAnswer as any).is_correct === 'boolean') {
			isCorrect = (studentAnswer as any).is_correct;
		} else {
			isCorrect =
				correctCount === correctBlanks.length && correctBlanks.length > 0;
		}

		return {
			questionId: question.id,
			isCorrect,
			studentAnswerIds: [],
			correctAnswerIds: [],
			questionType: 'FILL_IN_BLANK',
			studentBlankAnswers,
			correctBlankAnswers,
		};
	}

	const studentAnswer = studentAnswers.find(
		(a) => a.test_question_id === question.id,
	);

	// Extract answer IDs from answer_data (where they're stored as { selectedAnswers: string[] })
	const studentAnswerIds: string[] =
		(studentAnswer?.answer_data as any)?.selectedAnswers || [];

	// For quiz questions, options are in question_config.options. The flag is
	// stored as `isCorrect` (camelCase) — tolerate the snake_case variant too so
	// the correct option is highlighted in the graded results view.
	const options = ((question.question_config as any)?.options || []) as Array<{
		key: string;
		text: string;
		isCorrect?: boolean;
		is_correct?: boolean;
	}>;
	const correctAnswerIds = options
		.filter((opt) => opt.isCorrect ?? opt.is_correct)
		.map((opt) => opt.key);

	// Use backend's is_correct if available, otherwise evaluate manually
	let isCorrect = false;
	if (studentAnswer && typeof studentAnswer.is_correct === 'boolean') {
		isCorrect = studentAnswer.is_correct;
	} else {
		isCorrect =
			studentAnswerIds.length > 0 &&
			studentAnswerIds.length === correctAnswerIds.length &&
			studentAnswerIds.every((id: string) => correctAnswerIds.includes(id));
	}

	return {
		questionId: question.id,
		isCorrect,
		studentAnswerIds,
		correctAnswerIds,
		questionType: questionType || 'SINGLE_CHOICE',
	};
}
