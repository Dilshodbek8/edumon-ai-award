import { useAdministrationControllerGetOrganizationById } from '@esm-front/shared';
import {
	Button,
	CredenzaFooter,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	PhoneInput,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from '@esm-front/shared-ui';
import type { OrganizationType } from '@esm-front/shared/types';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useSubmitOrganizationHandler from '../hooks/use-submit-organization-handler';
import type { OrganizationFormSchemaType } from '../schema';
import { OrgAddress } from './org-address';
import { OrganizationLogoField } from './organization-logo';

interface Props {
	readonly close: (value: boolean) => void;
}

export default function OrganizationForm({ close }: Props) {
	const { t } = useTranslation();

	const [id] = useQueryState('id', parseAsString);

	const form = useFormContext<OrganizationFormSchemaType>();
	const organizationIdentifier = id;

	const { data: singleOrganization, isLoading: isSingleLoading } =
		useAdministrationControllerGetOrganizationById<OrganizationType>(
			organizationIdentifier!,
			{
				query: {
					enabled: !!organizationIdentifier,
				},
			},
		);

	const { onSubmit, isPending } = useSubmitOrganizationHandler({
		close,
	});

	const { handleSubmit, control, reset } = form;

	useEffect(() => {
		if (singleOrganization && organizationIdentifier) {
			reset({
				name: singleOrganization.name,
				phone_number: singleOrganization.phone_number,
				address: {
					city_id: singleOrganization?.address?.city_id,
					country_id: singleOrganization?.address?.country_id,
					district_id: singleOrganization?.address?.district_id,
					house_number: singleOrganization?.address?.house_number,
					latitude: singleOrganization?.address?.latitude,
					longitude: singleOrganization?.address?.longitude,
					street: singleOrganization?.address?.street,
					id: singleOrganization?.address?.id,
				},
				business_owner: {
					first_name: singleOrganization.business_owner.first_name,
					last_name: singleOrganization.business_owner.last_name,
					phone_number: singleOrganization.business_owner.phone_number,
					id: singleOrganization?.business_owner?.id,
				},
				logo: singleOrganization.logo?.id!,
			});
		}
	}, [singleOrganization, organizationIdentifier]);

	return (
		<>
			{isSingleLoading ? (
				<FullScreenLoader />
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="flex h-screen flex-col justify-around gap-2"
				>
					<Tabs defaultValue="personal">
						<TabsList className="mx-4 w-max">
							<TabsTrigger value="personal">{t("Tashkilot ma'lumotlari")}</TabsTrigger>
							<TabsTrigger value="address">{t('Manzil malumotlari')}</TabsTrigger>
						</TabsList>
						<TabsContent
							value="personal"
							className="h-[calc(100vh-300px)] overflow-y-auto px-4"
						>
							<div className="flex h-full flex-col gap-4">
								<FormInput
									name="name"
									label={t('Tashkilot nomi')}
									placeholder={t('Tashkilot nomi')}
									isRequired={true}
								/>

								<FormField
									name="phone_number"
									control={control}
									render={({ field }) => (
										<FormItem className="w-full space-y-1">
											<FormLabel htmlFor="phone_number" isRequired>
												{t('Tashkilot telefon raqami')}
											</FormLabel>
											<FormControl>
												<PhoneInput id="phone_number" {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								{!organizationIdentifier && (
									<FormInput
										name="branch_name"
										label={t('Filial nomi')}
										placeholder={t('Filial nomini kiriting')}
										isRequired={true}
									/>
								)}

								<FormInput
									name="business_owner.first_name"
									label={t('Rahbar ismi')}
									placeholder={t('Rahbar ismini kiriting')}
									isRequired={true}
								/>

								<FormInput
									name="business_owner.last_name"
									label={t('Rahbar familyasi')}
									placeholder={t('Rahbar familyasini kiriting')}
									isRequired={true}
								/>

								<FormField
									name="business_owner.phone_number"
									control={control}
									render={({ field }) => (
										<FormItem className="w-full space-y-1">
											<FormLabel htmlFor="business_owner.phone_number" isRequired>
												{t('Rahbar telefon raqami')}
											</FormLabel>
											<FormControl>
												<PhoneInput {...field} id="business_owner.phone_number" />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<OrganizationLogoField
									uploadedFileInfo={singleOrganization?.logo!}
									close={close}
								/>
							</div>
						</TabsContent>
						<TabsContent
							value="address"
							className="h-[calc(100vh-300px)] px-4 overflow-y-auto"
						>
							<OrgAddress />
						</TabsContent>
					</Tabs>
					<CredenzaFooter className="sticky right-0 bottom-0 block w-full bg-background">
						<div className="flex w-full justify-center gap-4 p-4  ">
							<Button
								onClick={() => close(false)}
								variant="outline"
								type="reset"
								disabled={isPending}
								className="w-full shadow-none hover:bg-background"
							>
								{t('Bekor qilish')}
							</Button>
							<Button className="w-full" loading={isPending}>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
}
