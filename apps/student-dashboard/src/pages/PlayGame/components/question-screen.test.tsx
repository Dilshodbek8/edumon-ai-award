import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QuestionScreen } from './question-screen';
import type { CurrentCard } from '../types';

vi.mock('react-i18next', () => ({
	useTranslation: () => ({ t: (k: string) => k }),
	initReactI18next: { type: '3rdParty', init: () => {} },
}));

const baseCard = (questionType: 'MULTIPLE_CHOICE' | 'TYPE'): CurrentCard => ({
	cardSequenceNumber: 1,
	totalCards: 5,
	timeLimitSeconds: 30,
	startedAt: new Date().toISOString(),
	card: {
		id: 'c1',
		front: 'ertaga',
		questionType,
		options:
			questionType === 'MULTIPLE_CHOICE'
				? [
						{ label: 'A', text: 'tomorrow' },
						{ label: 'B', text: 'today' },
					]
				: [],
	},
});

describe('QuestionScreen', () => {
	it('renders option buttons for MULTIPLE_CHOICE', () => {
		render(
			<QuestionScreen
				card={baseCard('MULTIPLE_CHOICE')}
				onSubmitAnswer={() => {}}
				isPaused={false}
			/>,
		);
		expect(screen.getByText('tomorrow')).toBeTruthy();
		expect(screen.queryByTestId('typed-answer-input')).toBeNull();
	});

	it('renders a text input for TYPE', () => {
		render(
			<QuestionScreen
				card={baseCard('TYPE')}
				onSubmitAnswer={() => {}}
				isPaused={false}
			/>,
		);
		expect(screen.getByTestId('typed-answer-input')).toBeTruthy();
	});

	it('shows the fever meter only in STREAK_FEVER mode', () => {
		const { rerender } = render(
			<QuestionScreen
				card={baseCard('TYPE')}
				onSubmitAnswer={() => {}}
				isPaused={false}
				gameMode="SHOWDOWN"
				streak={4}
			/>,
		);
		expect(screen.queryByTestId('fever-meter')).toBeNull();
		rerender(
			<QuestionScreen
				card={baseCard('TYPE')}
				onSubmitAnswer={() => {}}
				isPaused={false}
				gameMode="STREAK_FEVER"
				streak={4}
			/>,
		);
		expect(screen.getByTestId('fever-meter')).toBeTruthy();
	});
});
