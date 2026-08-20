import {
	handleApiError,
	useAdministrationControllerDeleteOrganization,
	useAdministrationControllerGetOrganizationFilteredList,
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
	DynamicBreadcrumbs,
	Form,
	Pagination,
	Wrapper,
	useConfirm,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { OrganizationType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2 } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../main';
import OrganizationForm from './components/organization-form';
import { OrganizationHeader } from './components/organization-header';
import { useOrganizationDataTableColumns } from './hooks/use-origination-table-columns';
import { type OrganizationFormSchemaType, organizationSchema } from './schema';

export default function Organization() {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const { page, take } = usePagination();

	const [id, setId] = useQueryState('id', parseAsString);
	const navigate = useNavigate();

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);
	const confirm = useConfirm();
	// Effective search term
	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const queryOptions = {
		page,
		take,
		search: deferredQuery,
	};

	const { data: organizations, isLoading } =
		useAdministrationControllerGetOrganizationFilteredList<
			APIResponse<OrganizationType>
		>(queryOptions, {
			query: {
				queryKey: ['administration/organization', removeFalseFields(queryOptions)],
			},
		});

	const updateOrganization = (orgId: string) => {
		setOpen(true);
		setId(orgId);
	};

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

	const deleteOrganizationMutation =
		useAdministrationControllerDeleteOrganization({
			mutation: {
				onSuccess: () => {
					toast.success(t("Muvaffaqiyatli o'chirildi"));
					queryClient.invalidateQueries({
						queryKey: ['administration/organization'],
					});
				},
				onError: (err) => handleApiError(err),
			},
		});

	const deleteOrganization = (id: string) => {
		confirm({
			title: t('Tashkilotni o`chirish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteOrganizationMutation.isPending,
		}).then(() => {
			deleteOrganizationMutation.mutateAsync({ id });
		});
	};

	const columns = useOrganizationDataTableColumns({
		updateOrganization,
		deleteOrganization,
	});

	// Form setup
	const form = useForm<OrganizationFormSchemaType>({
		resolver: zodResolver(organizationSchema(t, Boolean(id))),
		mode: 'onChange',
		defaultValues: {
			business_owner: {
				first_name: '',
				last_name: '',
				phone_number: '',
			},
			logo: undefined,
			name: '',
			phone_number: '',
			address: {
				city_id: undefined,
				country_id: undefined,
				district_id: undefined,
				house_number: '',
				latitude: undefined,
				longitude: undefined,
				street: '',
			},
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
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Tashkilotlar'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>
			<Wrapper>
				<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
					<CredenzaContent className="w-full md:max-w-5xl max-w-full p-0">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<Building2 className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="font-medium lg:text-lg text-base">
								{t("Tashkilot qo'shish")}
							</CredenzaTitle>
							<CredenzaDescription className="text-muted-foreground text-sm">
								{t(
									'Bu yerdan yangi tashkilot yaratishingiz va uni tahrirlashingiz mumkin.',
								)}
							</CredenzaDescription>
						</CredenzaHeader>
						<OrganizationForm close={setOpen} />
					</CredenzaContent>
				</Credenza>
				<OrganizationHeader
					setSearchTerm={setSearchTerm}
					total={organizations?.meta?.total!}
					setOpen={setOpen}
				/>
				<DataTable
					isLoading={isLoading}
					columns={columns}
					data={organizations?.data!}
					onRowClick={(row) => navigate(`/organizations/${row?.id}`)}
				/>
				<Pagination total={organizations?.meta?.total} />
			</Wrapper>
		</Form>
	);
}
