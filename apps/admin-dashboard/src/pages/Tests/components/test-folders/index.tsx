import {
	useTestFolderControllerGetTestFoldersTree,
	useSubjectControllerFindAll,
	type TestFolderResponseDto,
	type SubjectResponseDto,
} from '@esm-front/shared';
import { usePagination, useCreateSelectOptions } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import {
	TestFolderHeader,
	TestFolderTreeTable,
	TestFolderDrawer,
	Form,
	Pagination,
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
import useUserStore from '../../../../store/useUserDataStore';

interface TestFoldersProps {
	creatorType: string;
	onCreatorTypeChange: (value: string) => void;
}

export default function TestFolders({ creatorType, onCreatorTypeChange }: TestFoldersProps) {
	const { userData } = useUserStore();
	const [open, setOpen] = useState(false);
	const { take, page } = usePagination();
	const { t } = useTranslation();

	const form = useForm<TestFolderFormSchemaType>({
		resolver: zodResolver(testFolderFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: '',
			description: '',
			course_id: undefined,
			subject_id: undefined,
			branches: userData?.active_branch_id
				? [userData.active_branch_id]
				: [],
			parent_folder_id: undefined,
		},
	});

	const creatorTypeOptions = useMemo(
		() => [
			{ value: 'ADMINISTRATION', label: t('Administration') },
			{ value: 'CLIENT', label: t("O'quv markazlar") },
		],
		[t],
	);

	const [subjectId, setSubjectId] = useQueryState(
		'subject_id',
		parseAsString.withDefault(''),
	);

	const { data: subjects } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(undefined, {
		query: {
			queryKey: ['subject'],
		},
	});

	const subjectOptions = useCreateSelectOptions(subjects, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const [searchTerm, setSearchTerm] = useQueryState(
		'folder_search',
		parseAsString.withDefault(''),
	);

	const deferredQuery = useDeferredValue(searchTerm);

	const queryOptions = useMemo(
		() => ({
			creator_type: (creatorType || undefined) as 'ADMINISTRATION' | 'CLIENT' | undefined,
			subject_id: subjectId || undefined,
			search: deferredQuery || undefined,
			page: String(page),
			take: String(take),
		}),
		[
			creatorType,
			subjectId,
			deferredQuery,
			page,
			take,
		],
	);

	const { data: treeResponse, isLoading } =
		useTestFolderControllerGetTestFoldersTree<
			APIResponse<TestFolderResponseDto>
		>(queryOptions, {
			query: {
				queryKey: [
					'/api/test-folder/tree',
					removeFalseFields(queryOptions),
				],
			},
		});

	const treeData = treeResponse?.data;
	const total = treeResponse?.meta?.total ?? 0;

	if (!userData) return null;

	return (
		<Form {...form}>
			<TestFolderHeader
				setOpen={setOpen}
				total={total}
				setSearchTerm={setSearchTerm}
				creatorType={creatorType}
				onCreatorTypeChange={onCreatorTypeChange}
				creatorTypeOptions={creatorTypeOptions}
				subjectId={subjectId}
				onSubjectChange={(value) => setSubjectId(value || null)}
				subjectOptions={subjectOptions}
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
				creatorType={creatorType as 'ADMINISTRATION' | 'CLIENT'}
			/>
		</Form>
	);
}
