import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	Button,
	ScrollArea,
	SheetClose,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
} from '@esm-front/shared-ui';
import type { DocsMenu } from '@esm-front/shared/types';
import { useQueryClient } from '@tanstack/react-query';
import { GripVertical } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { SortableList } from './sortable-list';

interface Props {
	readonly menus: DocsMenu[];
}

export default function ChangeDocsMenuOrder({ menus }: Props) {
	const [items, setItems] = useState(menus || []);
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const [overIndex, setOverIndex] = useState<number | null>(null);
	const { translate } = useTranslationHook();
	const queryClient = useQueryClient();

	const { t } = useTranslation();

	function handleUpdateItems() {
		const payload = items?.map((el) => {
			return {
				id: el.id,
				order: el.order,
			};
		});

		alert(JSON.stringify({ name: 'Nigga request body', payload }));

		queryClient.invalidateQueries({
			queryKey: ['documentation-menus'],
		});
		toast.success(t('Menular tartiblashtirildi'));
	}

	function handleCancel() {
		setActiveIndex(null);
		setOverIndex(null);
		setItems(menus);
	}

	const allowToSave = activeIndex === null || overIndex === null;

	return (
		<div className="flex flex-col justify-around">
			<SheetHeader className="px-4">
				<Button
					variant="outline"
					size="icon"
					className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
				>
					<GripVertical className="h-5 w-5" />
				</Button>
				<SheetTitle className="font-medium text-xl md:text-2xl">
					{t('Menularni tartiblash')}
				</SheetTitle>
				<SheetDescription className="relative">
					{t(
						'Shu yerdan siz menularni ketma ketligini tortish orqali joylashuvini o’zgartirishingiz mumkin.',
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
			<div className="flex flex-col justify-between h-screen">
				<ScrollArea className="p-4 relative flex-1 max-h-[calc(100vh-320px)]">
					<SortableList
						items={items}
						onChange={setItems}
						setActiveIndex={setActiveIndex}
						setOverIndex={setOverIndex}
						renderItem={(item) => (
							<SortableList.Item id={item.id}>
								<div className="flex items-center gap-2">
									<SortableList.DragHandle />
									<span className="text-sm">{translate(item, 'title')}</span>
								</div>
							</SortableList.Item>
						)}
					/>
				</ScrollArea>
				<SheetFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
					<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
						<SheetClose asChild>
							<Button
								variant="outline"
								disabled={false}
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
						</SheetClose>
						<Button
							full
							className="w-full"
							disabled={allowToSave}
							type="button"
							loading={false}
							onClick={handleUpdateItems}
						>
							{t('Saqlash')}
						</Button>
					</div>
				</SheetFooter>
			</div>
		</div>
	);
}
