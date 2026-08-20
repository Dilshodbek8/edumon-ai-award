import { calculateAnswers } from './find-test-answers-stat';

// Verifies the counting that the TEST score-prefill relies on:
// score = round(maxScore × correctedAnswersCount / totalAnswersCount).
const q = (id: string, options: { key: string; isCorrect: boolean }[]) =>
	({
		id,
		question_type: 'SINGLE_CHOICE',
		question_config: { options },
		// biome-ignore lint/suspicious/noExplicitAny: minimal test fixture
	}) as any;

describe('TEST auto-score calculation', () => {
	it('counts correct answers and scales to the max score', () => {
		const questions = [
			q('q1', [
				{ key: 'A', isCorrect: true },
				{ key: 'B', isCorrect: false },
			]),
			q('q2', [
				{ key: 'A', isCorrect: false },
				{ key: 'B', isCorrect: true },
			]),
			q('q3', [
				{ key: 'A', isCorrect: true },
				{ key: 'B', isCorrect: false },
			]),
			q('q4', [
				{ key: 'A', isCorrect: true },
				{ key: 'B', isCorrect: false },
			]),
		];
		const answers = [
			{ test_question_id: 'q1', answer_data: { selectedAnswers: ['A'] } }, // ✓
			{ test_question_id: 'q2', answer_data: { selectedAnswers: ['B'] } }, // ✓
			{ test_question_id: 'q3', answer_data: { selectedAnswers: ['A'] } }, // ✓
			{ test_question_id: 'q4', answer_data: { selectedAnswers: ['B'] } }, // ✗
			// biome-ignore lint/suspicious/noExplicitAny: minimal test fixture
		] as any;

		const { correctedAnswersCount, totalAnswersCount } = calculateAnswers(
			questions,
			answers,
			questions.length,
		);

		expect(correctedAnswersCount).toBe(3);
		expect(totalAnswersCount).toBe(4);

		const maxScore = 100;
		const prefill = Math.round(
			(correctedAnswersCount / totalAnswersCount) * maxScore,
		);
		expect(prefill).toBe(75);
	});
});
