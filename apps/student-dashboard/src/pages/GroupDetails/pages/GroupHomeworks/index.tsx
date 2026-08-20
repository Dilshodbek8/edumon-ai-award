import {
	TestEntityTestType,
	type GroupDetailResponseDto,
	useGroupControllerFindOne,
	useStudentHomeworkControllerGetSingleStudentHomework,
	useStudentHomeworkControllerGetStudentHomeworkResult,
	type StudentHomeworkWithFullHomeworkDto,
} from '@esm-front/shared';
import { FullScreenLoader, Wrapper } from '@esm-front/shared-ui';
import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import { useEffect, type ReactNode } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { routePaths } from '../../../../routes/route-paths';
import { useTestSessionStore } from '../../../../store/test-session-store';
import AssignmentFileTypeView from './_components/assignment-file-view';
import { HomeworksTextView } from './_components/homework-text-view';
import { IELTSTestInterface } from './_components/ielts-test-interface';
import { QuizInterface } from './_components/quiz-interface';
import { VocabularyLearningInterface } from './_components/vocabulary-learning-interface';
import { useStudentHomeworkStore } from './store/student-homework-store';

const GroupHomework = () => {
	const { endTest } = useTestSessionStore();
	const {
		setStudentHomework,
		setStudentAnswers,
		setHomework,
		setBackUrl,
		reset,
	} = useStudentHomeworkStore();

	const location = useLocation();
	const params = useParams<{ homeworkId: string; groupId: string }>();

	// API
	const { data, isLoading } =
		useStudentHomeworkControllerGetSingleStudentHomework(params?.homeworkId!, {
			query: {
				queryKey: ['student-homework', params?.homeworkId, location],
			},
		});

	const { data: result, isLoading: resultLoading } =
		useStudentHomeworkControllerGetStudentHomeworkResult(params?.homeworkId!, {
			query: {
				enabled: data?.has_submitted,
				queryKey: [
					'student-homework-result',
					{ homeworkId: params?.homeworkId!, location },
				],
			},
		});

	const { data: singleGroup } =
		useGroupControllerFindOne<GroupDetailResponseDto>(
			params?.groupId!,
			{},
			{
				query: {
					queryKey: ['group', { groupId: params?.groupId! }],
				},
			},
		);

	// Reveal results / lock answers once the homework is "done": its timed
	// window has elapsed (finishes_at in the past) or a teacher graded it
	// (graded_at). Until then the student keeps editing and the score stays
	// hidden — so there's nothing to game. The backend enforces the same lock
	// on answer writes; this only drives the read-only UI + results view.
	const finishesAtRaw = data?.finishes_at;
	const isTimeExpired = finishesAtRaw
		? new Date(finishesAtRaw).getTime() <= Date.now()
		: false;
	const isGraded = Boolean(
		(data as { graded_at?: string | null } | undefined)?.graded_at,
	);
	const hasStudentEarned = isTimeExpired || isGraded;

	// Check if it's a test to show without breadcrumbs and wrapper
	const isTest =
		data?.homework?.submission_type === HomeworkThemeCreationDto.TEST;

	// Update store when data changes
	useEffect(() => {
		if (data) {
			setStudentHomework(data as unknown as StudentHomeworkWithFullHomeworkDto);
			// Also set homework from initial data so it's available before submission
			if (data.homework) {
				setHomework(data.homework);
			}
		}
	}, [data, setStudentHomework, setHomework]);

	useEffect(() => {
		if (result?.student_answers) {
			setStudentAnswers(result.student_answers);
		}
	}, [result, setStudentAnswers]);

	// Build the post-submit return URL: back to the group page anchored at this
	// homework's lecture, so the student lands on the right theme again. The
	// group page's `theme_id` query param is the student_attendance_date_id
	// (it matches the lecture accordion item id + drives the homeworks fetch) —
	// NOT homework.theme_id, which is a different entity and won't open it.
	useEffect(() => {
		const themeId = data?.student_attendance_date_id;
		if (!params?.groupId || !themeId) return;
		const query = new URLSearchParams();
		if (singleGroup?.name) query.set('groupName', singleGroup.name);
		query.set('theme_id', themeId);
		setBackUrl(`${routePaths.groups}/${params.groupId}?${query.toString()}`);
	}, [
		params?.groupId,
		data?.student_attendance_date_id,
		singleGroup?.name,
		setBackUrl,
	]);

	// Reset store on unmount
	useEffect(() => {
		return () => {
			reset();
		};
	}, [reset]);

	useEffect(() => {
		if (hasStudentEarned) {
			endTest();
		}
	}, [hasStudentEarned]);

	if (isLoading || resultLoading) {
		return <FullScreenLoader />;
	}

	// For test homeworks, render only the test interface without wrapper and breadcrumbs
	if (isTest) {
		return (
			<CheckHomeworkType
				readOnly={hasStudentEarned}
				hasStudentEarned={hasStudentEarned}
				finishesAt={result?.student_homework?.finishes_at!}
				studentHomework={data}
			/>
		);
	}

	// Like the test type: render the homework immersively (no breadcrumbs). Each
	// view owns its in-canvas back button + teacher-feedback card now, so this is
	// just the page shell.
	return (
		<Wrapper className="p-2 sm:p-4">
			<CheckHomeworkType
				readOnly={hasStudentEarned}
				hasStudentEarned={hasStudentEarned}
				finishesAt={result?.student_homework?.finishes_at!}
				studentHomework={data}
			/>
		</Wrapper>
	);
};

function CheckHomeworkType({
	readOnly,
	hasStudentEarned,
	finishesAt,
	studentHomework,
}: {
	readOnly: boolean;
	hasStudentEarned: boolean;
	finishesAt: string;
	studentHomework?: unknown;
}) {
	const { homework } = useStudentHomeworkStore();

	switch (homework?.submission_type) {
		case HomeworkThemeCreationDto.TEXT:
			return (
				<HomeworkContainer>
					<HomeworksTextView isDisabled={readOnly} />
				</HomeworkContainer>
			);
		case HomeworkThemeCreationDto.FILE:
			return (
				<HomeworkContainer>
					<AssignmentFileTypeView isDisabled={readOnly} />
				</HomeworkContainer>
			);
		case HomeworkThemeCreationDto.TEST: {
			const testType = (homework as any)?.test?.test_type;
			const isIELTS = testType === TestEntityTestType.IELTS_ACADEMIC;

			if (isIELTS) {
				return (
					<IELTSTestInterface
						finishesAt={finishesAt}
						isDisabled={readOnly}
						hasStudentEarned={hasStudentEarned}
					/>
				);
			}

			return (
				// Read-only is conveyed by hasStudentEarned (renders the results
				// view); don't also dim/disable the full-screen canvas, or the
				// student can't scroll to review their results.
				<QuizInterface
					finishesAt={finishesAt}
					isDisabled={false}
					hasStudentEarned={hasStudentEarned}
					homework={homework}
					studentHomework={studentHomework}
				/>
			);
		}
		case HomeworkThemeCreationDto.VOCABULARY:
			return (
				<HomeworkContainer>
					<VocabularyLearningInterface isDisabled={readOnly} />
				</HomeworkContainer>
			);
	}
}

function HomeworkContainer({ children }: { children: ReactNode }) {
	return (
		<div className="mx-auto w-full max-w-5xl rounded-lg bg-background p-1 sm:p-2">
			{children}
		</div>
	);
}

export default GroupHomework;
