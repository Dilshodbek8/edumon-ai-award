import {
	useTestControllerLinkTest,
	useTestFolderControllerGetResource,
	type TestFolderResponseDto,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	ReactSelect,
	Button,
} from '@esm-front/shared-ui';
import { FolderPlus, Copy, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';

interface LinkToFolderDialogProps {
	testId: string;
	testName: string;
	mode?: 'link' | 'clone';
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onLinked?: () => void;
	onClone?: (testId: string, folderId: string) => void;
}

export function LinkToFolderDialog({
	testId,
	testName,
	mode = 'link',
	open,
	onOpenChange,
	onLinked,
	onClone,
}: LinkToFolderDialogProps) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const { course } = useSingleCourseStore();
	const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

	const branchId = userData?.active_branch_id || '';
	const subjectId = course?.subject_id || '';

	const { data: foldersData, isLoading: isFoldersLoading } =
		useTestFolderControllerGetResource<APIResponse<TestFolderResponseDto>>(
			{
				org_id: userData?.active_org_id,
				branch_id: branchId,
				subject_id: subjectId || undefined,
				pageable: false,
			},
			{
				query: {
					enabled: open && !!branchId,
				},
			},
		);

	const folders = foldersData?.data ?? [];
	const folderOptions = folders.map((f) => ({
		value: f.id,
		label: f.name,
	}));

	const linkMutation = useTestControllerLinkTest();

	const isClone = mode === 'clone';
	const isPending = linkMutation.isPending;

	const handleSubmit = async () => {
		if (!selectedFolderId || !branchId || !userData?.id) return;

		if (isClone && onClone) {
			onClone(testId, selectedFolderId);
			return;
		}

		try {
			await linkMutation.mutateAsync({
				data: {
					test_id: testId,
					test_folder_id: selectedFolderId,
					branch_id: branchId,
					user_id: userData.id,
				},
			});
			toast.success(t("Test papkaga qo'shildi"));
			setSelectedFolderId(null);
			onOpenChange(false);
			onLinked?.();
		} catch {
			toast.error(t("Test papkaga qo'shishda xatolik"));
		}
	};

	const Icon = isClone ? Copy : FolderPlus;
	const title = isClone ? t('Nusxa olish va tahrirlash') : t("Papkaga qo'shish");
	const description = isClone
		? t("testni nusxalab papkangizga qo'shing")
		: t("testni o'z papkangizga qo'shing");
	const buttonLabel = isClone ? t('Nusxa olish') : t("Papkaga qo'shish");
	const pendingLabel = isClone ? t('Nusxalanmoqda...') : t("Qo'shilmoqda...");

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="w-full px-0 pb-0 sm:max-w-md">
				<SheetHeader className="px-4">
					<SheetTitle className="flex items-center gap-2">
						<Icon className="h-5 w-5" />
						{title}
					</SheetTitle>
				</SheetHeader>

				<div className="flex h-full flex-col">
					<div className="h-full space-y-4 px-4 pt-4">
						<p className="text-sm text-muted-foreground">
							<span className="font-medium text-foreground">{testName}</span>
							{' — '}
							{description}
						</p>

						<ReactSelect
							value={selectedFolderId || ''}
							onChange={(value) => setSelectedFolderId((value as string) || null)}
							options={folderOptions}
							isLoading={isFoldersLoading}
							isSearchable
							isClearable
							placeholder={t('Papkani tanlang')}
						/>
					</div>

					<SheetFooter className="sticky bottom-0 left-0 w-full border-t bg-background">
						<div className="flex w-full justify-center gap-4 p-4">
							<SheetClose asChild>
								<Button
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</SheetClose>
							<Button
								onClick={handleSubmit}
								disabled={!selectedFolderId || isPending}
								className="w-full"
							>
								{isPending ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										{pendingLabel}
									</>
								) : (
									<>
										<Icon className="mr-2 h-4 w-4" />
										{buttonLabel}
									</>
								)}
							</Button>
						</div>
					</SheetFooter>
				</div>
			</SheetContent>
		</Sheet>
	);
}
