import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export function useHandleUpdateSyllabusTheme(courseId?: string) {
	const navigate = useNavigate();
	const { id: syllabusThemeId } = useParams<{ id: string }>();

	const handleUpdateSyllabusTheme = useCallback(
		(id: string) => {
			if (!syllabusThemeId) return;

			const url = `/learning-hub/courses/syllabus-theme-create?id=${id}&syllabus-theme-id=${syllabusThemeId}${courseId ? `&course_id=${courseId}` : ''}`;
			navigate(url);
		},
		[navigate, syllabusThemeId, courseId],
	);

	return { handleUpdateSyllabusTheme };
}
