import type { TestSectionEntity } from '@esm-front/shared';
import {
	handleApiError,
	useFileControllerUploadFile,
	useStudentHomeworkControllerCreateStudentHomeworkAnswer,
	useStudentHomeworkControllerGetStudentHomeworkResult,
	useStudentHomeworkControllerUpdateStudentHomework,
} from '@esm-front/shared';
import {
	AudioPlayer,
	Badge,
	Button,
	Card,
	cn,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Loader,
	useConfirm,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import {
	ArrowLeft,
	ChevronRight,
	Clock,
	FileText,
	Maximize2,
	Mic,
	Play,
	PlayCircle,
	SkipForward,
	Square,
} from 'lucide-react';
import { TestNavigationFooter } from './test-navigation-footer';
import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../../../../../store/student-store';
import { useTestSessionStore } from '../../../../../../store/test-session-store';
import { useStudentHomeworkStore } from '../../store/student-homework-store';
import { SpeakingResultsPage } from './speaking-results-page';
import { SpeakingReviewPage } from './speaking-review-page';

interface Props {
	readonly isDisabled: boolean;
	readonly finishesAt: string;
	readonly hasStudentEarned: boolean;
	readonly sections: TestSectionEntity[];
	readonly onBackToSkillSelection?: () => void;
}

// Recording states
type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped';

export function SpeakingTestInterface({
	isDisabled,
	finishesAt,
	hasStudentEarned,
	sections,
	onBackToSkillSelection,
}: Props) {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const {
		studentAnswers,
		studentHomework,
		homework,
		testUI,
		setCurrentSectionIndex,
		setCurrentQuestionIndex,
		setIsTestStarted,
		setIsSubmitting,
		setTimeLeft,
		decrementTimeLeft,
		setShowSubmitDialog,
		setShowResults,
		setStudentAnswersMap,
		enterFullscreen,
		exitFullscreen,
		resetTestUI,
	} = useStudentHomeworkStore();

	const {
		currentSectionIndex,
		currentQuestionIndex,
		isTestStarted,
		isFullscreen,
		isSubmitting,
		timeLeft,
		showSubmitDialog,
		showResults,
		studentAnswersMap,
	} = testUI;

	const test = homework?.test;
	const allQuestions = sections.flatMap(
		(section) =>
			section.question_groups?.flatMap((group) => group.questions || []) || [],
	);

	const totalQuestions = allQuestions.length;
	const testDurationInMinutes = homework?.test_duration || 14;
	const testDurationInSeconds = testDurationInMinutes * 60;

	// Recording state
	const [recordingState, setRecordingState] =
		React.useState<RecordingState>('idle');
	const [recordingTime, setRecordingTime] = React.useState(0);
	const [audioBlob, setAudioBlob] = React.useState<Blob | null>(null);
	const [audioUrl, setAudioUrl] = React.useState<string | null>(null);

	// Part 2 preparation state
	const [isPreparing, setIsPreparing] = React.useState(false);
	const [prepTimeLeft, setPrepTimeLeft] = React.useState(0);

	// Microphone test state (for start screen)
	const [micPermission, setMicPermission] = React.useState<
		'pending' | 'granted' | 'denied' | 'error'
	>('pending');
	const [isMicTesting, setIsMicTesting] = React.useState(false);
	const [micTestAudioUrl, setMicTestAudioUrl] = React.useState<string | null>(
		null,
	);
	const [micLevel, setMicLevel] = React.useState(0);
	const micTestRecorderRef = useRef<MediaRecorder | null>(null);
	const micTestStreamRef = useRef<MediaStream | null>(null);
	const micTestChunksRef = useRef<Blob[]>([]);
	const analyserRef = useRef<AnalyserNode | null>(null);
	const animationFrameRef = useRef<number | null>(null);

	// Reset test UI state when component unmounts
	useEffect(() => {
		return () => {
			resetTestUI();
		};
	}, [resetTestUI]);

	// Refs
	const mediaRecorderRef = useRef<MediaRecorder | null>(null);
	const audioChunksRef = useRef<Blob[]>([]);
	const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
	const prepTimerRef = useRef<NodeJS.Timeout | null>(null);

	const params = useParams<{ homeworkId: string }>();
	const navigate = useNavigate();
	const confirm = useConfirm();
	const queryClient = useQueryClient();

	const postMutation = useStudentHomeworkControllerCreateStudentHomeworkAnswer();
	const { mutateAsync: uploadFile, isPending: isUploading } =
		useFileControllerUploadFile();
	const { mutateAsync: updateStudentHomework } =
		useStudentHomeworkControllerUpdateStudentHomework();
	const { startTest, endTest } = useTestSessionStore();

	// Fetch student homework result for review page
	const { refetch: refetchResults } =
		useStudentHomeworkControllerGetStudentHomeworkResult(params?.homeworkId!, {
			query: {
				enabled: false, // Only fetch when explicitly called
				queryKey: ['student-homework-result', params?.homeworkId],
			},
		});

	// Refetch results and update store
	const handleRefetchResults = async () => {
		const result = await refetchResults();
		if (result.data?.student_answers) {
			// The store will be updated through the useEffect in the parent component
			// But we need to manually update the store here for immediate use
			const { setStudentAnswers } = useStudentHomeworkStore.getState();
			setStudentAnswers(result.data.student_answers);
		}
	};

	// Saving state
	const [isSaving, setIsSaving] = React.useState(false);

	// Review mode state
	const [showReview, setShowReview] = React.useState(false);

	const currentSection = sections[currentSectionIndex];
	const currentPartNumber = currentSection?.part_number || 1;

	// Get all questions in current section
	const currentSectionQuestions =
		currentSection?.question_groups?.flatMap((group) => group.questions || []) ||
		[];
	const currentQuestion = currentSectionQuestions[currentQuestionIndex];
	const currentQuestionGroup = currentSection?.question_groups?.[0];

	// Get prep time and speaking time for Part 2
	const prepTime = Number(currentQuestion?.question_config?.prepTime) || 1;
	const speakingTime =
		Number(currentQuestion?.question_config?.speakingTime) || 2;

	// Initialize student answers
	useEffect(() => {
		const answersMap = new Map<string, any>();
		studentAnswers?.forEach((answer) => {
			answersMap.set(answer.test_question_id, answer);
		});
		setStudentAnswersMap(answersMap);
	}, [studentAnswers, setStudentAnswersMap]);

	// Timer logic
	useEffect(() => {
		if (finishesAt) {
			const calc = () =>
				Math.max(
					0,
					Math.floor((new Date(finishesAt).getTime() - Date.now()) / 1000),
				);

			const initialTime = calc();
			setTimeLeft(initialTime);
			startTest();
			setIsTestStarted(true);

			const id = setInterval(() => {
				const t = calc();
				setTimeLeft(t);
				if (t <= 0) {
					clearInterval(id);
					if (!hasStudentEarned) handleFinishTest(true);
				}
			}, 1000);
			return () => clearInterval(id);
		}

		if (isTestStarted && timeLeft > 0 && !finishesAt) {
			const id = setInterval(() => decrementTimeLeft(), 1000);
			return () => clearInterval(id);
		}

		if (isTestStarted && timeLeft === 0 && !finishesAt && !hasStudentEarned) {
			handleFinishTest();
		}
	}, [finishesAt, isTestStarted, timeLeft, hasStudentEarned]);

	// Preparation timer for Part 2
	useEffect(() => {
		if (isPreparing && prepTimeLeft > 0) {
			prepTimerRef.current = setInterval(() => {
				setPrepTimeLeft((p) => {
					if (p <= 1) {
						clearInterval(prepTimerRef.current!);
						setIsPreparing(false);
						return 0;
					}
					return p - 1;
				});
			}, 1000);
			return () => {
				if (prepTimerRef.current) clearInterval(prepTimerRef.current);
			};
		}
	}, [isPreparing, prepTimeLeft]);

	// Recording timer
	useEffect(() => {
		if (recordingState === 'recording') {
			recordingTimerRef.current = setInterval(() => {
				setRecordingTime((p) => p + 1);
			}, 1000);
			return () => {
				if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
			};
		}
	}, [recordingState]);

	// Check microphone permission on mount
	useEffect(() => {
		const checkMicPermission = async () => {
			try {
				const result = await navigator.permissions.query({
					name: 'microphone' as PermissionName,
				});
				if (result.state === 'granted') {
					setMicPermission('granted');
				} else if (result.state === 'denied') {
					setMicPermission('denied');
				} else {
					setMicPermission('pending');
				}

				result.addEventListener('change', () => {
					if (result.state === 'granted') {
						setMicPermission('granted');
					} else if (result.state === 'denied') {
						setMicPermission('denied');
					}
				});
			} catch {
				// Permission API not supported, will check when requesting access
				setMicPermission('pending');
			}
		};

		checkMicPermission();

		// Cleanup mic test resources on unmount
		return () => {
			stopMicTest();
		};
	}, []);

	// Request microphone permission
	const requestMicPermission = async () => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			stream.getTracks().forEach((track) => {
				track.stop();
			});
			setMicPermission('granted');
			toast.success(t('Microphone access granted'));
		} catch (err) {
			console.error('Microphone permission denied:', err);
			setMicPermission('denied');
			toast.error(
				t('Microphone access denied. Please enable it in your browser settings.'),
			);
		}
	};

	// Start microphone test with visualization
	const startMicTest = async () => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			micTestStreamRef.current = stream;
			setMicPermission('granted');
			setIsMicTesting(true);
			setMicTestAudioUrl(null);
			micTestChunksRef.current = [];

			// Set up audio analyser for level visualization
			const audioContext = new AudioContext();
			const analyser = audioContext.createAnalyser();
			const source = audioContext.createMediaStreamSource(stream);
			source.connect(analyser);
			analyser.fftSize = 256;
			analyserRef.current = analyser;

			// Start level monitoring
			const dataArray = new Uint8Array(analyser.frequencyBinCount);
			const updateLevel = () => {
				if (!analyserRef.current) return;
				analyserRef.current.getByteFrequencyData(dataArray);
				const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
				setMicLevel(Math.min(100, (average / 128) * 100));
				animationFrameRef.current = requestAnimationFrame(updateLevel);
			};
			updateLevel();

			// Set up recorder
			const mediaRecorder = new MediaRecorder(stream);
			micTestRecorderRef.current = mediaRecorder;

			mediaRecorder.ondataavailable = (event) => {
				if (event.data.size > 0) {
					micTestChunksRef.current.push(event.data);
				}
			};

			mediaRecorder.onstop = () => {
				const blob = new Blob(micTestChunksRef.current, { type: 'audio/webm' });
				setMicTestAudioUrl(URL.createObjectURL(blob));
			};

			mediaRecorder.start();
		} catch (err) {
			console.error('Failed to start mic test:', err);
			setMicPermission('denied');
			toast.error(t('Failed to access microphone. Please check permissions.'));
		}
	};

	// Stop microphone test
	const stopMicTest = () => {
		if (animationFrameRef.current) {
			cancelAnimationFrame(animationFrameRef.current);
			animationFrameRef.current = null;
		}

		if (
			micTestRecorderRef.current &&
			micTestRecorderRef.current.state !== 'inactive'
		) {
			micTestRecorderRef.current.stop();
		}

		if (micTestStreamRef.current) {
			micTestStreamRef.current.getTracks().forEach((track) => {
				track.stop();
			});
			micTestStreamRef.current = null;
		}

		analyserRef.current = null;
		setIsMicTesting(false);
		setMicLevel(0);
	};

	// Reset mic test (to record again)
	const resetMicTest = () => {
		setMicTestAudioUrl(null);
		micTestChunksRef.current = [];
	};

	const formatTime = (seconds: number) => {
		const m = Math.floor(seconds / 60);
		const s = seconds % 60;
		return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
	};

	const getTimeStatus = () => {
		const percent = (timeLeft / testDurationInSeconds) * 100;
		if (percent <= 25) return 'danger';
		if (percent <= 50) return 'warning';
		return 'normal';
	};

	const timeStatus = getTimeStatus();

	const handleStartTest = () => {
		if (finishesAt) return;
		startTest();
		setTimeLeft(testDurationInSeconds);
		setIsTestStarted(true);

		// Enter fullscreen mode when test starts
		enterFullscreen();

		// If starting on Part 2, begin preparation
		if (currentPartNumber === 2) {
			startPreparation();
		}

		updateStudentHomework(
			{
				data: { finishes_after_minutes: testDurationInMinutes },
				studentHomeworkId: params!.homeworkId!,
			},
			{
				onSuccess: () => {
					toast.success(t('Test started. Good luck!'));
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		);
	};

	const handleFinishTest = (auto = false) => {
		if (auto) {
			updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			})
				.then(() => {
					endTest();
					toast.info(t('Time is up! Test has been submitted.'));
					setShowResults(true);
				})
				.catch((err) => {
					handleApiError(err);
				});
			return;
		}
		confirm({
			title: t('Finish Test'),
			body: t('Are you sure you want to finish the test?'),
			actionButton: t('Finish'),
			cancelButton: t('Cancel'),
			cancelActionDisabled: true,
		}).then(() => {
			endTest();
			navigate(-1);
		});
	};

	const handleComplete = async () => {
		try {
			setIsSubmitting(true);

			// Save current recording if exists before submitting
			if (audioBlob) {
				const saved = await saveCurrentAnswer();
				if (!saved) {
					toast.error(t('Failed to save recording. Please try again.'));
					setIsSubmitting(false);
					return;
				}
			}

			await updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			});

			// Exit fullscreen when submitting
			exitFullscreen();

			endTest();
			toast.success(t('Test submitted successfully'));
			setShowResults(true);
			setIsSubmitting(false);
		} catch (err) {
			handleApiError(err);
			setIsSubmitting(false);
		}
	};

	// Recording functions
	const startRecording = async () => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const mediaRecorder = new MediaRecorder(stream);
			mediaRecorderRef.current = mediaRecorder;
			audioChunksRef.current = [];

			mediaRecorder.ondataavailable = (event) => {
				if (event.data.size > 0) {
					audioChunksRef.current.push(event.data);
				}
			};

			mediaRecorder.onstop = () => {
				const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
				setAudioBlob(blob);
				setAudioUrl(URL.createObjectURL(blob));
				stream.getTracks().forEach((track) => {
					track.stop();
				});
			};

			mediaRecorder.start();
			setRecordingState('recording');
			setRecordingTime(0);
		} catch (err) {
			console.error('Failed to start recording:', err);
			toast.error(t('Failed to access microphone. Please check permissions.'));
		}
	};

	const pauseRecording = () => {
		if (mediaRecorderRef.current && recordingState === 'recording') {
			mediaRecorderRef.current.pause();
			setRecordingState('paused');
		}
	};

	const resumeRecording = () => {
		if (mediaRecorderRef.current && recordingState === 'paused') {
			mediaRecorderRef.current.resume();
			setRecordingState('recording');
		}
	};

	const stopRecording = () => {
		if (mediaRecorderRef.current) {
			mediaRecorderRef.current.stop();
			setRecordingState('stopped');
			if (recordingTimerRef.current) {
				clearInterval(recordingTimerRef.current);
			}
		}
	};

	// Part 2 preparation
	const startPreparation = () => {
		setIsPreparing(true);
		setPrepTimeLeft(prepTime * 60);
	};

	const skipPreparation = () => {
		setIsPreparing(false);
		setPrepTimeLeft(0);
		if (prepTimerRef.current) {
			clearInterval(prepTimerRef.current);
		}
	};

	const toggleFullscreen = () => {
		if (!isFullscreen) {
			enterFullscreen();
		} else {
			exitFullscreen();
		}
	};

	// Get global question number
	const getGlobalQuestionNumber = () => {
		let count = 0;
		for (let i = 0; i < currentSectionIndex; i++) {
			count +=
				sections[i]?.question_groups?.flatMap((g) => g.questions || []).length || 0;
		}
		return count + currentQuestionIndex + 1;
	};

	// Save current answer (upload audio and save to backend)
	const saveCurrentAnswer = async (): Promise<boolean> => {
		if (!audioBlob || !currentQuestion) {
			return true; // No recording to save, proceed
		}

		setIsSaving(true);
		try {
			// Create a File from the Blob for upload
			const audioFile = new File(
				[audioBlob],
				`speaking_${currentQuestion.id}_${Date.now()}.webm`,
				{
					type: 'audio/webm',
				},
			);

			// Upload the audio file
			const uploadResponse = await uploadFile({
				data: {
					file: audioFile,
					org_id: studentData?.active_org_id!,
				},
			});

			// Get the file ID from response
			const fileId = (uploadResponse as any)?.id;
			const fileUrl = (uploadResponse as any)?.url;

			if (!fileId) {
				throw new Error('Failed to get file ID from upload response');
			}

			// Check if answer already exists for this question
			const existingAnswer = studentAnswersMap.get(currentQuestion.id);

			// Save the answer with the file reference
			const payload: any = {
				student_homework_id: params!.homeworkId!,
				test_question_id: currentQuestion.id,
				answer_file_id: fileId,
				answer_file_url: fileUrl || '',
				answer_data: {
					recording_duration: recordingTime,
					part_number: currentPartNumber,
				},
			};

			// If answer already exists, include its ID to update
			if (existingAnswer?.id) {
				payload.id = existingAnswer.id;
			}

			const response = await postMutation.mutateAsync({ data: payload });

			// Update local state with the saved answer
			setStudentAnswersMap((prev) => {
				const newMap = new Map(prev);
				newMap.set(currentQuestion.id, {
					...response,
					audio_url: fileUrl,
				});
				return newMap;
			});

			queryClient.invalidateQueries({
				queryKey: ['student-homework-result'],
			});

			return true;
		} catch (err) {
			console.error('Failed to save answer:', err);
			handleApiError(err);
			return false;
		} finally {
			setIsSaving(false);
		}
	};

	// Navigate to next question (with save)
	const goToNextQuestion = async () => {
		// Save current recording if exists
		if (audioBlob) {
			const saved = await saveCurrentAnswer();
			if (!saved) {
				// If save failed, don't navigate
				toast.error(t('Failed to save recording. Please try again.'));
				return;
			}
		}

		// Reset recording state
		setRecordingState('idle');
		setRecordingTime(0);
		setAudioBlob(null);
		setAudioUrl(null);

		// Check if there are more questions in current section
		if (currentQuestionIndex < currentSectionQuestions.length - 1) {
			setCurrentQuestionIndex(currentQuestionIndex + 1);
		} else {
			// Move to next section
			if (currentSectionIndex < sections.length - 1) {
				const nextSectionIdx = currentSectionIndex + 1;
				setCurrentSectionIndex(nextSectionIdx);
				setCurrentQuestionIndex(0);
				// Start preparation if Part 2
				if (sections[nextSectionIdx]?.part_number === 2) {
					startPreparation();
				}
			}
		}
	};

	// Check if current question is the last one
	const isLastQuestion = () => {
		const isLastInSection =
			currentQuestionIndex >= currentSectionQuestions.length - 1;
		const isLastSection = currentSectionIndex >= sections.length - 1;
		return isLastInSection && isLastSection;
	};

	// Show review page
	if (showReview) {
		return (
			<SpeakingReviewPage
				sections={sections}
				studentAnswersMap={studentAnswersMap}
				onBackToResults={() => setShowReview(false)}
				onRefetchResults={handleRefetchResults}
			/>
		);
	}

	// Show results page
	if (showResults) {
		return (
			<SpeakingResultsPage
				sections={sections}
				studentAnswersMap={studentAnswersMap}
				onAllSections={onBackToSkillSelection}
				onViewReview={() => setShowReview(true)}
			/>
		);
	}

	// Start screen
	if (!isTestStarted && !finishesAt) {
		return (
			<Card className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
				<div className="text-center max-w-2xl w-full">
					<div className="mb-6 sm:mb-8">
						<div className="inline-flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-orange-100 text-orange-600 mb-4 sm:mb-6">
							<Mic className="h-7 w-7 sm:h-10 sm:w-10" />
						</div>
						<h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">
							IELTS Speaking Test
						</h1>
						<p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-4 sm:mb-6">
							{t('You are about to start the IELTS Speaking test.')}
						</p>
					</div>

					<div className="bg-muted/50 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 text-left">
						<h3 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">
							{t('Test Information')}
						</h3>
						<div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t('Total Parts')}:</span>
								<span className="font-medium">{sections.length}</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t('Duration')}:</span>
								<span className="font-medium">
									{testDurationInMinutes} {t('minutes')}
								</span>
							</div>
							{sections.map((section) => (
								<div key={section.id} className="flex justify-between">
									<span className="text-muted-foreground">
										Part {section.part_number}:
									</span>
									<span className="font-medium text-xs sm:text-sm">
										{section.part_number === 1
											? t('Interview')
											: section.part_number === 2
												? t('Long Turn (Cue Card)')
												: t('Discussion')}
									</span>
								</div>
							))}
						</div>
					</div>

					{/* Microphone Test Section */}
					<div className="bg-white border border-gray-200 rounded-lg p-6 mb-8 text-left">
						<div className="flex items-center justify-between mb-4">
							<h4 className="font-semibold text-gray-900 flex items-center gap-2">
								<Mic className="h-5 w-5" />
								{t('Microphone Check')}
							</h4>
							{micPermission === 'granted' && (
								<span className="text-green-600 text-sm flex items-center gap-1">
									<div className="w-2 h-2 bg-green-500 rounded-full" />
									{t('Access granted')}
								</span>
							)}
							{micPermission === 'denied' && (
								<span className="text-red-600 text-sm flex items-center gap-1">
									<div className="w-2 h-2 bg-red-500 rounded-full" />
									{t('Access denied')}
								</span>
							)}
						</div>

						{/* Permission denied warning */}
						{micPermission === 'denied' && (
							<div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
								<p className="text-red-700 text-sm">
									{t(
										'Microphone access is denied. Please enable it in your browser settings and refresh the page.',
									)}
								</p>
							</div>
						)}

						{/* Request permission button */}
						{micPermission === 'pending' && (
							<div className="mb-4">
								<p className="text-gray-600 text-sm mb-3">
									{t('Please grant microphone access to take this test.')}
								</p>
								<Button
									variant="outline"
									onClick={requestMicPermission}
									className="gap-2"
								>
									<Mic className="h-4 w-4" />
									{t('Allow Microphone Access')}
								</Button>
							</div>
						)}

						{/* Mic test controls */}
						{micPermission === 'granted' && (
							<div className="space-y-4">
								<p className="text-gray-600 text-sm">
									{t(
										'Test your microphone before starting. Record a short message and play it back to ensure everything is working.',
									)}
								</p>

								{/* Recording controls */}
								{!isMicTesting && !micTestAudioUrl && (
									<Button variant="outline" onClick={startMicTest} className="gap-2">
										<Mic className="h-4 w-4" />
										{t('Test Microphone')}
									</Button>
								)}

								{/* Recording in progress */}
								{isMicTesting && (
									<div className="space-y-3">
										<div className="flex items-center gap-3">
											<div className="flex items-center gap-2 text-red-600">
												<div className="w-3 h-3 bg-red-600 rounded-full animate-pulse" />
												<span className="font-medium text-sm">{t('Recording...')}</span>
											</div>
										</div>

										{/* Audio level indicator */}
										<div className="space-y-1">
											<div className="flex items-center justify-between text-xs text-gray-500">
												<span>{t('Audio Level')}</span>
												<span>{Math.round(micLevel)}%</span>
											</div>
											<div className="h-3 bg-gray-200 rounded-full overflow-hidden">
												<div
													className={cn(
														'h-full transition-all duration-75 rounded-full',
														micLevel > 70
															? 'bg-green-500'
															: micLevel > 30
																? 'bg-yellow-500'
																: 'bg-red-500',
													)}
													style={{ width: `${micLevel}%` }}
												/>
											</div>
											<p className="text-xs text-gray-500">
												{micLevel < 10
													? t('Speak louder or check your microphone')
													: micLevel < 30
														? t('Low audio level - try speaking louder')
														: t('Audio level looks good!')}
											</p>
										</div>

										<Button
											variant="destructive"
											size="sm"
											onClick={stopMicTest}
											className="gap-2"
										>
											<Square className="h-4 w-4" />
											{t('Stop Recording')}
										</Button>
									</div>
								)}

								{/* Playback */}
								{micTestAudioUrl && !isMicTesting && (
									<div className="space-y-3">
										<div className="flex items-center gap-2 text-green-600 mb-2">
											<div className="w-2 h-2 bg-green-500 rounded-full" />
											<span className="text-sm font-medium">
												{t('Recording complete')}
											</span>
										</div>
										<audio controls src={micTestAudioUrl} className="w-full h-10">
											<track kind="captions" />
										</audio>
										<div className="flex gap-2">
											<Button
												variant="outline"
												size="sm"
												onClick={() => {
													resetMicTest();
													startMicTest();
												}}
												className="gap-2"
											>
												<Mic className="h-4 w-4" />
												{t('Record Again')}
											</Button>
										</div>
									</div>
								)}
							</div>
						)}
					</div>

					<Button
						size="default"
						onClick={handleStartTest}
						disabled={isDisabled || micPermission === 'denied'}
						className="gap-2 bg-orange-600 hover:bg-orange-700 w-full sm:w-auto"
					>
						<PlayCircle className="h-4 w-4 sm:h-5 sm:w-5" />
						{t('Start Test')}
					</Button>

					{micPermission !== 'granted' && (
						<p className="text-amber-600 text-xs sm:text-sm mt-3">
							{t('Please grant microphone access before starting the test.')}
						</p>
					)}
				</div>
			</Card>
		);
	}

	// Part 2 Preparation Screen
	if (currentPartNumber === 2 && isPreparing) {
		return (
			<Card
				isDisabled={isDisabled}
				className="p-0 h-screen flex flex-col relative bg-[#f5f5f0]"
			>
				{/* Header */}
				<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 border-b bg-muted/30 px-3 sm:px-6 py-2 sm:py-3 flex-shrink-0">
					<div className="flex items-center gap-2 sm:gap-4">
						<Button
							variant="ghost"
							size="sm"
							onClick={() => {
								exitFullscreen();
								navigate(-1);
							}}
							className="gap-1 sm:gap-2 px-2 sm:px-3"
						>
							<ArrowLeft className="h-4 w-4" />
							<span className="hidden sm:inline">{t('Back')}</span>
						</Button>
						<Badge variant="outline" className="text-xs sm:text-sm">
							IELTS Speaking - Part 2
						</Badge>
					</div>
					<div
						className={cn(
							'flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 font-mono font-semibold text-sm sm:text-lg',
							'bg-blue-100 text-blue-700',
						)}
					>
						<Clock className="h-4 w-4 sm:h-5 sm:w-5" />
						{formatTime(timeLeft)}
					</div>
				</div>

				{/* Preparation Content */}
				<div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
					<div className="max-w-2xl w-full">
						{/* Cue Card */}
						<div className="bg-white rounded-xl shadow-lg p-4 sm:p-8 mb-6 sm:mb-8">
							<div className="flex items-center gap-2 mb-3 sm:mb-4 text-amber-600">
								<FileText className="h-4 w-4 sm:h-5 sm:w-5" />
								<span className="font-semibold text-sm sm:text-base">
									Candidate Task Card
								</span>
							</div>

							{/* Question/Topic */}
							{currentQuestion?.question_text && (
								<div
									className="prose prose-sm max-w-none mb-4 sm:mb-6"
									dangerouslySetInnerHTML={{ __html: currentQuestion.question_text }}
								/>
							)}

							{/* Section content if any */}
							{currentSection?.content && (
								<div
									className="prose prose-sm max-w-none text-gray-700"
									dangerouslySetInnerHTML={{ __html: currentSection.content }}
								/>
							)}
						</div>

						{/* Preparation Timer */}
						<div className="text-center">
							<p className="text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">
								{t('Preparation time remaining')}
							</p>
							<div className="text-4xl sm:text-5xl md:text-6xl font-mono font-bold text-gray-800 mb-4 sm:mb-6">
								{formatTime(prepTimeLeft)}
							</div>

							<Button
								variant="outline"
								size="default"
								onClick={skipPreparation}
								className="gap-2 w-full sm:w-auto"
							>
								<SkipForward className="h-4 w-4 sm:h-5 sm:w-5" />
								{t('Skip Preparation')}
							</Button>
						</div>
					</div>
				</div>
			</Card>
		);
	}

	// Main Test Interface
	return (
		<Card
			isDisabled={isDisabled}
			className="p-0 h-screen flex flex-col relative bg-white"
		>
			{/* Header */}
			<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 border-b bg-muted/30 px-3 sm:px-6 py-2 sm:py-3 flex-shrink-0">
				<div className="flex items-center gap-2 sm:gap-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => {
							exitFullscreen();
							navigate(-1);
						}}
						className="gap-1 sm:gap-2 px-2 sm:px-3"
					>
						<ArrowLeft className="h-4 w-4" />
						<span className="hidden sm:inline">{t('Orqaga')}</span>
					</Button>
					<div className="flex items-center gap-1 sm:gap-2">
						<Badge variant="outline" className="text-xs sm:text-sm">
							IELTS Speaking - Part {currentPartNumber}
						</Badge>
						<span className="text-muted-foreground text-xs sm:text-sm">
							{getGlobalQuestionNumber()} / {totalQuestions}
						</span>
					</div>
				</div>

				<div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
					{/* Timer */}
					<div
						className={cn(
							'flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 font-mono font-semibold text-sm sm:text-lg',
							timeStatus === 'danger'
								? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
								: timeStatus === 'warning'
									? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
									: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
						)}
					>
						<Clock
							className={cn(
								'h-4 w-4 sm:h-5 sm:w-5',
								timeStatus === 'danger' && 'animate-pulse',
							)}
						/>
						{formatTime(timeLeft)}
					</div>

					{/* Fullscreen toggle */}
					<Button
						variant="ghost"
						size="sm"
						onClick={toggleFullscreen}
						className="hidden sm:flex"
					>
						<Maximize2 className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{/* Main Content - Centered question */}
			<div className="flex-1 flex flex-col items-center justify-center p-8 pb-40">
				{/* Question Text - Centered and prominent */}
				<div className="max-w-2xl w-full text-center">
					{/* Part 2: Show Cue Card */}
					{currentPartNumber === 2 && (
						<div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-6 text-left">
							<div className="flex items-center gap-2 mb-3 text-amber-700">
								<FileText className="h-5 w-5" />
								<span className="font-semibold">Candidate Task Card</span>
							</div>
							{currentQuestion?.question_text && (
								<div
									className="prose prose-sm max-w-none"
									dangerouslySetInnerHTML={{ __html: currentQuestion.question_text }}
								/>
							)}
							{currentSection?.content && (
								<div
									className="prose prose-sm max-w-none mt-4 text-gray-700"
									dangerouslySetInnerHTML={{ __html: currentSection.content }}
								/>
							)}
						</div>
					)}

					{/* Regular question (Part 1 & 3) */}
					{currentPartNumber !== 2 && currentQuestion?.question_text && (
						<h1
							className="text-2xl font-bold text-gray-900"
							dangerouslySetInnerHTML={{ __html: currentQuestion.question_text }}
						/>
					)}
				</div>

				{/* Recording playback (when stopped) */}
				{recordingState === 'stopped' && audioUrl && (
					<div className="mt-8 w-full max-w-md">
						<AudioPlayer
							audioUrl={audioUrl}
							showSkipButtons={true}
							showVolumeControls={true}
						/>
						<div className="flex justify-center mt-3">
							<Button
								size="sm"
								variant="outline"
								onClick={() => {
									setRecordingState('idle');
									setRecordingTime(0);
									setAudioBlob(null);
									setAudioUrl(null);
								}}
								className="gap-2"
							>
								<Mic className="h-4 w-4" />
								{t('Record Again')}
							</Button>
						</div>
					</div>
				)}
			</div>

			{/* Simple control bar - above the navigation footer */}
			<div className="fixed bottom-14 left-0 right-0 bg-white border-t border-gray-100 z-30">
				<div className="flex items-center justify-between px-2 sm:px-4 py-2 sm:py-3">
					{/* Left: Record button */}
					<div className="flex-1">
						{recordingState === 'idle' && (
							<Button
								onClick={startRecording}
								className="gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6"
							>
								<Mic className="h-4 w-4" />
								{t('Record')}
							</Button>
						)}
						{recordingState === 'recording' && (
							<Button
								onClick={stopRecording}
								variant="destructive"
								className="gap-2 px-6"
							>
								<Square className="h-4 w-4" />
								{t('Stop')}
							</Button>
						)}
						{recordingState === 'paused' && (
							<div className="flex gap-2">
								<Button
									onClick={resumeRecording}
									className="gap-2 bg-green-600 hover:bg-green-700"
								>
									<Play className="h-4 w-4" />
									{t('Resume')}
								</Button>
								<Button onClick={stopRecording} variant="destructive" className="gap-2">
									<Square className="h-4 w-4" />
									{t('Stop')}
								</Button>
							</div>
						)}
						{recordingState === 'stopped' && (
							<Button
								onClick={() => {
									setRecordingState('idle');
									setRecordingTime(0);
									setAudioBlob(null);
									setAudioUrl(null);
								}}
								variant="outline"
								className="gap-2"
							>
								<Mic className="h-4 w-4" />
								{t('Record')}
							</Button>
						)}
					</div>

					{/* Center: Recording status */}
					<div className="flex-1 text-center">
						{isSaving ? (
							<span className="text-blue-500 font-medium flex items-center justify-center gap-2">
								<span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
								{t('Saving...')}
							</span>
						) : recordingState === 'recording' ? (
							<span className="text-red-500 font-medium flex items-center justify-center gap-2">
								<span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
								{t('Recording')}
							</span>
						) : recordingState === 'paused' ? (
							<span className="text-amber-500 font-medium">{t('On pause')}</span>
						) : recordingState === 'stopped' ? (
							<span className="text-green-600 font-medium">{t('Recorded')}</span>
						) : (
							<span className="text-gray-400">{t('Ready')}</span>
						)}
					</div>

					{/* Right: Next button */}
					<div className="flex-1 flex justify-end">
						{isLastQuestion() ? (
							<Button
								onClick={() => setShowSubmitDialog(true)}
								disabled={isSaving || recordingState === 'recording'}
								className="gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6"
							>
								{t('Submit')}
								<ChevronRight className="h-4 w-4" />
							</Button>
						) : (
							<Button
								onClick={goToNextQuestion}
								disabled={isSaving || recordingState === 'recording'}
								className="gap-2 bg-gray-900 hover:bg-gray-800 text-white px-6"
							>
								{isSaving ? t('Saving...') : t('Next')}
								<ChevronRight className="h-4 w-4" />
							</Button>
						)}
					</div>
				</div>
			</div>

			{/* Navigation footer - Fixed at bottom */}
			<TestNavigationFooter
				sections={sections}
				currentSectionIndex={currentSectionIndex}
				currentQuestionIndex={currentQuestionIndex}
				studentAnswersMap={studentAnswersMap}
				onSectionClick={(idx) => {
					setCurrentSectionIndex(idx);
					setCurrentQuestionIndex(0);
					setRecordingState('idle');
					setRecordingTime(0);
					setAudioBlob(null);
					setAudioUrl(null);
					if (sections[idx]?.part_number === 2) {
						startPreparation();
					}
				}}
				onQuestionClick={(_questionId, _sectionIdx, questionIdx) => {
					setCurrentQuestionIndex(questionIdx);
					setRecordingState('idle');
					setRecordingTime(0);
					setAudioBlob(null);
					setAudioUrl(null);
				}}
				onSubmitClick={() => setShowSubmitDialog(true)}
				isAnswerValid={(answer) =>
					!!(
						answer?.audio_url ||
						answer?.answer_file_id ||
						answer?.answer_file_url ||
						answer?.text_answer
					)
				}
				accentColor="orange"
			/>

			{/* Submit Confirmation Dialog */}
			<Dialog
				open={showSubmitDialog}
				onOpenChange={(open) => !isSubmitting && setShowSubmitDialog(open)}
			>
				<DialogContent>
					{isSubmitting ? (
						<div className="flex flex-col items-center justify-center py-8">
							<Loader />
							<p className="mt-4 text-sm text-gray-600">
								{t('Submitting your test...')}
							</p>
						</div>
					) : (
						<>
							<DialogHeader>
								<DialogTitle>{t('Submit Test')}</DialogTitle>
								<DialogDescription>
									{t(
										'Are you sure you want to submit your test? Your recordings will be reviewed by a teacher.',
									)}
								</DialogDescription>
							</DialogHeader>
							<DialogFooter>
								<Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
									{t('Cancel')}
								</Button>
								<Button onClick={handleComplete}>{t('Submit Test')}</Button>
							</DialogFooter>
						</>
					)}
				</DialogContent>
			</Dialog>
		</Card>
	);
}
