import {
	CreateDocMenuDtoType,
	handleApiError,
	useDocumentationControllerFindAllMenus,
	useDocumentationControllerRemoveMenu,
} from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Sheet,
	SheetContent,
	useConfirm,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { DocsMenu } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { FilterIcon, PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';
import ChangeDocsMenuOrder from './change-menu-order';
import documentationDataTableColumns from './data-table/data-table-columns';
import DocumentationMenuDataTableForm from './data-table/data-table-form';
import DocumentationMenuRefiner from './documentation-menu-refiner';
import docsMenuSchema, {
	type DocsMenuRefinerSchema,
	docsMenuRefinerSchema,
	type DocsMenuSchema,
} from './schema/menu';

export default function DocumentationMenu() {
	const { t } = useTranslation();

	const [parentId, setParentId] = useQueryState('parent_id', parseAsString);
	const [seeOnlyActiveMenus] = useQueryState(
		'seeOnlyActiveMenus',
		parseAsString,
	);
	const [docMenuIdentifier, setDocMenuIdentifier] = useQueryState(
		'docMenuIdentifier',
		parseAsString,
	);

	const [drawerValues, setDrawerValues] = useState<boolean>(false);
	const [sortableDrawerOpen, setSortableDrawerOpen] = useState<boolean>(false);

	const refinerForm = useForm<DocsMenuRefinerSchema>({
		resolver: zodResolver(docsMenuRefinerSchema),
		mode: 'all',
		defaultValues: {
			parent_id: parentId ?? undefined,
			is_active: seeOnlyActiveMenus === 'true',
		},
	});

	useEffect(() => {
		refinerForm.reset({
			parent_id: parentId ?? undefined,
		});
	}, [parentId, refinerForm]);

	const [isRefinerOpen, setIsRefinerOpen] = useState(false);

	const menusParams = {
		parent_id: parentId ?? undefined,
	};

	const {
		data: menus,
		isLoading: isMenusLoading,
		error,
	} = useDocumentationControllerFindAllMenus<Array<DocsMenu>>(menusParams, {
		query: {
			queryKey: ['documentation-menus', menusParams],
		},
	});

	const confirm = useConfirm();

	const { mutateAsync: removeMenu, isPending: isRemoveMenuPending } =
		useDocumentationControllerRemoveMenu();

	function onMenuItemRemoveHandler(id: string) {
		confirm({
			title: t('Menu o`chirish'),
			body: t('Bu amal tanlangan menuni butunlay o`chiradi.'),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: isRemoveMenuPending,
		}).then((ok) => {
			if (!ok) return;
			removeMenu(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['documentation-menus'] });
						toast.success(t('Menu o`chirildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	function onMenuItemUpdateHandler(menuId: string) {
		setDocMenuIdentifier(menuId);
		setDrawerValues(true);
	}

	const form = useForm<DocsMenuSchema>({
		resolver: zodResolver(docsMenuSchema(t)),
		mode: 'all',
		defaultValues: {
			title_uz: '',
			title_ru: '',
			title_en: '',
			is_active: false,
			slug: undefined,
			icon: undefined,
			type: CreateDocMenuDtoType.MENU,
			parent_id: undefined,
		},
	});

	const columns = documentationDataTableColumns({
		onEditClick: onMenuItemUpdateHandler,
		onDeleteClick: onMenuItemRemoveHandler,
	});

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: form.formState.isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setDocMenuIdentifier(null);
			setDrawerValues(modalState);
			form.reset();
		},
	});

	function resetRefiner() {
		refinerForm.reset();
		setParentId(null);
		setIsRefinerOpen(false);
	}

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data?.message ?? 'Failed to load menus');
	}

	return (
		<div className="space-y-4">
			<Sheet open={sortableDrawerOpen} onOpenChange={setSortableDrawerOpen}>
				<SheetContent className="w-full max-w-full px-0 md:max-w-4xl">
					{menus?.length && <ChangeDocsMenuOrder menus={menus as Array<DocsMenu>} />}
				</SheetContent>
			</Sheet>

			<Credenza open={drawerValues} onOpenChange={handleStateChange}>
				<CredenzaContent className="p-0 max-w-full xl:max-w-screen-md w-full">
					<CredenzaHeader className="p-4">
						<CredenzaTitle>{t('Documentation menus')}</CredenzaTitle>
					</CredenzaHeader>
					<Form {...form}>
						<DocumentationMenuDataTableForm
							setDrawerValues={setDrawerValues}
							menus={menus as DocsMenu[]}
						/>
					</Form>
				</CredenzaContent>
			</Credenza>

			<div className="flex sm:items-center items-start justify-between gap-2 sm:flex-row flex-col border rounded-md p-4">
				<h2 className="text-lg font-semibold">{t('Documentation menus')}</h2>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						onClick={() => setSortableDrawerOpen((prev) => !prev)}
					>
						{t('Tartiblash')}
					</Button>
					<Button
						icon={<FilterIcon />}
						onClick={() => setIsRefinerOpen((prev) => !prev)}
						variant="secondary"
					>
						{t('Filtr')}
					</Button>
					<Button
						icon={<PlusIcon />}
						variant="default"
						size="md"
						onClick={() => setDrawerValues(true)}
					>
						{t('Yangi menyu qo`shish')}
					</Button>
				</div>
			</div>

			<Form {...refinerForm}>
				{isRefinerOpen && (
					<DocumentationMenuRefiner
						menus={menus as DocsMenu[]}
						resetRefiner={resetRefiner}
					/>
				)}
			</Form>

			<DataTable
				columns={columns}
				data={menus as DocsMenu[]}
				isLoading={isMenusLoading}
			/>
		</div>
	);
}
