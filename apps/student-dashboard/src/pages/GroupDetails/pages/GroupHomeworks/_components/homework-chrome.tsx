import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useStudentStore } from '../../../../../store/student-store';
import { useStudentHomeworkStore } from '../store/student-homework-store';
import { TeacherFeedbackCard } from './teacher-feedback-card';

/**
 * "Orqaga" — returns to the lecture's homework list (the group page anchored at
 * the theme via backUrl, falling back to browser history). Identical in look and
 * behaviour to the test's in-canvas back button, so every homework type carries
 * the same back affordance.
 */
export function HomeworkBackButton() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { backUrl } = useStudentHomeworkStore();

	return (
		<button
			type="button"
			onClick={() => (backUrl ? navigate(backUrl) : navigate(-1))}
			className="-ml-1 inline-flex w-max items-center gap-1.5 rounded-md px-1 py-0.5 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground"
		>
			<ArrowLeft className="h-4 w-4" />
			{t('Orqaga')}
		</button>
	);
}

/**
 * Teacher's grade + written feedback, shown inside the homework canvas once it's
 * graded (graded_at). Reads the homework + student stores itself, so every
 * homework type drops it in with `<HomeworkFeedback />` and stays consistent —
 * the same card the quiz results show. Renders nothing until graded.
 */
export function HomeworkFeedback() {
	const { studentHomework, homework } = useStudentHomeworkStore();
	const { studentData } = useStudentStore();

	const isGraded = Boolean(
		(studentHomework as { graded_at?: string | Date | null } | undefined)
			?.graded_at,
	);
	if (!isGraded) return null;

	return (
		<TeacherFeedbackCard
			score={(studentHomework as { score?: number } | undefined)?.score}
			feedback={(studentHomework as { feedback?: string } | undefined)?.feedback}
			maxScore={(homework as { max_score?: number } | undefined)?.max_score}
			organizationId={studentData?.active_org_id}
		/>
	);
}
