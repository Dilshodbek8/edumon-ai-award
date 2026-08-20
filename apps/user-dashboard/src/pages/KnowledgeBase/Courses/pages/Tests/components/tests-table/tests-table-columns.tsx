import type { TestResponseDto } from '@esm-front/shared';
import {
	useTestControllerUnlinkTest,
	useTestControllerCloneTest,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
	Badge,
} from '@esm-front/shared-ui';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import {
	EditIcon,
	MinusIcon,
	Trash2,
	FolderPlus,
	Link2,
	Unlink,
	Copy,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useDeleteTests } from '../../hooks/useDeleteTests';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { LinkToFolderDialog } from './link-to-folder-dialog';

export type TestsTableRow = TestResponseDto & {
	_count?: { questions: number };
	folder_links?: Array<{ id: string }>;
};

export function useIsTestEditable() {
	const { userData } = useUserStore();

	return useCallback(
		(test: TestsTableRow) => {
			if (test.creator_type === 'ADMINISTRATION') return false;
			if (
				test.creator_type === 'CLIENT' &&
				test.branch_id !== userData?.active_branch_id
			)
				return false;
			return true;
		},
		[userData?.active_branch_id],
	);
}

export function TestsColumn({ onRefetch }: { onRefetch?: () => void }) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { course } = useSingleCourseStore();
	const { userData } = useUserStore();
	const { take, page } = usePagination();
	const isTestEditable = useIsTestEditable();

	const { deleteTestById } = useDeleteTests();
	const unlinkMutation = useTestControllerUnlinkTest();
	const cloneMutation = useTestControllerCloneTest();

	const [linkDialogTest, setLinkDialogTest] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [cloneDialogTest, setCloneDialogTest] = useState<{
		id: string;
		name: string;
	} | null>(null);

	const handleUnlink = useCallback(
		async (linkId: string) => {
			try {
				await unlinkMutation.mutateAsync({
					id: linkId,
					params: {
						branch_id: userData?.active_branch_id || '',
						user_id: userData?.id || '',
					},
				});
				toast.success(t('Test papkadan olib tashlandi'));
				onRefetch?.();
			} catch {
				toast.error(t('Xatolik yuz berdi'));
			}
		},
		[unlinkMutation, userData, t, onRefetch],
	);

	const handleCloneWithFolder = useCallback(
		async (testId: string, folderId: string) => {
			if (!userData?.active_branch_id || !userData?.id || !userData?.active_org_id)
				return;
			try {
				const cloned = await cloneMutation.mutateAsync({
					data: {
						test_id: testId,
						test_folder_id: folderId,
						course_id: course?.id || undefined,
						branch_id: userData.active_branch_id,
						user_id: userData.id,
						organization_id: userData.active_org_id,
					},
				});
				toast.success(t('Test nusxasi yaratildi'));
				setCloneDialogTest(null);
				onRefetch?.();
				navigate(
					`/learning-hub/tests/create?testId=${(cloned as any).id}${course?.id ? `&course_id=${course.id}` : ''}`,
				);
			} catch (error: any) {
				const msg = error?.response?.data?.message || error?.message || '';
				toast.error(msg || t('Nusxalashda xatolik yuz berdi'));
			}
		},
		[cloneMutation, userData, t, onRefetch, navigate, course?.id],
	);

	const getActionsForRow = useCallback(
		(row: TestsTableRow): DataTableAction<TestsTableRow>[] => {
			const editable = isTestEditable(row);
			const isLinked = (row.folder_links?.length ?? 0) > 0;
			const linkId = row.folder_links?.[0]?.id;

			if (editable) {
				return [
					{
						icon: EditIcon,
						label: t('Tahrirlash'),
						variant: 'default',
						onClick: (r) =>
							navigate(
								`/learning-hub/tests/create?testId=${r?.id}${course?.id ? `&course_id=${course.id}` : ''}`,
							),
					},
					{
						label: t("O'chirish"),
						variant: 'destructive',
						icon: Trash2,
						onClick: (r) => deleteTestById(r.id),
					},
				];
			}

			const actions: DataTableAction<TestsTableRow>[] = [
				{
					icon: Copy,
					label: t('Nusxa olish va tahrirlash'),
					variant: 'default',
					onClick: (r) => setCloneDialogTest({ id: r.id, name: r.name }),
				},
			];

			if (isLinked && linkId) {
				actions.push({
					icon: Unlink,
					label: t('Papkadan olib tashlash'),
					variant: 'destructive',
					onClick: () => handleUnlink(linkId),
				});
			} else {
				actions.push({
					icon: FolderPlus,
					label: t("Papkaga qo'shish"),
					variant: 'default',
					onClick: (r) => setLinkDialogTest({ id: r.id, name: r.name }),
				});
			}

			return actions;
		},
		[isTestEditable, t, navigate, course?.id, deleteTestById, handleUnlink],
	);

	const columns: ExtendedColumnDef<TestsTableRow, string>[] = useMemo(
		() => [
			{
				cellId: '0',
				accessorKey: 'order',
				header: 'Nº',
				width: 30,
				cell: ({ row }) => {
					return calculatePaginatedRowIndex({
						rowIndex: row?.index,
						take,
						page,
					});
				},
			},
			{
				cellId: '1',
				accessorKey: 'name',
				header: t('Test nomi'),
				cell: ({ row }) => {
					const isLinked = (row.original.folder_links?.length ?? 0) > 0;
					return (
						<div className="flex items-center gap-2">
							<EllipsesText side="bottom" align="center" name={row?.original?.name} />
							{isLinked && (
								<Badge
									variant="outline"
									className="gap-1 px-1.5 py-0 text-[10px] text-muted-foreground"
								>
									<Link2 className="h-3 w-3" />
								</Badge>
							)}
						</div>
					);
				},
				width: 250,
			},
			{
				cellId: '2',
				accessorKey: 'test_type',
				header: t('Test turi'),
				cell: ({ row }) => {
					const testType = row?.original?.test_type;
					const typeLabels: Record<string, string> = {
						GENERAL: t('Umumiy testlar'),
						IELTS_ACADEMIC: 'IELTS',
					};
					return <span>{typeLabels[testType as string] || testType}</span>;
				},
				width: 120,
			},
			{
				cellId: '3',
				accessorKey: 'course_id',
				width: 250,
				header: t('Kurs nomi'),
				cell: ({ row }) => {
					if (row?.original?.course_id && row?.original?.course?.name) {
						return (
							<EllipsesText
								side="bottom"
								align="center"
								name={row.original.course.name}
							/>
						);
					}
					return <MinusIcon />;
				},
			},
			{
				cellId: '4',
				accessorKey: 'created_at',
				header: t('Yaratilgan sana'),
				cell: ({ row }) => {
					return (
						<span>
							{row?.original?.created_at
								? formatDateLocal(row.original.created_at)
								: '—'}
						</span>
					);
				},
				width: 150,
			},
			{
				cellId: '5',
				accessorKey: '_count',
				header: t('Savollar soni'),
				cell: ({ row }) => {
					return <span>{row?.original?._count?.questions}</span>;
				},
				width: 100,
			},
			{
				cellId: '6',
				accessorKey: 'actions',
				header: () => <span className="block text-center">{t('Amallar')}</span>,
				width: 100,
				fixed: 'right',
				cell: ({ row }) => {
					const actions = getActionsForRow(row.original);
					return <DataTableActions variant="inline" actions={actions} row={row} />;
				},
			},
		],
		[t, page, take, getActionsForRow],
	);

	return {
		columns,
		linkDialog: (
			<>
				{linkDialogTest && (
					<LinkToFolderDialog
						testId={linkDialogTest.id}
						testName={linkDialogTest.name}
						mode="link"
						open={!!linkDialogTest}
						onOpenChange={(open) => !open && setLinkDialogTest(null)}
						onLinked={onRefetch}
					/>
				)}
				{cloneDialogTest && (
					<LinkToFolderDialog
						testId={cloneDialogTest.id}
						testName={cloneDialogTest.name}
						mode="clone"
						open={!!cloneDialogTest}
						onOpenChange={(open) => !open && setCloneDialogTest(null)}
						onClone={handleCloneWithFolder}
					/>
				)}
			</>
		),
	};
}
