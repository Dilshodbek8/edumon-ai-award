import {
	usePermissionControllerGetResource,
	PermissionStructure,
	Scope,
	type PermissionEntity,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Pagination,
	Sheet,
	SheetContent,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import ChangePermssionGroupOrder from './components/change-permission-group-order';
import PermissionGroupForm from './components/permission-group-form';
import { PermissionGroupHeader } from './components/permission-group-header';
import { permissionGroupColumns } from './components/permission-group-table/permission-group-columns';
import { type PermissionGroupSchema, permissionGroupSchema } from './schema';

export default function PermissionGroup() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);
	const [isChangePermissionGroupOrderOpen, setIsChangePermissionGroupOrderOpen] =
		useState(false);

	const [scopeParam] = useQueryState('scope', parseAsString);
	const currentScope = (scopeParam as Scope) || Scope.OUTER;

	const { data, isLoading } = usePermissionControllerGetResource<
		APIResponse<PermissionEntity>
	>(
		{
			page,
			take,
			scope: currentScope,
			structure: PermissionStructure.SECTION,
		},
		{
			query: {
				queryKey: ['permission-section', { page, take, scope: currentScope, structure: PermissionStructure.SECTION }],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);

	const { columns } = permissionGroupColumns({ setOpen });

	const form = useForm<PermissionGroupSchema>({
		resolver: zodResolver(permissionGroupSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_en: '',
			name_uz: '',
			name_ru: '',
			parent_id: undefined,
			scope: Scope.OUTER,
		},
	});

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			form.reset();
		},
	});

	return (
		<Form {...form}>
			<Sheet
				open={isChangePermissionGroupOrderOpen}
				onOpenChange={setIsChangePermissionGroupOrderOpen}
			>
				<SheetContent className="w-full max-w-full px-0 md:max-w-4xl">
					<ChangePermssionGroupOrder permissionGroup={data?.data || []} />
				</SheetContent>
			</Sheet>
			<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
				<PermissionGroupHeader
					setIsChangePermissionGroupOrderOpen={setIsChangePermissionGroupOrderOpen}
					setOpen={setOpen}
					total={data?.meta?.total!}
				/>
				<DataTable
					isLoading={isLoading}
					columns={columns}
					data={data ? data?.data : []}
				/>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="w-full px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<ShieldAlert className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium text-lg">
							{t('Yangi ruxsatlar guruhini yaratish')}
						</CredenzaTitle>
						<CredenzaDescription className="my-2 font-normal text-gray-400 text-sm">
							{t(
								"Yangi ruxsatlar guruhini yaratish. Ruxsatlar guruhi ro'yhatida ko'rinadi",
							)}
						</CredenzaDescription>
					</CredenzaHeader>
					<PermissionGroupForm close={setOpen} />
				</CredenzaContent>
			</Credenza>
			<Pagination total={data?.meta?.total} />
		</Form>
	);
}
