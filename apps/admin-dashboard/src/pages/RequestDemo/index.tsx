import { useRequestForDemoControllerFindAll } from '@esm-front/shared';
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
	useFormConfirmationHandler,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { RequestDemoResponse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileQuestion, ListFilterIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import RequestDemoRefiner from './_components/request-demo-filter';
import { RequestDemoForm } from './_components/request-demo-form';
import { useRequestDemoTableCols } from './_hooks/request-demo-cols';
import {
	requestDemoFilterSchema,
	requestForDemoFormSchema,
	type TRequestDemoFilter,
	type TRequestForDemoForm,
} from './_schema';

export default function RequestDemoPage() {
	const { page, take } = usePagination();

	const { t } = useTranslation();
	const [open, setOpen] = useState(false);

	const [fromDate] = useQueryState('from_date', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [, setId] = useQueryState('id', parseAsString);
	const [, setFromDate] = useQueryState('from_date', parseAsString);
	const [, setToDate] = useQueryState('to_date', parseAsString);

	const { data, isLoading } = useRequestForDemoControllerFindAll<
		APIResponse<RequestDemoResponse>
	>(
		{
			from_date: fromDate ?? '',
			to_date: toDate ?? '',
		},
		{
			request: {
				params: {
					page,
					take,
				},
			},
			query: {
				queryKey: [
					'request-for-demo',
					{ page, take, from_date: fromDate, to_date: toDate },
				],
			},
		},
	);

	const hasFilterParams = [fromDate, toDate].some(Boolean);

	const form = useForm<TRequestDemoFilter>({
		resolver: zodResolver(requestDemoFilterSchema(t)),
		mode: 'onChange',
		defaultValues: {
			date: {
				from_date: fromDate ? new Date(fromDate) : undefined,
				to_date: toDate ? new Date(toDate) : undefined,
			},
		},
	});

	const [refinerOpen, setRefinerOpen] = useState(hasFilterParams || false);

	const requestForDemoForm = useForm<TRequestForDemoForm>({
		resolver: zodResolver(requestForDemoFormSchema(t)),
		mode: 'onChange',
	});

	function resetFilter() {
		form.reset();
		setFromDate(null);
		setToDate(null);
		setRefinerOpen(false);
	}

	const cols = useRequestDemoTableCols({ setOpen });

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: requestForDemoForm?.formState.isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			requestForDemoForm.reset();
		},
	});

	return (
		<Form {...requestForDemoForm}>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t("So'rovlar"),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<Wrapper className="flex flex-col gap-2">
				<Credenza open={open} onOpenChange={handleStateChange}>
					<CredenzaContent className="w-full max-w-full p-0 pb-0 md:max-w-xl">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<FileQuestion className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-3 font-medium">
								{t("Yangilanish so'rovi demosi")}
							</CredenzaTitle>
							<CredenzaDescription className="my-2 text-muted-foreground">
								{t('Shaxsiy soʻrovingizni shu yerda yangilashingiz mumkin')}
							</CredenzaDescription>
						</CredenzaHeader>
						<RequestDemoForm setOpen={setOpen} />
					</CredenzaContent>
					<Form {...form}>
						<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
							<div className="flex items-center gap-2">
								<h1 className="font-medium md:text-xl text-lg">
									{t("So'rovlar ro'yhati")}
								</h1>
								<span
									className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
									aria-live="polite"
								>
									{data?.meta?.total || 0
										? `${data?.meta?.total || 0} ${t('murojaat')}`
										: `${t('Mavjud emas')}`}
								</span>
							</div>
							<Button
								variant="secondary"
								size="md"
								onClick={() => setRefinerOpen((prev) => !prev)}
							>
								<ListFilterIcon className="h-5 w-5 mr-2" />
								{t('Filter')}
							</Button>
						</header>
						{refinerOpen && (
							<div className="flex items-center gap-2">
								<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
									<RequestDemoRefiner />
								</div>
								<Button variant="secondary" size="md" onClick={resetFilter}>
									{t('Tozalash')}
								</Button>
							</div>
						)}
					</Form>
					<DataTable columns={cols} data={data?.data || []} isLoading={isLoading} />
					<Pagination total={data?.meta?.total || 0} />
				</Credenza>
			</Wrapper>
		</Form>
	);
}
