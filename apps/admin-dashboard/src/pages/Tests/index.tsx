import {
	useTestControllerGetResource,
	useTestFolderControllerGetResource,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import { usePagination, useCreateSelectOptions } from '@esm-front/shared/hooks';
import { TestProvider } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import {
	DynamicBreadcrumbs,
	Pagination,
	Wrapper,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import { parseAsString, parseAsStringLiteral, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../store/useUserDataStore';
import { TestsHeader } from './components/tests-header';
import { TestsTable } from './components/tests-table';
import TestFolders from './components/test-folders';

type TestTabValue = 'tests' | 'folders';

const creatorTypeParser = parseAsStringLiteral([
	'ADMINISTRATION',
	'CLIENT',
] as const).withDefault('ADMINISTRATION');

function AdminTestsList() {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const { page, take } = usePagination();
	const [testTab, setTestTab] = useQueryState('testTab', parseAsString);

	const [creatorType, setCreatorType] = useQueryState(
		'creator_type',
		creatorTypeParser,
	);

	const [folderId, setFolderId] = useQueryState(
		'test_folder_id',
		parseAsString.withDefault(''),
	);

	const isTestsTab = testTab === 'tests';

	const { data: foldersResponse } = useTestFolderControllerGetResource<
		APIResponse<TestFolderResponseDto>
	>(
		{
			creator_type: creatorType || undefined,
			pageable: false,
		},
		{
			query: {
				enabled: isTestsTab,
				queryKey: ['/api/test-folder', creatorType, 'all'],
			},
		},
	);

	const folders = foldersResponse?.data || [];
	const folderOptions = useCreateSelectOptions(folders, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const selectedFolder = folderId
		? folders.find((f) => f.id === folderId)
		: undefined;

	const queryOptions = {
		page,
		take,
		creator_type: creatorType || undefined,
		test_folder_id: folderId || undefined,
		...(creatorType === 'CLIENT' && { branch_id: userData?.active_branch_id }),
	};

	const { data, isLoading } = useTestControllerGetResource(queryOptions, {
		query: {
			enabled: isTestsTab,
			retry: false,
			queryKey: ['test', queryOptions],
		},
	});

	return (
		<Tabs
			defaultValue={(testTab as TestTabValue) || 'folders'}
			value={(testTab as TestTabValue) || 'folders'}
			onValueChange={(value) => setTestTab(value)}
		>
			<TabsList className="m-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max">
				<TabsTrigger value="folders">{t("To'plamlar")}</TabsTrigger>
				<TabsTrigger value="tests">{t('Testlar')}</TabsTrigger>
			</TabsList>
			<TabsContent value="folders">
				<Wrapper>
					<TestFolders
						creatorType={creatorType || 'ADMINISTRATION'}
						onCreatorTypeChange={(value) =>
							setCreatorType(value as 'ADMINISTRATION' | 'CLIENT')
						}
					/>
				</Wrapper>
			</TabsContent>
			<TabsContent value="tests">
				<Wrapper>
					<TestsHeader
						totalTests={data?.meta?.total!}
						creatorType={creatorType || 'ADMINISTRATION'}
						onCreatorTypeChange={(value) =>
							setCreatorType(value as 'ADMINISTRATION' | 'CLIENT')
						}
						folderId={folderId}
						setFolderId={setFolderId}
						folderOptions={folderOptions}
						selectedFolderCourseId={selectedFolder?.course_id}
						selectedFolderSubjectId={selectedFolder?.subject_id}
					/>
					<TestsTable data={data?.data || []} isLoading={isLoading} />
					<Pagination total={data?.meta?.total} />
				</Wrapper>
			</TabsContent>
		</Tabs>
	);
}

export default function TestsPage() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const navigate = useNavigate();
	const [, setTestTab] = useQueryState('testTab', parseAsString);
	const [, setFolderId] = useQueryState(
		'test_folder_id',
		parseAsString.withDefault(''),
	);

	if (!userData) return null;

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/tests',
							title: t('Testlar'),
						},
					]}
				/>
			</div>
			<TestProvider
				creatorType="ADMINISTRATION"
				userData={userData}
				onCreateSuccess={() => navigate('/tests')}
				onNavigateToEdit={(testId) =>
					navigate(`/tests/create?testId=${testId}`)
				}
				onViewFolderTests={(folderId) => {
					setTestTab('tests');
					setFolderId(folderId);
				}}
				testListUrl="/tests"
				courseCreateUrl="/courses"
			>
				<AdminTestsList />
			</TestProvider>
		</>
	);
}
