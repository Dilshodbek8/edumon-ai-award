import {
	usePermissionControllerFindPermissionToCreateRole,
	Scope,
	type PermissionEntity,
} from '@esm-front/shared';
import {
	Form,
	Sheet,
	SheetContent,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import ChangeSectionPermissionOrder from './_components/change-permission-section-order';
import PermissionSectionDrawer from './_components/ps-drawer';
import { PsHeader } from './_components/ps-header';
import PermissionSectionTable from './_components/ps-table';
import { type PermissionGroupSchema, permissionSectionSchema } from './schema';

export default function PermissionSection() {
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);
	const [isOpen, setIsOpen] = useState<boolean>(false);

	const [scope] = useQueryState('ps_scope', parseAsString);

	const currentScope = (scope as Scope) || Scope.OUTER;

	const { data, isLoading } = usePermissionControllerFindPermissionToCreateRole<
		Array<PermissionEntity>
	>(
		{
			scope: currentScope,
		},
		{
			query: {
				queryKey: ['permission-sections', { scope: currentScope }],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);

	const form = useForm<PermissionGroupSchema>({
		resolver: zodResolver(permissionSectionSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_en: '',
			name_ru: '',
			name_uz: '',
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
			<Sheet open={isOpen} onOpenChange={setIsOpen}>
				<SheetContent className="w-full max-w-full px-0 md:max-w-4xl">
					<ChangeSectionPermissionOrder permissionSections={data || []} />
				</SheetContent>
			</Sheet>

			<PsHeader
				setOpen={setOpen}
				setChangeOrderSetter={setIsOpen}
				total={data?.length!}
			/>
			<PermissionSectionTable
				setOpen={setOpen}
				data={data || []}
				isLoading={isLoading}
			/>
			<PermissionSectionDrawer
				open={open}
				handleStateChange={handleStateChange}
				setOpen={setOpen}
			/>
		</Form>
	);
}
