import {
	handleApiError,
	useTestFolderControllerUpdate,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import {
	Button,
	TreeTable,
	type TreeTableColumn,
	type TreeTableItem,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { formatDateLocal } from '@esm-front/shared/utils';
import { useQueryClient } from '@tanstack/react-query';
import {
	EditIcon,
	FileText,
	FolderOpen,
	MoreHorizontal,
	Trash2Icon,
	FolderIcon,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import {
	useCallback,
	useMemo,
	type Dispatch,
	type SetStateAction,
} from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useTestFolderDelete } from './useTestFolderDelete';

interface TestFolderTreeItem extends TreeTableItem {
	description?: string | null;
	course?: { id: string; name: string } | null;
	subject?: { id: string; name_uz: string; name_ru: string; name_en: string } | null;
	_count?: { tests?: number };
	created_at?: string | Date;
	children?: TestFolderTreeItem[];
}

interface Props {
	data?: TestFolderResponseDto[];
	isLoading?: boolean;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

function transformFoldersToTree(
	folders: TestFolderResponseDto[],
): TestFolderTreeItem[] {
	const transformFolder = (
		folder: TestFolderResponseDto,
	): TestFolderTreeItem => {
		const children = folder.child_folders?.map((child) =>
			transformFolder(child as TestFolderResponseDto),
		);

		return {
			id: folder.id,
			name: folder.name,
			description: folder.description,
			course: folder.course,
			subject: folder.subject,
			_count: folder._count as { tests?: number },
			created_at: folder.created_at,
			icon: children && children.length > 0 ? FolderOpen : FileText,
			children: children && children.length > 0 ? children : undefined,
		};
	};

	return folders.map(transformFolder);
}

export function TestFolderTreeTable({ data, isLoading, setOpen }: Props) {
	const { t } = useTranslation();
	const [, setId] = useQueryState(
		'folder_id',
		parseAsString.withDefault(''),
	);
	const { onViewFolderTests } = useTestContext();
	const { handleDeleteFolder } = useTestFolderDelete();
	const updateMutation = useTestFolderControllerUpdate();
	const queryClient = useQueryClient();

	const handleUpdateFolder = useCallback(
		(id: string) => {
			setOpen(true);
			setId(id);
		},
		[setOpen, setId],
	);

	const handleDragDrop = useCallback(
		(sourceItem: TestFolderTreeItem, targetItem: TestFolderTreeItem) => {
			const newParentId = targetItem.id || null;

			updateMutation.mutate(
				{
					id: sourceItem.id,
					data: {
						parent_folder_id: newParentId as string | undefined,
					},
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/test-folder'],
							exact: false,
						});
						toast.success(t("To'plam muvaffaqiyatli ko'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		},
		[updateMutation, t, queryClient],
	);

	const treeData = useMemo(() => {
		if (!data) return [];
		return transformFoldersToTree(data);
	}, [data]);

	const columns: TreeTableColumn<TestFolderTreeItem>[] = useMemo(
		() => [
			{
				key: 'name',
				label: t("To'plam nomi"),
				render: (item, _level, isSelected) => (
					<span
						className={
							isSelected ? 'font-semibold' : 'text-foreground'
						}
					>
						{item.name}
					</span>
				),
			},
			{
				key: 'description',
				label: t('Tavsif'),
				render: (item) =>
					item.description ? (
						<span className="truncate">{item.description}</span>
					) : (
						<span className="text-muted-foreground">
							{t("Tavsif yo'q")}
						</span>
					),
			},
			{
				key: 'subject',
				label: t('Fan'),
				render: (item) =>
					item.subject ? (
						<span className="truncate">{item.subject.name_uz}</span>
					) : (
						<span className="text-muted-foreground">-</span>
					),
			},
			{
				key: 'course',
				label: t('Kurs'),
				render: (item) =>
					item.course ? (
						<span className="truncate">{item.course.name}</span>
					) : (
						<span className="text-muted-foreground">-</span>
					),
			},
			{
				key: 'tests_count',
				label: t('Testlar'),
				width: 150,
				render: (item) => {
					const count = item._count?.tests || 0;
					if (count === 0) {
						return (
							<span className="text-muted-foreground">
								0 {t('ta')}
							</span>
						);
					}
					return (
						<button
							type="button"
							className="text-primary hover:underline cursor-pointer"
							onClick={(e) => {
								e.stopPropagation();
								onViewFolderTests?.(item.id);
							}}
						>
							{count} {t('ta')}
						</button>
					);
				},
			},
			{
				key: 'created_at',
				label: t('Yaratilgan'),
				render: (item) => (
					<span className="capitalize">
						{item.created_at
							? formatDateLocal(item.created_at as string)
							: '-'}
					</span>
				),
			},
			{
				key: 'actions',
				label: t('Amallar'),
				fixed: 'right',
				render: (item) => (
					<div className="flex items-center justify-center">
						<MoreHorizontal className="h-4 w-4 text-muted-foreground/40 group-hover:hidden" />
						<div className="hidden items-center justify-center gap-1.5 group-hover:flex">
							<Button
								variant="ghost"
								size="icon"
								className="size-8 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
								onClick={(e) => {
									e.stopPropagation();
									handleUpdateFolder(item.id);
								}}
							>
								<EditIcon className="h-4 w-4" />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								className="size-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
								onClick={(e) => {
									e.stopPropagation();
									handleDeleteFolder(item.id);
								}}
							>
								<Trash2Icon className="h-4 w-4" />
							</Button>
						</div>
					</div>
				),
			},
		],
		[t, handleUpdateFolder, handleDeleteFolder, onViewFolderTests],
	);

	if (!isLoading && (!data || data.length === 0)) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center">
				<Button
					variant="outline"
					size="icon"
					className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
				>
					<FolderIcon className="h-6 w-6" />
				</Button>
				<h3 className="mt-4 text-lg font-semibold">
					{t("To'plamlar ro'yhati mavjud emas")}
				</h3>
				<p className="text-sm text-muted-foreground">
					{t("Siz hali hech qanday to'plam qo'shmadingiz")}
				</p>
			</div>
		);
	}

	return (
		<TreeTable
			data={treeData}
			columns={columns}
			enableDragHandle
			isLoading={isLoading}
			onDocumentDrag={handleDragDrop}
		/>
	);
}
