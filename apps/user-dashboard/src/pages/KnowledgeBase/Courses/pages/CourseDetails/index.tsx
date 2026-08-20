import {
	type SyllabusControllerGetSyllabusParams,
	useCourseControllerFindOne,
	useSyllabusControllerGetSyllabus,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import {
	DataTable,
	DynamicBreadcrumbs,
	Form,
	Pagination,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { ISyllabusType, TCourse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, useQueryState } from 'nuqs';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSingleCourseStore } from '../../store/single-course-store';
import { useTranslation } from 'react-i18next';
import { AdditionalInformation } from './_components/additional-info';
import { ResponsiveSyllabusCard } from './_components/responsive-syllabus-card';
import { SyllabusCreateDialog } from './_components/syllabus-create-dialog';
import { SyllabusHeader } from './_components/syllabus-header';
import { useSyllabusTableColumns } from './_components/syllabus-table/columns';
import { courseSchema, type CourseSchemaType } from './_schema/course-schema';
import CourseVocabulary from '../Vocabulary';
import Tests from '../Tests';
import ResourcesView from '../Resources/view/resources';

export default function CourseDetails() {
	/** Query & Params */
	const params = useParams<{ id: string }>();
	/** States & Stores */
	const { page, take } = usePagination();
	const [open, setOpen] = useState(false);
	const [currentTab, setCurrentTab] = useQueryState('tab', parseAsString);

	const { t } = useTranslation();
	const location = useLocation();
	const navigate = useNavigate();

	const form = useForm<CourseSchemaType>({
		resolver: zodResolver(courseSchema(t)),
		mode: 'onChange',
		defaultValues: {
			can_be_shared: true,
			name: '',
		},
	});

	const { setCourse, clearCourse } = useSingleCourseStore();

	const { data: singleCourse, isLoading: singleCourseLoading } =
		useCourseControllerFindOne<TCourse>(params?.id ?? '', {
			query: {
				enabled: !!params?.id,
				queryKey: ['course', { id: params?.id }],
			},
		});

	useEffect(() => {
		if (singleCourse) {
			setCourse(singleCourse);
		}
		return () => clearCourse();
	}, [singleCourse, setCourse, clearCourse]);

	const queryParams: SyllabusControllerGetSyllabusParams = {
		course_id: params?.id ?? '',
		can_be_shared: false,
		page: String(page),
		take: String(take),
	};

	const isSyllabusTab = !currentTab || currentTab === 'syllabus';
	const hasVocabulary = !!(
		singleCourse as TCourse & { subject?: { language_code?: string } }
	)?.subject?.language_code;

	const { data, isLoading } = useSyllabusControllerGetSyllabus<
		APIResponse<ISyllabusType>
	>(queryParams, {
		query: {
			enabled: !!params?.id && isSyllabusTab,
			retry: false,
			queryKey: ['syllabus', queryParams],
		},
	});

	const { columns } = useSyllabusTableColumns({ setOpen });

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Kurslar'),
							link: '/learning-hub',
						},
						{
							link: location.pathname,
							title: singleCourse?.name || t('Kurs tafsilotlari'),
						},
					]}
				/>
			</div>
			<AdditionalInformation course={singleCourse} />
			<Tabs
				defaultValue={currentTab || 'syllabus'}
				value={currentTab || 'syllabus'}
				onValueChange={(value) => setCurrentTab(value)}
			>
				<TabsList className="m-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
					<TabsTrigger value="syllabus">{t("O'quv rejalari")}</TabsTrigger>
					<TabsTrigger value="tests">{t('Testlar')}</TabsTrigger>
					<TabsTrigger value="resources">{t('Resurslar')}</TabsTrigger>
					{hasVocabulary && (
						<TabsTrigger value="vocabulary">{t("Lug'at")}</TabsTrigger>
					)}
				</TabsList>
				<TabsContent value="syllabus">
					<Form {...form}>
						<Wrapper>
							<SyllabusHeader total={data?.meta?.total ?? 0} setOpen={setOpen} />
							<SyllabusCreateDialog open={open} setOpen={setOpen} />
							<DataTable
								empty={{
									subtitle: t("O'quv rejasi ro'yhati mavjud emas"),
									title: t("Siz hali hech qanday o'quv rejasi qo'shmadingiz"),
								}}
								isLoading={isLoading || singleCourseLoading}
								data={data?.data || []}
								columns={columns}
								onRowClick={(row) =>
									navigate(`/learning-hub/courses/syllabus-theme/${row?.id}`)
								}
								responsiveComponent={
									<ResponsiveSyllabusCard setOpen={setOpen} data={data?.data || []} />
								}
							/>
							<Pagination total={data?.meta?.total} />
						</Wrapper>
					</Form>
				</TabsContent>
				<TabsContent value="tests">{params?.id && <Tests />}</TabsContent>
				<TabsContent value="resources">
					<ResourcesView />
				</TabsContent>
				{hasVocabulary && (
					<TabsContent value="vocabulary">
						{params?.id && (
							<CourseVocabulary
								courseId={params.id}
								subjectId={singleCourse?.subject_id}
							/>
						)}
					</TabsContent>
				)}
			</Tabs>
		</>
	);
}
