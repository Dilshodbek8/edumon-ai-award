import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	handleApiError,
	permissionControllerChangeOrder,
	type PermissionEntity,
} from '@esm-front/shared';
import {
	Button,
	ScrollArea,
	SheetClose,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from '@esm-front/shared-ui';
import { useMutation } from '@tanstack/react-query';
import { GripVertical } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import { SortableList } from './sortable-list';

interface Props {
	readonly permissionSections: PermissionEntity[];
}

export default function ChangeSectionPermissionOrder({
	permissionSections,
}: Props) {
	const [items, setItems] = useState(permissionSections);
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const [overIndex, setOverIndex] = useState<number | null>(null);
	const { translate } = useTranslationHook();

	useEffect(() => {
		setItems(permissionSections);
	}, [permissionSections]);

	const changeOrderMutation = useMutation({
		mutationFn: (data: { data: Array<{ id: string; order: number }> }) =>
			permissionControllerChangeOrder(data),
	});

	const { t } = useTranslation();

	function handleUpdateItems() {
		const payload = items.map((el) => ({
			id: el.id,
			order: el.order ?? 0,
		}));

		changeOrderMutation.mutate(
			{ data: payload },
			{
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['permission-sections'],
					});
					toast.success(t("Ruxsatlar bo'limi tartiblashtirildi"));
				},
				onError: (err) => handleApiError(err),
			},
		);
	}

	function handleCancel() {
		setActiveIndex(null);
		setOverIndex(null);
		setItems(permissionSections);
	}

	return (
		<div className="flex h-full flex-col">
			<SheetHeader className="px-4">
				<Button
					variant="outline"
					size="icon"
					className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
				>
					<GripVertical className="h-5 w-5" />
				</Button>
				<SheetTitle className="font-medium text-xl md:text-2xl">
					{t("Ruxsatlar bo'limini tartiblash")}
				</SheetTitle>
				<SheetDescription className="relative">
					{t(
						"Shu yerdan siz ruxsatlar bo'limi ketma ketligini tortish orqali joylashuvini o'zgartirishingiz mumkin.",
					)}
				</SheetDescription>
				<Button
					onClick={handleCancel}
					disabled={activeIndex === null}
					variant="outline"
					className="w-max space-y-3"
				>
					{t("O'zgartirish larni bekor qilish")}
				</Button>
			</SheetHeader>
			<ScrollArea className="flex-1 p-4">
				<SortableList
					items={items}
					onChange={setItems}
					setActiveIndex={setActiveIndex}
					setOverIndex={setOverIndex}
					renderItem={(item) => (
						<SortableList.Item id={item.id}>
							<div className="flex items-center gap-2">
								<SortableList.DragHandle />
								<span className="text-sm">{translate(item, 'name')}</span>
							</div>
						</SortableList.Item>
					)}
				/>
			</ScrollArea>
			<SheetFooter className="border-t bg-background p-4">
				<div className="flex w-full justify-center gap-4 align-middle">
					<SheetClose asChild>
						<Button
							variant="outline"
							disabled={changeOrderMutation.isPending}
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</SheetClose>
					<Button
						full
						className="w-full"
						disabled={activeIndex === null || overIndex === null}
						type="button"
						loading={changeOrderMutation.isPending}
						onClick={handleUpdateItems}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</SheetFooter>
		</div>
	);
}
