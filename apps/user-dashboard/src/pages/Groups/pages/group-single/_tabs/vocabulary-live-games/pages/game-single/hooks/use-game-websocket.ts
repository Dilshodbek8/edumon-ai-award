import { socket } from '@esm-front/shared';
import { useEffect, useRef, useCallback } from 'react';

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
		image_url?: string;
		time_limit_seconds: number;
		started_at?: string;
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

interface WebSocketCallbacks {
	onGameDetails?: (details: GameDetails) => void;
	onError?: (data: { code: string; message: string }) => void;
}

export const useGameWebSocket = (
	gameId: string,
	teacherId: string,
	callbacks: WebSocketCallbacks,
) => {
	const callbacksRef = useRef(callbacks);
	const hasJoinedRoomRef = useRef(false);

	useEffect(() => {
		callbacksRef.current = callbacks;
	}, [callbacks]);

	useEffect(() => {
		if (!gameId || !teacherId) return;

		const handleConnect = () => {
			if (!hasJoinedRoomRef.current) {
				socket.emit('game:subscribe', { gameId, teacherId });
				hasJoinedRoomRef.current = true;
			}
		};

		const handleDisconnect = () => {
			hasJoinedRoomRef.current = false;
		};

		// Attach connection event listeners
		socket.on('connect', handleConnect);
		socket.on('disconnect', handleDisconnect);

		// If already connected, subscribe immediately
		if (socket.connected && !hasJoinedRoomRef.current) {
			handleConnect();
		}

		socket.on('game:details', (details: GameDetails) => {
			callbacksRef.current.onGameDetails?.(details);
		});

		socket.on('game:error', (data) => {
			callbacksRef.current.onError?.(data);
		});

		return () => {
			socket.off('connect', handleConnect);
			socket.off('disconnect', handleDisconnect);
			socket.off('game:details');
			socket.off('game:error');

			if (gameId && teacherId) {
				socket.emit('game:unsubscribe', { gameId, teacherId });
			}

			hasJoinedRoomRef.current = false;
		};
	}, [gameId, teacherId]);

	const startGame = useCallback(() => {
		if (socket.connected && gameId && teacherId) {
			socket.emit('game:start', { gameId, teacherId });
		}
	}, [gameId, teacherId]);

	const pauseGame = useCallback(() => {
		if (socket.connected && gameId && teacherId) {
			socket.emit('game:pause', { gameId, teacherId });
		}
	}, [gameId, teacherId]);

	const resumeGame = useCallback(() => {
		if (socket.connected && gameId && teacherId) {
			socket.emit('game:resume', { gameId, teacherId });
		}
	}, [gameId, teacherId]);

	const nextCard = useCallback(() => {
		if (socket.connected && gameId && teacherId) {
			socket.emit('game:next-card', { gameId, teacherId });
		}
	}, [gameId, teacherId]);

	const skipCard = useCallback(() => {
		if (socket.connected && gameId && teacherId) {
			socket.emit('game:skip-card', { gameId, teacherId });
		}
	}, [gameId, teacherId]);

	const endGame = useCallback(() => {
		if (socket.connected && gameId && teacherId) {
			socket.emit('game:end', { gameId, teacherId });
		}
	}, [gameId, teacherId]);

	return {
		startGame,
		pauseGame,
		resumeGame,
		nextCard,
		skipCard,
		endGame,
	};
};
