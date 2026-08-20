import { render, screen } from '@testing-library/react';
import { FillInBlankDisplay } from './FillInBlankDisplay';

// Real shape pulled from the course DB: TestQuestions row with `question_text`
// (containing the `___` blank marker) + question_config.blanks.
const question = {
	id: 'q1',
	question_text: 'He has been living ___ New York for three years.',
	question_type: 'FILL_IN_BLANK',
	question_config: {
		blanks: [
			{ id: 'b1', position: 0, caseSensitive: false, correctAnswers: ['in'] },
		],
	},
};

describe('FillInBlankDisplay (teacher checking view)', () => {
	it('renders the question text + the student answer (was blank when it read question.name)', () => {
		render(
			<FillInBlankDisplay
				question={question}
				studentBlankAnswers={[{ id: 'b1', answer: 'in' }]}
				correctBlankAnswers={[{ id: 'b1', correct_answers: ['in'] }]}
			/>,
		);
		// Text around the blank renders (proves question_text was parsed).
		expect(screen.getByText(/New York/)).toBeTruthy();
		// The student's filled-in answer is shown inside the blank.
		expect(screen.getByText('in')).toBeTruthy();
	});

	it('marks a wrong answer and reveals the correct one', () => {
		render(
			<FillInBlankDisplay
				question={question}
				studentBlankAnswers={[{ id: 'b1', answer: 'on' }]}
				correctBlankAnswers={[{ id: 'b1', correct_answers: ['in'] }]}
			/>,
		);
		expect(screen.getByText('on')).toBeTruthy();
		expect(screen.getByText(/Correct: in/)).toBeTruthy();
	});
});
