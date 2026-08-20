import {
	useTestControllerGetResource,
	useTestFolderControllerGetResource,
	CreatorType,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import { usePagination, useCreateSelectOptions } from '@esm-front/shared/hooks';
import { TestProvider } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Pagination,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../../../../../store/useUserDataStore';
import { TestsHeader } from './components/tests-header';
import { TestsTable } from './components/tests-table';
import TestFolders from './components/test-folders';
type TestTabValue = 'tests' | 'folders';

function TestsContent() {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const [testTab, setTestTab] = useQueryState('testTab', parseAsString);
	const { page, take } = usePagination();

	const [creatorType, setCreatorType] = useQueryState(
		'creator_type',
		parseAsString.withDefault(CreatorType.CLIENT),
	);

	const [folderId, setFolderId] = useQueryState(
		'test_folder_id',
		parseAsString.withDefault(''),
	);

	const isClient = creatorType === CreatorType.CLIENT;

	const queryOptions = useMemo(
		() => ({
			...(isClient && {
				branch_id: userData?.active_branch_id,
				org_id: userData?.active_org_id,
			}),
			page,
			take,
			test_folder_id: folderId || undefined,
			creator_type: (creatorType as CreatorType) || undefined,
		}),
		[
			isClient,
			userData?.active_branch_id,
			page,
			take,
			userData?.active_org_id,
			folderId,
			creatorType,
		],
	);

	const isTestsTab = testTab === 'tests';

	const {
		data,
		isLoading,
		refetch: refetchTests,
	} = useTestControllerGetResource(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id && isTestsTab,
			retry: false,
			queryKey: ['test', queryOptions],
		},
	});

	const { data: foldersResponse } = useTestFolderControllerGetResource<
		APIResponse<TestFolderResponseDto>
	>(
		{
			...(isClient && { branch_id: userData?.active_branch_id }),
			creator_type: (creatorType as CreatorType) || undefined,
			pageable: false,
		},
		{
			query: {
				enabled: isTestsTab,
				queryKey: [
					'/api/test-folder',
					creatorType,
					userData?.active_branch_id,
					'all',
				],
			},
		},
	);

	const folders = foldersResponse?.data || [];
	const folderOptions = useCreateSelectOptions(folders, {
		labelKey: 'name',
		valueKey: 'id',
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
				<TestFolders
					creatorType={creatorType || CreatorType.CLIENT}
					onCreatorTypeChange={(value) => setCreatorType(value)}
				/>
			</TabsContent>
			<TabsContent value="tests">
				<Wrapper>
					<TestsHeader
						totalTests={data?.meta?.total ?? 0}
						creatorType={creatorType || CreatorType.CLIENT}
						onCreatorTypeChange={(value) => setCreatorType(value)}
						folderId={folderId}
						setFolderId={setFolderId}
						folderOptions={folderOptions}
					/>
					<TestsTable
						data={data?.data || []}
						isLoading={isLoading}
						onRefetch={refetchTests}
					/>
					<Pagination total={data?.meta?.total} />
				</Wrapper>
			</TabsContent>
		</Tabs>
	);
}

export default function Tests() {
	const { userData } = useUserStore();
	const navigate = useNavigate();
	const [, setTestTab] = useQueryState('testTab', parseAsString);
	const [, setFolderId] = useQueryState(
		'test_folder_id',
		parseAsString.withDefault(''),
	);

	if (!userData) return null;

	return (
		<TestProvider
			creatorType="CLIENT"
			userData={userData}
			onCreateSuccess={() => navigate('/learning-hub/tests')}
			onNavigateToEdit={(testId) =>
				navigate(`/learning-hub/tests/create?testId=${testId}`)
			}
			onViewFolderTests={(folderId) => {
				setTestTab('tests');
				setFolderId(folderId);
			}}
			testListUrl="/learning-hub/tests"
			courseCreateUrl="/learning-hub/courses"
		>
			<TestsContent />
		</TestProvider>
	);
}
