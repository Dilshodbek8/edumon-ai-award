import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';

import {
	usePermissionControllerGetResource,
	PermissionStructure,
	type PermissionEntity,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import type { APIResponse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeySquare } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import PermissionForm from './_components/permission-form';
import PermissionHeader from './_components/permission-header';
import { permissionTableColumns } from './_components/permission-table/permission-cols';
import { type PermissionSchema, permissionSchema } from './schema';

export default function Permission() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);
	// Defer the search value so typing doesn't refetch on every keystroke.
	const deferredSearch = useDeferredValue(searchTerm);

	const { data, isLoading } = usePermissionControllerGetResource<
		APIResponse<PermissionEntity>
	>(
		{
			page,
			take,
			structure: PermissionStructure.PERMISSION,
			...(deferredSearch ? { search: deferredSearch } : {}),
		},
		{
			query: {
				queryKey: [
					'permission',
					{
						page,
						take,
						structure: PermissionStructure.PERMISSION,
						search: deferredSearch,
					},
				],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);

	const { columns } = permissionTableColumns({
		setOpen,
	});

	const form = useForm<PermissionSchema>({
		resolver: zodResolver(permissionSchema(t)),
		mode: 'onChange',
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
			<PermissionHeader
				total={data?.meta?.total!}
				setOpen={setOpen}
				setSearchTerm={setSearchTerm}
			/>
			<DataTable
				isLoading={isLoading}
				columns={columns}
				data={data ? data?.data : []}
			/>
			<Pagination total={data?.meta?.total} />
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0 sm:w-full md:w-3/4">
					<CredenzaHeader className="w-full px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<KeySquare className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium text-lg">
							{t("Yangi ruxsat qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<PermissionForm close={setOpen} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
