import {
	useSyllabusControllerGetSingleSyllabus,
	useSyllabusControllerGetSyllabusThemes,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { DynamicBreadcrumbs, Pagination, Wrapper } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { ISyllabusType, SyllabusThemeType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import {
	Fragment,
	useDeferredValue,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';
import { SyllabusThemeHeader } from './_components/syllabus-theme-header';
import { SyllabusThemeDataTable } from './_components/syllabus-theme-table/syllabus-theme-table';

const SyllabusThemePage = () => {
	const { t } = useTranslation();
	const abortControllerRef = useRef<AbortController | null>(null);
	const params = useParams<{ id: string }>();
	const location = useLocation();
	const { page, take } = usePagination();
	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const { data: syllabusResult } =
		useSyllabusControllerGetSingleSyllabus<ISyllabusType>(params?.id!, {
			query: {
				enabled: !!params?.id,
				queryKey: ['syllabus', { id: params?.id }],
			},
		});

	const queryOptions = useMemo(
		() => ({
			page,
			take,
			search: deferredQuery,
			syllabus_id: params.id as string,
			course_id: syllabusResult?.course_id as string,
		}),
		[page, take, deferredQuery, params.id, syllabusResult?.course_id],
	);

	const { data: themes, isLoading } = useSyllabusControllerGetSyllabusThemes<
		APIResponse<SyllabusThemeType>
	>(queryOptions, {
		query: {
			enabled: !!syllabusResult?.course_id,
			queryKey: ['syllabus-themes', removeFalseFields(queryOptions)],
		},
	});

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take]);

	return (
		<Fragment>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Kurslar'),
							link: '/learning-hub?current=courses',
						},
						{
							title: t("O'quv rejalari"),
							link: `/learning-hub/courses/${syllabusResult?.course_id}`,
						},
						{
							title: t("Mavzular ro'yxati"),
							link: location.pathname,
						},
					]}
				/>
			</div>

			<Wrapper>
				<SyllabusThemeHeader
					curriculumData={syllabusResult}
					themes={themes!}
					setSearchTerm={setSearchTerm}
				/>
				<SyllabusThemeDataTable
					data={themes!}
					isLoading={isLoading}
					courseId={syllabusResult?.course_id}
				/>
				<Pagination total={themes?.meta?.total as number} />
			</Wrapper>
		</Fragment>
	);
};

export default SyllabusThemePage;
