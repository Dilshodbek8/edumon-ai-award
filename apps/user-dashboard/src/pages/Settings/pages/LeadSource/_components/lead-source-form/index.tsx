import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	useLeadBoardControllerGetLeadBoardSection,
	useLeadSourceControllerGetSingleLeadSource,
} from '@esm-front/shared';
import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormCheckbox,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	Loader,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { LeadSections, LeadSourceType } from '@esm-front/shared/types';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import {
	type Dispatch,
	type FC,
	type SetStateAction,
	memo,
	useEffect,
} from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLeadSourceFormSubmit } from '../../_hooks/use-lead-source-handler';
import { parseAsString, useQueryState } from 'nuqs';
import type { leadSourceFormSchemaType } from '../../_schema';

interface Props {
	readonly close: Dispatch<SetStateAction<PageActionsProps>>;
}

const LeadSourceForm: FC<Props> = memo(({ close }) => {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const [identifier] = useQueryState('id', parseAsString);
	const { data: singleLeadSource, isLoading: isLoadingLead } =
		useLeadSourceControllerGetSingleLeadSource<LeadSourceType>(identifier!, {
			query: {
				enabled: !!identifier,
			},
		});

	const { handleSubmit, formState, control, reset } =
		useFormContext<leadSourceFormSchemaType>();
	const { isDirty, isValid } = formState;

	/** get all lead sections method */
	const { data: leadSections, isLoading } =
		useLeadBoardControllerGetLeadBoardSection<Array<LeadSections>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const options = useCreateSelectOptions(leadSections, {
		labelKey: 'title',
		valueKey: 'id',
	});

	/** update lead source fields */
	useEffect(() => {
		if (identifier) {
			reset({
				name: singleLeadSource?.name!,
				lead_section_id: singleLeadSource?.standard_form?.lead_section_id!,
				show_lead_section: !!singleLeadSource?.standard_form?.lead_section_id,
			});
		}
	}, [identifier, singleLeadSource]);

	const fields = useWatch({ control: control });

	// Submit Validation Handler
	const { onSubmit, isPending } = useLeadSourceFormSubmit({
		close,
		singleLeadSource: singleLeadSource as LeadSourceType,
	});

	return (
		<>
			{isLoadingLead ? (
				<div className="flex h-screen flex-col items-center justify-center">
					<Loader />
				</div>
			) : (
				<form
					autoComplete="off"
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-full flex-col justify-around gap-2"
				>
					<div className="h-full px-4 pb-2 flex flex-col gap-2">
						<FormInput
							control={control}
							name="name"
							className="text-sm"
							placeholder={t('Manba nomini kiriting')}
							isRequired={true}
							label={t('Manba nomi')}
						/>

						<div className="flex items-center gap-1">
							<FormCheckbox
								control={control}
								name="show_lead_section"
								label={t('Standart shakl biriktiring')}
								disabled={Boolean(identifier)}
							/>
						</div>

						{fields?.show_lead_section && (
							<FormField
								control={control}
								name="lead_section_id"
								render={({ field }) => (
									<FormItem>
										<FormLabel isRequired>{t("Mijozlar bo'limi")}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												options={options}
												placeholder={t("Mijozlar bo'limini tanlang")}
												isLoading={isLoading}
												isClearable
												isDisabled={Boolean(identifier)}
												isSearchable
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}
					</div>

					<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
						<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
							<CredenzaClose asChild>
								<Button
									type="reset"
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button
								className="w-full"
								type="submit"
								disabled={!isValid || !isDirty}
								loading={isPending}
							>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
});

export default LeadSourceForm;
