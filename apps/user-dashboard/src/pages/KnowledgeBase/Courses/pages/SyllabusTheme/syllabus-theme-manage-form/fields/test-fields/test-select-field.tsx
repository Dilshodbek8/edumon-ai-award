import {
	useCourseControllerFindOne,
	useTestControllerGetResource,
	useTestFolderControllerGetResource,
	type CourseEntity,
	type TestListResponseDto,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	TreeSelect,
	type TreeSelectNode,
} from '@esm-front/shared-ui';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { FileText, Folder } from 'lucide-react';
import { type FC, useCallback, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import type { TSyllabusFormValuesSchema } from '../../schema';

interface PaginatedFolderResponse {
	data: TestFolderResponseDto[];
	meta: { total: number; page: number; pageSize: number };
}

interface TestWithCount {
	id: string;
	name: string;
	test_folder_id?: string;
	_count?: { questions: number };
}

interface Props {
	readonly index: number;
	readonly homeworkIndex: number;
}

export const TestSelector: FC<Props> = ({ index, homeworkIndex }) => {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const { setValue } = useFormContext<TSyllabusFormValuesSchema>();
	const [courseId] = useQueryState('course_id', parseAsString);

	// Fetch course to get subject_id
	const { data: courseData } = useCourseControllerFindOne<CourseEntity>(
		courseId!,
		{
			query: {
				enabled: !!courseId,
			},
		},
	);

	const subjectId = courseData?.subject_id;

	// All folders for the subject (no pagination) — the tree needs the whole
	// hierarchy at once, not one level at a time.
	const { data: foldersData } =
		useTestFolderControllerGetResource<PaginatedFolderResponse>(
			{
				org_id: userData?.active_org_id as string,
				branch_id: userData?.active_branch_id as string,
				subject_id: subjectId,
				pageable: false,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!subjectId,
				},
			},
		);

	// All tests for the subject in one request. Previously tests were fetched per
	// folder, which forced the user to pick a folder first and hid the folder
	// context once the menu closed.
	const { data: testsData, refetch } =
		useTestControllerGetResource<TestListResponseDto>(
			{
				branch_id: userData?.active_branch_id as string,
				org_id: userData?.active_org_id as string,
				subject_id: subjectId,
				pageable: false,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id && !!subjectId,
				},
			},
		);

	const tests = useMemo(
		() => (testsData?.data ?? []) as unknown as TestWithCount[],
		[testsData],
	);

	/**
	 * Build the folder hierarchy and hang each test under its folder, so a test
	 * is always shown together with the folder path it lives in.
	 */
	const treeData = useMemo<TreeSelectNode[]>(() => {
		const folders = foldersData?.data ?? [];

		const testsByFolder = new Map<string, TestWithCount[]>();
		const orphanTests: TestWithCount[] = [];
		for (const test of tests) {
			if (test.test_folder_id) {
				const bucket = testsByFolder.get(test.test_folder_id);
				if (bucket) bucket.push(test);
				else testsByFolder.set(test.test_folder_id, [test]);
			} else {
				orphanTests.push(test);
			}
		}

		const toTestNode = (test: TestWithCount): TreeSelectNode => ({
			id: test.id,
			name: test.name,
			icon: FileText,
			meta: `${test._count?.questions ?? 0} ${t('savol')}`,
		});

		const childrenOf = new Map<string, TestFolderResponseDto[]>();
		const roots: TestFolderResponseDto[] = [];
		const folderIds = new Set(folders.map((f) => f.id));
		for (const folder of folders) {
			// A folder whose parent is outside this subject's set is treated as a
			// root so it can never disappear from the tree.
			const parentId =
				folder.parent_folder_id && folderIds.has(folder.parent_folder_id)
					? folder.parent_folder_id
					: undefined;
			if (parentId) {
				const bucket = childrenOf.get(parentId);
				if (bucket) bucket.push(folder);
				else childrenOf.set(parentId, [folder]);
			} else {
				roots.push(folder);
			}
		}

		// Guard against a cyclic parent chain in the data — without `seen` a cycle
		// would recurse until the stack blows.
		const buildFolder = (
			folder: TestFolderResponseDto,
			seen: Set<string>,
		): TreeSelectNode => {
			const nextSeen = new Set(seen).add(folder.id);
			const subFolders = (childrenOf.get(folder.id) ?? [])
				.filter((child) => !nextSeen.has(child.id))
				.map((child) => buildFolder(child, nextSeen));
			const folderTests = (testsByFolder.get(folder.id) ?? []).map(toTestNode);
			return {
				id: folder.id,
				name: folder.name,
				icon: Folder,
				// Folders are context only — the form value must be a test.
				selectable: false,
				children: [...subFolders, ...folderTests],
			};
		};

		const folderNodes = roots.map((folder) => buildFolder(folder, new Set()));

		// Tests with no folder would otherwise be unreachable in a folder-only tree.
		if (orphanTests.length > 0) {
			folderNodes.push({
				id: '__no_folder__',
				name: t('Papkasiz testlar'),
				icon: Folder,
				selectable: false,
				children: orphanTests.map(toTestNode),
			});
		}

		return folderNodes;
	}, [foldersData, tests, t]);

	const handleTestChange = useCallback(
		(testId: string | undefined, onChange: (value: any) => void) => {
			const selectedTest = tests.find((test) => test.id === testId);
			const questionCount = selectedTest?._count?.questions ?? 0;

			// test_folder_id is still part of the payload; derive it from the chosen
			// test instead of asking the user to select the folder separately.
			setValue(
				`themes.${index}.homeworks.${homeworkIndex}.test_folder_id`,
				selectedTest?.test_folder_id ?? '',
			);
			setValue(
				`themes.${index}.homeworks.${homeworkIndex}.test_count`,
				questionCount,
			);
			setValue(
				`themes.${index}.homeworks.${homeworkIndex}._max_test_count`,
				questionCount,
			);

			onChange(testId ?? '');
		},
		[tests, setValue, index, homeworkIndex],
	);

	return (
		<FormField
			name={`themes.${index}.homeworks.${homeworkIndex}.test_id`}
			render={({ field }) => (
				<FormItem className="w-full space-y-1">
					<FormLabel isRequired className="flex items-center gap-1.5">
						<Folder className="h-3.5 w-3.5 text-muted-foreground" />
						{t('Test')}
					</FormLabel>
					<FormControl>
						<TreeSelect
							variant="explorer"
							data={treeData}
							value={field.value || undefined}
							onChange={(value) => handleTestChange(value, field.onChange)}
							placeholder={t('Papka va testni tanlang')}
							searchPlaceholder={t('Test qidirish...')}
							emptyMessage={t('Test topilmadi')}
							noResultsMessage={t('Hech narsa topilmadi')}
							footer={
								<div className="border-t p-1">
									<a
										href="/learning-hub/tests/create"
										target="_blank"
										rel="noreferrer"
										onClick={() => {
											// Refresh on return so a newly created test shows up.
											window.addEventListener('focus', () => refetch(), {
												once: true,
											});
										}}
										className="block rounded-sm px-2 py-1.5 text-sm text-primary hover:bg-accent"
									>
										+ {t('Yangi test yaratish')}
									</a>
								</div>
							}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
};
