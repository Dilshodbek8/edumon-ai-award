import { type FC, useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { Loader2, WifiOff } from 'lucide-react';
import { Card, CardContent } from '@esm-front/shared-ui';
import { useStudentStore } from '../../store/student-store';
import {
	useStudentGameSocket,
	type GameDetails,
} from './hooks/use-student-game-socket';
import { WaitingLobby } from './components/waiting-lobby';
import { QuestionScreen } from './components/question-screen';
import { ResultsScreen } from './components/results-screen';
import { vocabularyLiveGameControllerGetStudentFinalResults } from '@esm-front/shared';
import type {
	GameStatus,
	CurrentCard,
	LeaderboardPlayer,
	FinalResults,
	AnswerResult,
} from './types';

export const PlayGame: FC = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { gameId } = useParams<{ gameId: string }>();
	const { studentData } = useStudentStore();

	const [gameStatus, setGameStatus] = useState<GameStatus>('WAITING');
	const [gameMode, setGameMode] = useState<string>('SHOWDOWN');
	const [currentStreak, setCurrentStreak] = useState<number>(0);
	const [currentCard, setCurrentCard] = useState<CurrentCard | null>(null);
	const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
	const [totalCards, setTotalCards] = useState<number>(0);
	const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
	const [finalResults, setFinalResults] = useState<FinalResults | null>(null);
	const [hasFinishedAllCards, setHasFinishedAllCards] = useState<boolean>(false);
	const [isLoadingCard, setIsLoadingCard] = useState<boolean>(false);
	const [countdown, setCountdown] = useState<number>(0);
	const [answerFeedback, setAnswerFeedback] = useState<AnswerResult | null>(
		null,
	);

	// Get student info
	const studentId = studentData?.student_id || '';

	// Socket event handlers
	const handleGameDetails = useCallback(
		async (details: GameDetails) => {
			setGameStatus(details.status);
			setGameMode(details.game_mode);

			// Calculate countdown for waiting status (if game hasn't started yet)
			if (details.status === 'WAITING' && details.started_at) {
				const startTime = new Date(details.started_at).getTime();
				const now = Date.now();
				const secondsUntilStart = Math.max(0, Math.floor((startTime - now) / 1000));
				setCountdown(secondsUntilStart);
			} else {
				setCountdown(0);
			}

			// Update leaderboard (live updates as other students progress)
			if (details.leaderboard && details.leaderboard.length > 0) {
				setLeaderboard(
					details.leaderboard.map((entry) => ({
						participantId: entry.participant_id,
						nickname: entry.nickname,
						totalScore: entry.total_score,
						rank: entry.rank,
						rankChange: entry.rank_change,
						streak: entry.streak,
					})),
				);
			}

			// Handle game ended by teacher - fetch complete final results from API
			if (details.status === 'ENDED') {
				try {
					const finalResultsData =
						await vocabularyLiveGameControllerGetStudentFinalResults(
							details.game_id,
							{ student_id: studentId },
						);

					// Find fastest response time from rankings
					const fastestResponse = Math.min(
						...finalResultsData.finalRankings
							.map((r) => r.averageResponseTime)
							.filter((t) => t > 0),
						Infinity,
					);

					// Map API response to frontend format
					setFinalResults({
						finalRankings: finalResultsData.finalRankings.map((ranking) => ({
							participantId: ranking.participantId,
							nickname: ranking.nickname,
							totalScore: ranking.totalScore,
							rank: ranking.rank,
							correctAnswers: ranking.correctAnswers,
							totalAnswered: ranking.totalAnswered,
							averageResponseTime: ranking.averageResponseTime,
						})),
						podium: {
							first: finalResultsData.podium.first
								? {
										participantId: finalResultsData.podium.first.participantId,
										nickname: finalResultsData.podium.first.nickname,
										totalScore: finalResultsData.podium.first.totalScore,
									}
								: null,
							second: finalResultsData.podium.second
								? {
										participantId: finalResultsData.podium.second.participantId,
										nickname: finalResultsData.podium.second.nickname,
										totalScore: finalResultsData.podium.second.totalScore,
									}
								: null,
							third: finalResultsData.podium.third
								? {
										participantId: finalResultsData.podium.third.participantId,
										nickname: finalResultsData.podium.third.nickname,
										totalScore: finalResultsData.podium.third.totalScore,
									}
								: null,
						},
						myCardResults: finalResultsData.myCardResults.map((card) => ({
							cardId: card.cardId,
							front: card.front,
							back: card.back,
							submittedAnswer: card.submittedAnswer,
							wasCorrect: card.wasCorrect,
							responseTimeMs: card.responseTimeMs,
							pointsEarned: card.pointsEarned,
						})),
						statistics: {
							totalCards: finalResultsData.statistics.totalCards,
							averageAccuracy: finalResultsData.statistics.averageAccuracy,
							fastestResponse: fastestResponse === Infinity ? 0 : fastestResponse,
						},
						rewards: {
							coins: finalResultsData.rewards.coins as {
								[participantId: string]: number;
							},
						},
					});
				} catch (error) {
					toast.error(t('Failed to load final results'));
				}
			}
		},
		[studentId, t],
	);

	const handleAnswerRecorded = useCallback((data: any) => {
		// Update card index from backend
		setCurrentCardIndex(data.cardsCompleted);
		setTotalCards(data.totalCards);
		setCurrentStreak(data.newStreak);

		// Show answer feedback briefly
		setAnswerFeedback({
			wasCorrect: data.wasCorrect,
			pointsEarned: data.pointsEarned,
			breakdown: data.breakdown,
			newTotalScore: data.newTotalScore,
			newStreak: data.newStreak,
			correctAnswer: data.correctAnswer,
		});

		// After feedback delay, move to next card. Correct answers need only a
		// glance; wrong answers show the correct word and deserve reading time.
		const feedbackMs = data.wasCorrect ? 900 : 1800;
		setTimeout(() => {
			setAnswerFeedback(null);

			if (!data.hasMoreCards || !data.nextCard) {
				setHasFinishedAllCards(true);
				setCurrentCard(null);
			} else {
				setCurrentCard({
					cardSequenceNumber: data.nextCard.sequence_number,
					totalCards: data.totalCards,
					card: {
						id: data.nextCard.id,
						front: data.nextCard.front,
						exampleSentence: data.nextCard.example_sentence,
						definition: data.nextCard.definition,
						imageUrl: data.nextCard.image_url,
						questionType: data.nextCard.question_type || 'MULTIPLE_CHOICE',
						options: data.nextCard.options || [],
					},
					timeLimitSeconds: data.nextCard.time_limit_seconds,
					startedAt: new Date().toISOString(),
				});
			}
		}, feedbackMs);
	}, []);

	const handleError = useCallback(
		(data: { code: string; message: string }) => {
			// Handle specific errors
			if (
				data.code === 'GAME_FULL' ||
				data.code === 'INVALID_PIN' ||
				data.code === 'GAME_STARTED'
			) {
				toast.error(data.message);
				navigate('/dashboard');
			}
		},
		[navigate],
	);

	// Initialize socket connection
	const {
		isConnected,
		isReconnecting,
		participantId,
		submitAnswer,
		fetchNextCard,
		leaveGame,
	} = useStudentGameSocket(gameId || '', studentId, {
		onGameDetails: handleGameDetails,
		onAnswerRecorded: handleAnswerRecorded,
		onError: handleError,
	});

	// Load first card when game becomes active
	useEffect(() => {
		const loadFirstCard = async () => {
			if (
				gameStatus === 'ACTIVE' &&
				totalCards === 0 &&
				!currentCard &&
				fetchNextCard
			) {
				setIsLoadingCard(true);
				try {
					const firstCard = await fetchNextCard();
					if (firstCard) {
						setCurrentCard({
							cardSequenceNumber: 1,
							totalCards: firstCard.total_cards || 0,
							card: {
								id: firstCard.id,
								front: firstCard.front,
								exampleSentence: firstCard.example_sentence,
								definition: firstCard.definition,
								imageUrl: firstCard.image_url,
								questionType: firstCard.question_type || 'MULTIPLE_CHOICE',
								options: firstCard.options || [],
							},
							timeLimitSeconds: firstCard.time_limit_seconds,
							startedAt: new Date().toISOString(),
						});
						setTotalCards(firstCard.total_cards || 0);
					}
				} catch (error) {
					toast.error(t('Failed to load card'));
				} finally {
					setIsLoadingCard(false);
				}
			}
		};

		loadFirstCard();
	}, [gameStatus, totalCards, currentCard, fetchNextCard, t]);

	// Show notification when connected
	useEffect(() => {
		if (isConnected && participantId) {
			toast.success(t('Serverga ulandi'));
		}
	}, [isConnected, participantId, t]);

	// Handle answer submission
	const handleSubmitAnswer = (answer: string, responseTimeMs: number) => {
		if (currentCard) {
			submitAnswer(currentCard.card.id, answer, responseTimeMs);
		}
	};

	// Handle leaving game
	const handleLeaveGame = () => {
		if (document.fullscreenElement) {
			document.exitFullscreen().catch(() => undefined);
		}
		leaveGame();
		navigate('/dashboard');
	};

	// Check if student data is available
	if (!studentData || !studentId) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background">
				<Card className="w-full max-w-md">
					<CardContent className="flex flex-col items-center justify-center py-12">
						<Loader2 className="h-16 w-16 text-primary mb-4 animate-spin" />
						<h2 className="text-2xl font-semibold mb-2">{t('Yuklanmoqda...')}</h2>
						<p className="text-muted-foreground text-center">
							{t("Foydalanuvchi ma'lumotlari yuklanmoqda...")}
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	// Reconnecting overlay
	if (isReconnecting || !isConnected) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background">
				<Card className="w-full max-w-md">
					<CardContent className="flex flex-col items-center justify-center py-12">
						<WifiOff className="h-16 w-16 text-muted-foreground mb-4 animate-pulse" />
						<h2 className="text-2xl font-semibold mb-2">{t('Qayta ulanmoqda...')}</h2>
						<p className="text-muted-foreground text-center">
							{t('Internet aloqasi uzildi. Iltimos, kuting...')}
						</p>
						<Loader2 className="h-8 w-8 animate-spin mt-4 text-primary" />
					</CardContent>
				</Card>
			</div>
		);
	}

	// Render based on game status
	const renderContent = () => {
		switch (gameStatus) {
			case 'WAITING':
				return (
					<WaitingLobby
						gameId={gameId || ''}
						countdown={countdown}
						onLeave={handleLeaveGame}
					/>
				);

			case 'ACTIVE':
			case 'PAUSED':
				// Student finished all cards - show completion screen
				if (hasFinishedAllCards) {
					return (
						<div className="flex min-h-[100dvh] items-center justify-center p-4">
							<Card className="w-full max-w-lg rounded-3xl">
								<CardContent className="space-y-6 p-8">
									<div className="text-center">
										<div className="mb-3 text-6xl motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-500">
											🎉
										</div>
										<h2 className="font-bold text-2xl">{t('Tabriklaymiz!')}</h2>
										<p className="mt-1 text-muted-foreground">
											{t('Siz barcha savollarga javob berdingiz!')}
										</p>
										<p className="mt-4 flex items-center justify-center gap-2 text-muted-foreground text-sm">
											<Loader2 className="h-4 w-4 animate-spin text-primary" />
											{t("O'qituvchi o'yinni tugatishini kuting...")}
										</p>
									</div>

									{/* Live leaderboard while waiting */}
									{leaderboard.length > 0 && (
										<div>
											<h3 className="mb-3 text-center font-semibold text-sm">
												{t("Liderlar ro'yxati")}
											</h3>
											<div className="space-y-2">
												{leaderboard.slice(0, 5).map((player, index) => (
													<div
														key={player.participantId}
														className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-2.5"
													>
														<span
															className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-bold text-xs text-white ${
																index === 0
																	? 'bg-gradient-to-br from-amber-400 to-yellow-500'
																	: index === 1
																		? 'bg-gradient-to-br from-slate-400 to-slate-500'
																		: index === 2
																			? 'bg-gradient-to-br from-orange-400 to-amber-500'
																			: 'bg-slate-300 dark:bg-slate-600'
															}`}
														>
															{index + 1}
														</span>
														<span className="flex-1 truncate text-sm font-medium">
															{player.nickname}
														</span>
														<span className="font-bold text-sm tabular-nums">
															{player.totalScore.toLocaleString()}
														</span>
													</div>
												))}
											</div>
										</div>
									)}
								</CardContent>
							</Card>
						</div>
					);
				}

				// Show question screen
				if (currentCard) {
					return (
						<QuestionScreen
							card={currentCard}
							onSubmitAnswer={handleSubmitAnswer}
							isPaused={gameStatus === 'PAUSED'}
							answerFeedback={answerFeedback}
							gameMode={gameMode}
							streak={currentStreak}
						/>
					);
				}

				// Loading state (waiting for first/next card)
				return (
					<div className="min-h-screen flex items-center justify-center">
						<Loader2 className="h-12 w-12 animate-spin text-primary" />
						<p className="ml-4">{t('Yuklanmoqda...')}</p>
					</div>
				);

			case 'ENDED':
				return (
					<ResultsScreen
						results={finalResults}
						participantId={participantId}
						onBackToDashboard={handleLeaveGame}
					/>
				);

			default:
				return null;
		}
	};

	// Viewport takeover: the game covers the dashboard chrome (sidebar, header,
	// bottom tabs) for the whole session — students see only the game.
	return (
		<div className="fixed inset-0 z-50 overflow-y-auto bg-background">
			{renderContent()}
		</div>
	);
};

export default PlayGame;
