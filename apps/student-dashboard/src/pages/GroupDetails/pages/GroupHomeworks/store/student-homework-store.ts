import type {
	StudentHomeworkDetailDto,
	StudentHomeworkWithFullHomeworkDto,
	StudentAnswerWithQuestionDto,
} from '@esm-front/shared';
import { create } from 'zustand';

// Test UI state - shared across all test interfaces (Reading, Listening, Writing, Speaking)
type TestUIState = {
	// Navigation
	currentSectionIndex: number;
	currentQuestionIndex: number;

	// Test status
	isTestStarted: boolean;
	isFullscreen: boolean;
	isSubmitting: boolean;

	// Timer
	timeLeft: number;

	// Dialogs/Views
	showSubmitDialog: boolean;
	showResults: boolean;
	showCorrectAnswers: boolean;

	// Answers map (questionId -> answer)
	studentAnswersMap: Map<string, any>;
};

type TestUIActions = {
	// Navigation
	setCurrentSectionIndex: (index: number) => void;
	setCurrentQuestionIndex: (index: number) => void;

	// Test status
	setIsTestStarted: (started: boolean) => void;
	setIsFullscreen: (fullscreen: boolean) => void;
	setIsSubmitting: (submitting: boolean) => void;

	// Timer
	setTimeLeft: (time: number) => void;
	decrementTimeLeft: () => void;

	// Dialogs/Views
	setShowSubmitDialog: (show: boolean) => void;
	setShowResults: (show: boolean) => void;
	setShowCorrectAnswers: (show: boolean) => void;

	// Answers
	setStudentAnswersMap: (
		mapOrUpdater:
			| Map<string, any>
			| ((prev: Map<string, any>) => Map<string, any>),
	) => void;
	updateStudentAnswer: (questionId: string, answer: any) => void;
	getStudentAnswersMap: () => Map<string, any>;

	// Fullscreen helpers
	enterFullscreen: () => void;
	exitFullscreen: () => void;

	// Reset test UI state
	resetTestUI: () => void;
};

type StudentHomeworkStore = {
	// Data from /api/student-homework/:id
	studentHomework: StudentHomeworkWithFullHomeworkDto | undefined;
	setStudentHomework: (homework: StudentHomeworkWithFullHomeworkDto) => void;

	// Data from /api/student-homework/result/:id
	studentAnswers: StudentAnswerWithQuestionDto[];
	setStudentAnswers: (answers: StudentAnswerWithQuestionDto[]) => void;

	homework: StudentHomeworkDetailDto | undefined;
	setHomework: (homework: StudentHomeworkDetailDto) => void;

	// Where to send the student after they submit — the group page anchored at
	// this homework's theme (e.g. /groups/:id?groupName=A1&theme_id=...).
	backUrl: string | undefined;
	setBackUrl: (url: string) => void;

	// Test UI state
	testUI: TestUIState;
} & TestUIActions & {
		// Reset all data
		reset: () => void;
	};

const initialTestUIState: TestUIState = {
	currentSectionIndex: 0,
	currentQuestionIndex: 0,
	isTestStarted: false,
	isFullscreen: false,
	isSubmitting: false,
	timeLeft: 0,
	showSubmitDialog: false,
	showResults: false,
	showCorrectAnswers: false,
	studentAnswersMap: new Map(),
};

export const useStudentHomeworkStore = create<StudentHomeworkStore>()(
	(set, get) => ({
		studentHomework: undefined,
		setStudentHomework: (homework) => {
			set({ studentHomework: homework });
		},

		studentAnswers: [],
		setStudentAnswers: (answers) => {
			set({ studentAnswers: answers });
		},

		homework: undefined,
		setHomework: (homework) => {
			set({ homework });
		},

		backUrl: undefined,
		setBackUrl: (url) => {
			set({ backUrl: url });
		},

		// Test UI state
		testUI: { ...initialTestUIState },

		// Navigation
		setCurrentSectionIndex: (index) => {
			set((state) => ({
				testUI: { ...state.testUI, currentSectionIndex: index },
			}));
		},
		setCurrentQuestionIndex: (index) => {
			set((state) => ({
				testUI: { ...state.testUI, currentQuestionIndex: index },
			}));
		},

		// Test status
		setIsTestStarted: (started) => {
			set((state) => ({
				testUI: { ...state.testUI, isTestStarted: started },
			}));
		},
		setIsFullscreen: (fullscreen) => {
			set((state) => ({
				testUI: { ...state.testUI, isFullscreen: fullscreen },
			}));
		},
		setIsSubmitting: (submitting) => {
			set((state) => ({
				testUI: { ...state.testUI, isSubmitting: submitting },
			}));
		},

		// Timer
		setTimeLeft: (time) => {
			set((state) => ({
				testUI: { ...state.testUI, timeLeft: time },
			}));
		},
		decrementTimeLeft: () => {
			set((state) => ({
				testUI: {
					...state.testUI,
					timeLeft: Math.max(0, state.testUI.timeLeft - 1),
				},
			}));
		},

		// Dialogs/Views
		setShowSubmitDialog: (show) => {
			set((state) => ({
				testUI: { ...state.testUI, showSubmitDialog: show },
			}));
		},
		setShowResults: (show) => {
			set((state) => ({
				testUI: { ...state.testUI, showResults: show },
			}));
		},
		setShowCorrectAnswers: (show) => {
			set((state) => ({
				testUI: { ...state.testUI, showCorrectAnswers: show },
			}));
		},

		// Answers
		setStudentAnswersMap: (mapOrUpdater) => {
			set((state) => {
				const newMap =
					typeof mapOrUpdater === 'function'
						? mapOrUpdater(state.testUI.studentAnswersMap)
						: mapOrUpdater;
				return {
					testUI: { ...state.testUI, studentAnswersMap: newMap },
				};
			});
		},
		updateStudentAnswer: (questionId, answer) => {
			set((state) => {
				const newMap = new Map(state.testUI.studentAnswersMap);
				newMap.set(questionId, answer);
				return {
					testUI: { ...state.testUI, studentAnswersMap: newMap },
				};
			});
		},
		getStudentAnswersMap: () => {
			return get().testUI.studentAnswersMap;
		},

		// Fullscreen helpers
		enterFullscreen: () => {
			if (!document.fullscreenElement) {
				document.documentElement.requestFullscreen().catch(() => {
					// Fullscreen request may fail if not triggered by user gesture
				});
			}
			set((state) => ({
				testUI: { ...state.testUI, isFullscreen: true },
			}));
		},
		exitFullscreen: () => {
			if (document.fullscreenElement) {
				document.exitFullscreen().catch(() => {});
			}
			set((state) => ({
				testUI: { ...state.testUI, isFullscreen: false },
			}));
		},

		// Reset test UI state
		resetTestUI: () => {
			set({ testUI: { ...initialTestUIState, studentAnswersMap: new Map() } });
		},

		reset: () => {
			set({
				studentHomework: undefined,
				studentAnswers: [],
				homework: undefined,
				backUrl: undefined,
				testUI: { ...initialTestUIState, studentAnswersMap: new Map() },
			});
		},
	}),
);
