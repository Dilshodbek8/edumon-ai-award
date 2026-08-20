import { render, screen } from '@testing-library/react';
import { QuizInterface } from './index';

// Mirrors the real result.student_answers shape for a regular (non-IELTS) test:
// each answer carries its test_question + the student's answer_data.
const studentAnswers = [
	{
		id: 'a1',
		test_question_id: 'q1',
		answer_data: { selectedAnswers: ['B'], selectedOptions: ['B'] },
		is_correct: false,
		test_question: {
			id: 'q1',
			question_text:
				'Identify the sentence that does NOT correctly use the past simple tense.',
			question_type: 'SINGLE_CHOICE',
			question_config: {
				options: [
					{ key: 'A', text: 'She finished her homework early.', isCorrect: false },
					{ key: 'B', text: 'They played chess yesterday.', isCorrect: false },
					{ key: 'C', text: 'He has went to the store.', isCorrect: true },
				],
			},
		},
	},
	{
		id: 'a2',
		test_question_id: 'q2',
		answer_data: { blanks: [{ id: 'b1', answer: 'in' }] },
		is_correct: true,
		test_question: {
			id: 'q2',
			question_text: 'He has been living ___ New York for three years.',
			question_type: 'FILL_IN_BLANK',
			question_config: {
				blanks: [
					{ id: 'b1', position: 0, caseSensitive: false, correctAnswers: ['in'] },
				],
			},
		},
	},
	// biome-ignore lint/suspicious/noExplicitAny: test fixture mirrors runtime DTO
] as any;

describe('QuizInterface (teacher test checking)', () => {
	it('renders choice questions (text + options) and the fill-in-blank', () => {
		render(<QuizInterface studentAnswers={studentAnswers} />);

		// Choice question text + an option render.
		expect(screen.getByText(/Identify the sentence/)).toBeTruthy();
		expect(screen.getByText('They played chess yesterday.')).toBeTruthy();

		// Fill-in-blank question text renders (the previously-blank case).
		expect(screen.getByText(/New York/)).toBeTruthy();
	});
});
