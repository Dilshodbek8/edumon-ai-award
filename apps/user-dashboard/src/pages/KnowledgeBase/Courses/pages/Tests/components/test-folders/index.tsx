import {
	useTestFolderControllerGetTestFoldersTree,
	type CreatorType,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import {
	TestFolderHeader,
	TestFolderTreeTable,
	TestFolderDrawer,
	Form,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import {
	testFolderFormSchema,
	type TestFolderFormSchemaType,
} from '@esm-front/shared/schema';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeferredValue, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';

interface TestFoldersProps {
	creatorType: string;
	onCreatorTypeChange: (value: string) => void;
}

export default function TestFolders({
	creatorType,
	onCreatorTypeChange,
}: TestFoldersProps) {
	const { userData } = useUserStore();
	const { course } = useSingleCourseStore();
	const [open, setOpen] = useState(false);
	const { take, page } = usePagination();
	const { t } = useTranslation();

	const form = useForm<TestFolderFormSchemaType>({
		resolver: zodResolver(testFolderFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: '',
			description: '',
			course_id: course?.id ?? undefined,
			subject_id: course?.subject_id ?? undefined,
			branches: userData?.active_branch_id ? [userData.active_branch_id] : [],
			parent_folder_id: undefined,
		},
	});

	const creatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Tashqi') },
			{ value: 'CLIENT', label: t('Shaxsiy') },
		],
		[t],
	);

	const [searchTerm, setSearchTerm] = useQueryState(
		'folder_search',
		parseAsString.withDefault(''),
	);

	const deferredQuery = useDeferredValue(searchTerm);

	const isClient = creatorType === 'CLIENT';

	const queryOptions = useMemo(
		() => ({
			...(isClient && {
				org_id: userData?.active_org_id as string,
				branch_id: userData?.active_branch_id || undefined,
			}),
			search: deferredQuery || undefined,
			subject_id: course?.subject_id || undefined,
			creator_type: (creatorType as CreatorType) || undefined,
			page: String(page),
			take: String(take),
		}),
		[
			isClient,
			userData?.active_org_id,
			userData?.active_branch_id,
			deferredQuery,
			course?.subject_id,
			creatorType,
			page,
			take,
		],
	);

	const { data: treeResponse, isLoading } =
		useTestFolderControllerGetTestFoldersTree<APIResponse<TestFolderResponseDto>>(
			queryOptions,
			{
				query: {
					enabled: !!userData?.active_org_id && !!course,
					queryKey: ['/api/test-folder/tree', removeFalseFields(queryOptions)],
				},
			},
		);

	const treeData = treeResponse?.data;
	const total = treeResponse?.meta?.total ?? 0;

	if (!userData) return null;

	return (
		<Form {...form}>
			<Wrapper>
				<TestFolderHeader
					setOpen={setOpen}
					total={total}
					setSearchTerm={setSearchTerm}
					creatorType={creatorType}
					onCreatorTypeChange={onCreatorTypeChange}
					creatorTypeOptions={creatorTypeOptions}
				/>
				<TestFolderTreeTable
					setOpen={setOpen}
					isLoading={isLoading}
					data={treeData}
				/>
				<Pagination total={total} />
				<TestFolderDrawer
					open={open}
					setOpen={setOpen}
					userData={userData}
					defaultCourseId={course?.id}
					defaultSubjectId={course?.subject_id}
				/>
			</Wrapper>
		</Form>
	);
}
