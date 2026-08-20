import { Wrapper, DynamicBreadcrumbs } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { routePaths } from '../../routes/route-paths';
import { CourseDetails } from './_components/course-details';

export default function VocabularyCoursePage() {
	const { t } = useTranslation();
	const { courseId } = useParams();

	return (
		<>
			<div className="mx-2 my-3 sm:m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t("Lug'at"),
							link: routePaths.vocabulary,
						},
						{
							title: t('Kurs'),
							link: routePaths.vocabularyCourse.replace(':courseId', courseId || ''),
						},
					]}
				/>
			</div>
			<Wrapper className="p-2 sm:p-4">
				<div className="mx-auto w-full max-w-7xl">
					<CourseDetails />
				</div>
			</Wrapper>
		</>
	);
}
