import {
	UserRoleTypeEnum,
	useAdministrationControllerGetUsers,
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
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { AdminUsersType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { Contact } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { ModeratorsForm } from './components/moderators-form';
import { ModeratorsHeader } from './components/moderators-header';
import { ModeratorsTableColumns } from './components/moderators-table/moderators-table-cols';
import { moderatorsSchema, type ModeratorsSchema } from './schema';

export default function ModeratorsPage() {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);

	const { page, take } = usePagination();

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const form = useForm<ModeratorsSchema>({
		resolver: zodResolver(moderatorsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			first_name: '',
			last_name: '',
			phone_number: '',
			virtual_role_id: '',
		},
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const queryOptions = {
		page: String(page),
		take: String(take),
		search: deferredQuery,
		user_type: UserRoleTypeEnum.MODERATOR,
	};

	const { data, isLoading } = useAdministrationControllerGetUsers<
		APIResponse<AdminUsersType>
	>(queryOptions, {
		query: {
			queryKey: ['administration/users', removeFalseFields(queryOptions)],
		},
	});

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		// Abort the previous request
		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take, abortControllerRef]);

	useEffect(() => {
		// Cleanup the abort controller
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	const [, setId] = useQueryState('id', parseAsString);

	const cols = ModeratorsTableColumns();

	// Confirm modal handler on open form isDirty check
	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			// If the modal is closing, remove the id query param
			if (!modalState) setId(null);
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaContent className="w-full max-w-full p-0 pb-0 md:max-w-xl">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Contact className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Yangi nazoratchilar qo'shish")}
						</CredenzaTitle>
						<CredenzaDescription className="my-2 text-muted-foreground">
							{t(
								"Bu yerdan yangi nazoratchi qo'shishingiz yoki nazoratchi malumotlarni o'zgartirishingiz mumkin",
							)}
						</CredenzaDescription>
					</CredenzaHeader>
					<ModeratorsForm setOpen={setOpen} />
				</CredenzaContent>
				<ModeratorsHeader
					setSearchTerm={setSearchTerm}
					setOpen={setOpen}
					total={data?.meta?.total || 0}
				/>
				<DataTable columns={cols} data={data?.data || []} isLoading={isLoading} />
				<Pagination total={data?.meta.total || 0} />
			</Credenza>
		</Form>
	);
}
