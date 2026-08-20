import { useEffect, useRef, useState, useCallback } from 'react';
import {
	socket,
	vocabularyLiveGameControllerSubmitAnswer,
	vocabularyLiveGameControllerNextCard,
} from '@esm-front/shared';

// Full game details from server
export interface GameDetails {
	game_id: string;
	pin: string;
	status: 'WAITING' | 'ACTIVE' | 'PAUSED' | 'ENDED';
	game_mode: string;

	// Card information
	total_cards: number;
	current_card_index: number;
	current_card?: {
		id: string;
		sequence_number: number;
		front: string;
		back: string;
		example_sentence?: string;
		definition?: string;
		image_url?: string;
		time_limit_seconds: number;
		question_type?: 'MULTIPLE_CHOICE' | 'TYPE';
		started_at?: string;
		options: Array<{
			label: string; // 'A', 'B', 'C', or 'D'
			text: string; // The answer text
		}>;
	};

	// Participants
	total_participants: number;
	participants: Array<{
		id: string;
		student_id: string;
		nickname: string;
		avatar_url?: string;
		team_id?: string;
		total_score: number;
		streak: number;
		is_connected: boolean;
	}>;

	// Leaderboard
	leaderboard: Array<{
		participant_id: string;
		nickname: string;
		total_score: number;
		rank: number;
		rank_change: number;
		streak: number;
	}>;

	// Settings
	settings: {
		team_mode: boolean;
		team_count?: number;
		max_players: number;
		allow_late_join: boolean;
		show_answers: boolean;
		randomize_cards: boolean;
		enable_powerups: boolean;
		time_limit_seconds: number;
	};

	// Rewards
	rewards: {
		coins_for_winner: number;
		coins_for_second: number;
		coins_for_third: number;
		coins_for_participation: number;
	};

	// Timestamps
	created_at: string;
	started_at?: string;
	paused_at?: string;
	ended_at?: string;
}

interface GameSocketEvents {
	onGameDetails?: (details: GameDetails) => void;
	onError?: (data: { code: string; message: string }) => void;
}

interface AnswerRecordedEvent {
	participantId: string;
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
	nextCard: any | null; // Next card for this student (null if completed all cards)
	hasMoreCards: boolean;
	cardsCompleted: number;
	totalCards: number;
}

interface ExtendedGameSocketEvents extends GameSocketEvents {
	onAnswerRecorded?: (data: AnswerRecordedEvent) => void;
}

export const useStudentGameSocket = (
	gameId: string,
	studentId: string,
	events: ExtendedGameSocketEvents,
) => {
	const [isConnected, setIsConnected] = useState(socket.connected);
	const [isReconnecting, setIsReconnecting] = useState(false);
	const [participantId, setParticipantId] = useState<string>('');
	const participantIdRef = useRef<string>('');
	const eventsRef = useRef(events);
	const hasJoinedRoomRef = useRef(false);
	useEffect(() => {
		eventsRef.current = events;
	}, [events]);

	useEffect(() => {
		if (!gameId || !studentId) return;

		const handleConnect = () => {
			setIsConnected(true);
			setIsReconnecting(false);

			if (!hasJoinedRoomRef.current) {
				socket.emit('game:rejoin', { gameId, studentId });
				hasJoinedRoomRef.current = true;
			}
		};

		const handleDisconnect = () => {
			setIsConnected(false);
			setIsReconnecting(true);
			hasJoinedRoomRef.current = false;
		};

		const handleConnectError = () => {
			setIsReconnecting(true);
		};

		// Attach connection event listeners
		socket.on('connect', handleConnect);
		socket.on('disconnect', handleDisconnect);
		socket.on('connect_error', handleConnectError);

		// If already connected, subscribe immediately
		if (socket.connected && !hasJoinedRoomRef.current) {
			handleConnect();
		}

		const handleGameDetails = (details: GameDetails) => {
			const myParticipant = details.participants?.find(
				(p) => p.student_id === studentId,
			);
			if (myParticipant?.id) {
				setParticipantId(myParticipant.id);
				participantIdRef.current = myParticipant.id;
			}

			eventsRef.current.onGameDetails?.(details);
		};

		const handleAnswerRecorded = (data: AnswerRecordedEvent) => {
			eventsRef.current.onAnswerRecorded?.(data);
		};

		const handleError = (data: { code: string; message: string }) => {
			eventsRef.current.onError?.(data);
		};

		socket.on('game:details', handleGameDetails);

		socket.on('game:answer-recorded', handleAnswerRecorded);
		socket.on('game:error', handleError);

		return () => {
			socket.off('connect', handleConnect);
			socket.off('disconnect', handleDisconnect);
			socket.off('connect_error', handleConnectError);
			socket.off('game:details', handleGameDetails);
			socket.off('game:answer-recorded', handleAnswerRecorded);
			socket.off('game:error', handleError);

			if (gameId && socket.connected) {
				socket.emit('game:leave', {
					game_id: gameId,
					student_id: studentId,
				});
			}

			hasJoinedRoomRef.current = false;
		};
	}, [gameId, studentId]);

	const submitAnswer = useCallback(
		async (cardId: string, answer: string, responseTimeMs: number) => {
			if (!gameId || !studentId) return;

			try {
				// Note: backend expects student_id in the participant_id field
				// (it uses game_id + student_id composite key for lookup)
				const result = await vocabularyLiveGameControllerSubmitAnswer({
					game_id: gameId,
					participant_id: studentId,
					card_id: cardId,
					answer,
					response_time_ms: responseTimeMs,
				});

				eventsRef.current.onAnswerRecorded?.({
					participantId: participantIdRef.current || studentId,
					wasCorrect: result.was_correct,
					pointsEarned: result.points_earned,
					breakdown: {
						base: result.breakdown.base,
						speedBonus: result.breakdown.speed_bonus,
						streakBonus: result.breakdown.streak_bonus,
						multiplier: result.breakdown.multiplier,
					},
					newTotalScore: result.new_total_score,
					newStreak: result.new_streak,
					correctAnswer: result.correct_answer,
					nextCard: result.next_card,
					hasMoreCards: result.has_more_cards,
					cardsCompleted: result.cards_completed,
					totalCards: result.total_cards,
				});
			} catch (error) {
				eventsRef.current.onError?.({
					code: 'SUBMIT_FAILED',
					message: 'Failed to submit answer. Please try again.',
				});
			}
		},
		[gameId, studentId],
	);

	const leaveGame = useCallback(() => {
		if (socket.connected && gameId) {
			socket.emit('game:leave', {
				game_id: gameId,
				student_id: studentId,
			});
		}
	}, [gameId, studentId]);

	const fetchNextCard = useCallback(async (): Promise<any> => {
		if (!gameId || !studentId) return null;

		const cardData = await vocabularyLiveGameControllerNextCard(gameId, {
			student_id: studentId,
		});
		return cardData;
	}, [gameId, studentId]);

	return {
		socket,
		isConnected,
		isReconnecting,
		participantId,
		submitAnswer,
		fetchNextCard,
		leaveGame,
	};
};
