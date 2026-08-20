export interface AnswerOption {
	label: string;
	text: string;
}

export type QuestionType = 'MULTIPLE_CHOICE' | 'TYPE';

export interface CardData {
	id: string;
	front: string;
	exampleSentence?: string;
	definition?: string;
	imageUrl?: string;
	questionType: QuestionType;
	options: AnswerOption[];
}

export interface CurrentCard {
	cardSequenceNumber: number;
	totalCards: number;
	card: CardData;
	timeLimitSeconds: number;
	startedAt: string;
}

export interface AnswerResult {
	wasCorrect: boolean;
	pointsEarned: number;
	breakdown: {
		base: number;
		speedBonus: number;
		streakBonus: number;
		multiplier: number;
	};
	newTotalScore: number;
	newStreak: number;
	correctAnswer: string;
}

export interface CardResult {
	cardId: string;
	front: string;
	back: string;
	submittedAnswer: string;
	wasCorrect: boolean;
	responseTimeMs: number;
	pointsEarned: number;
}

export interface LeaderboardPlayer {
	participantId: string;
	nickname: string;
	totalScore: number;
	rank: number;
	rankChange: number;
	streak: number;
}

export interface FinalResults {
	finalRankings: Array<{
		participantId: string;
		nickname: string;
		totalScore: number;
		rank: number;
		correctAnswers: number;
		totalAnswered: number;
		averageResponseTime: number;
	}>;
	podium: {
		first: {
			participantId: string;
			nickname: string;
			totalScore: number;
		} | null;
		second: {
			participantId: string;
			nickname: string;
			totalScore: number;
		} | null;
		third: {
			participantId: string;
			nickname: string;
			totalScore: number;
		} | null;
	};
	myCardResults: CardResult[];
	statistics: {
		totalCards: number;
		averageAccuracy: number;
		fastestResponse: number;
	};
	rewards: {
		coins: { [participantId: string]: number };
	};
}

export type GameStatus = 'WAITING' | 'ACTIVE' | 'PAUSED' | 'ENDED';
