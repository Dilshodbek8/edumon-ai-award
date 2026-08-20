import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	CreateDocMenuDtoType,
	handleApiError,
	useDocumentationControllerCreateMenu,
	useDocumentationControllerFindOneMenu,
	useDocumentationControllerUpdateMenu,
} from '@esm-front/shared';
import {
	Button,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
	ReactSelect,
	SheetFooter,
	Switch,
	type OptionType,
} from '@esm-front/shared-ui';
import type { DocsMenu } from '@esm-front/shared/types';
import {
	useEffect,
	useId,
	useMemo,
	type Dispatch,
	type SetStateAction,
} from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';
import IconPickerDialog from '../../components/icon-picker-dialog';
import type { DocsMenuSchema } from '../schema/menu';

interface DocumentationMenuDataTableFormProps {
	readonly setDrawerValues: Dispatch<SetStateAction<boolean>>;
	readonly menus: DocsMenu[];
}

export default function DocumentationMenuDataTableForm({
	setDrawerValues,
	menus,
}: DocumentationMenuDataTableFormProps) {
	const { t } = useTranslation();
	const [docMenuIdentifier, setDocMenuIdentifier] = useQueryState('docMenuIdentifier', parseAsString);
	const { translate } = useTranslationHook();
	const form = useFormContext<DocsMenuSchema>();

	const { data, isLoading: isDocMenuLoading } =
		useDocumentationControllerFindOneMenu<DocsMenu>(docMenuIdentifier!, {
			query: {
				queryKey: ['documentation-menu', { docMenuIdentifier }],
				enabled: !!docMenuIdentifier,
			},
		});

	function getNextOrder(menus: DocsMenu[], parentId?: string): number {
		if (!menus?.length) return 1;

		const siblings = menus.filter((menu) => menu.parent_id === parentId);

		if (!siblings.length) return menus.length + 1;

		const maxOrder = Math.max(...siblings.map((menu) => menu.order));
		return maxOrder + 1;
	}
	const { mutateAsync: createMenu, isPending: isCreatingMenu } =
		useDocumentationControllerCreateMenu({
			mutation: {
				onSuccess: () => {
					onClose();
					toast.success(t("Menu muvaffaqiyatli qo'shildi"));
					queryClient.invalidateQueries({
						queryKey: ['documentation-menus'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		});

	const { mutateAsync: updateMenu, isPending: isUpdatingMenu } =
		useDocumentationControllerUpdateMenu({
			mutation: {
				onSuccess: () => {
					onClose();
					toast.success(t('Menu muvaffaqiyatli yangilandi'));
					queryClient.invalidateQueries({
						queryKey: ['documentation-menus'],
					});
					setDocMenuIdentifier(null);
					form.reset();
				},
				onError: (err) => handleApiError(err),
			},
		});

	const {
		reset,
		handleSubmit,
		control,
		watch,
		formState: { isDirty, isValid },
	} = form;

	const parentMenuOptions: OptionType[] = useMemo(() => {
		if (!menus || !menus.length) return [];
		return menus.map((menu) => ({
			value: menu.id,
			label: `${translate(menu, 'title')} (${menu.type})`,
			isDisabled: menu.id === data?.parent_id,
		}));
	}, [menus]);

	function onClose() {
		setDrawerValues(false);
		reset();
	}

	useEffect(() => {
		reset({
			title_uz: data?.title_uz || '',
			title_ru: data?.title_ru || '',
			title_en: data?.title_en || '',
			is_active: data?.is_active || false,
			slug: data?.slug || undefined,
			icon: data?.icon || undefined,
			type: data?.type || CreateDocMenuDtoType.MENU,
			parent_id: data?.parent_id || undefined,
		});
	}, [data]);

	const id = useId();

	function onSubmit(values: DocsMenuSchema) {
		const calculatedOrder = docMenuIdentifier
			? data?.order || getNextOrder(menus, values.parent_id)
			: getNextOrder(menus, values.parent_id);

		const submitData = {
			...values,
			order: Math.max(1, calculatedOrder),
		};

		if (docMenuIdentifier) {
			updateMenu({
				id: docMenuIdentifier,
				data: submitData,
			});
		} else {
			createMenu({ data: submitData });
		}
	}

	const docMenuTypeOptions = Object.values(CreateDocMenuDtoType).map((type) => ({
		value: type,
		label: type,
	}));

	const isPending = isCreatingMenu || isUpdatingMenu;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="overflow-y-auto justify-between flex flex-col"
		>
			{isDocMenuLoading ? (
				<FullScreenLoader />
			) : (
				<div className="flex flex-col gap-4 px-4">
					<FormField
						control={control}
						name="title_uz"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2">
									<FormLabel htmlFor="title-uz" isRequired>
										{t('Menu nomi (uz)')}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											id="title-uz"
											autoFocus
											placeholder={t('Menu nomini kiriting')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={control}
						name="title_ru"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2">
									<FormLabel htmlFor="title-ru" isRequired>
										{t('Menu nomi (ru)')}
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											id="title-ru"
											placeholder={t('Menu nomini kiriting')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
					<FormField
						control={control}
						name="title_en"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2">
									<FormLabel htmlFor="title-en" isRequired>
										{t('Menu nomi (en)')}
									</FormLabel>
									<FormControl>
										<Input
											id="title-en"
											{...field}
											placeholder={t('Menu nomini kiriting')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						name="is_active"
						control={control}
						render={({ field }) => {
							return (
								<FormItem>
									<FormControl>
										<div className="border-input has-data-[state=checked]:border-primary/50 relative flex w-full items-start gap-2 rounded-md border p-4 shadow-xs outline-none">
											<Switch
												id={id}
												className="order-1 h-5 w-7 after:absolute after:inset-0 [&_span]:size-4 data-[state=checked]:[&_span]:translate-x-2.5 data-[state=checked]:[&_span]:rtl:-translate-x-2.5"
												aria-describedby={`${id}-description`}
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
											<div className="flex grow items-center gap-3">
												<div className="grid grow gap-2">
													<FormLabel htmlFor={id}>{t('Aktiv menu')}</FormLabel>
													<p
														id={`${id}-description`}
														className="text-muted-foreground text-xs"
													>
														It is used to determine if the menu item is active or not
													</p>
												</div>
											</div>
										</div>
									</FormControl>
								</FormItem>
							);
						}}
					/>

					<FormField
						control={control}
						name="icon"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2">
									<FormLabel htmlFor="icon">{t('Belgi (icon)')}</FormLabel>
									<FormControl>
										<IconPickerDialog
											onSelect={(iconName) => field.onChange(iconName)}
											selectedIcon={field.value}
										/>
									</FormControl>
									<FormDescription>{t('Icon begilish uchun bosing')}</FormDescription>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						control={control}
						name="parent_id"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2">
									<FormLabel htmlFor="doc-menu-item-parent">
										{t('Menu ota elementi')}
									</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											inputId="doc-menu-item-parent"
											options={parentMenuOptions}
											isSearchable={false}
											isClearable={true}
											isOptionDisabled={(option) => option.value === data?.id}
											placeholder={t('Menu ota elementini tanlang')}
										/>
									</FormControl>
									<FormDescription>Parent menu for this menu item</FormDescription>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						control={control}
						name="type"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2">
									<FormLabel htmlFor="doc-menu-item-type" isRequired>
										{t('Turi')}
									</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											inputId="doc-menu-item-type"
											options={docMenuTypeOptions}
											isSearchable={false}
											isClearable={true}
											placeholder={t('Turini tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<FormField
						control={control}
						name="slug"
						render={({ field }) => {
							return (
								<FormItem className="flex flex-col gap-2 mb-3">
									<FormLabel htmlFor="slug">{t("Yo'naltirish manzili (URL)")}</FormLabel>
									<FormControl>
										<Input
											id="slug"
											title="Slug can only contain lowercase letters, numbers, and hyphens."
											{...field}
											placeholder={t("Yo'naltirish manzilini kiriting")}
										/>
									</FormControl>
									<FormDescription>
										Slug can only contain lowercase letters, numbers, and hyphens.
									</FormDescription>
									<FormMessage />
								</FormItem>
							);
						}}
					/>
				</div>
			)}

			<SheetFooter className="sticky bottom-0 w-full px-4 py-5 border-t bg-background">
				<div className="flex flex-row gap-2 w-full">
					<Button
						variant="outline"
						className="w-full"
						type="button"
						onClick={onClose}
					>
						{t('Yopish')}
					</Button>
					<Button
						className="w-full"
						type="submit"
						loading={isPending}
						disabled={!isDirty || !isValid}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</SheetFooter>
		</form>
	);
}
