import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Form,
} from '@esm-front/shared-ui';
import type { OrganizationType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import OrgDetailsInfoForm from './_components/org-details-info-form';
import {
	organizationDetailsSchema,
	type OrganizationFormSchemaType,
} from './_schema';

interface Props {
	readonly organization: OrganizationType;
}

export default function OrgDetailsInfo({ organization }: Props) {
	const { t } = useTranslation();

	const form = useForm<OrganizationFormSchemaType>({
		resolver: zodResolver(organizationDetailsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name: organization?.name,
			logo: organization?.logo?.id!,
			phone_number: organization?.phone_number,
			address: {
				country_id: organization?.address?.country_id,
				city_id: organization?.address?.city_id,
				district_id: organization?.address?.district_id,
				street: organization?.address?.street,
				house_number: organization?.address?.house_number,
				longitude: organization?.address?.longitude,
				latitude: organization?.address?.latitude,
				id: organization?.address?.id,
			},
			business_owner: {
				id: organization?.business_owner?.id,
				first_name: organization?.business_owner?.first_name,
				last_name: organization?.business_owner?.last_name,
				phone_number: organization?.business_owner?.phone_number,
			},
		},
	});

	useEffect(() => {
		form.reset({
			name: organization?.name,
			logo: organization?.logo?.id!,
			phone_number: organization?.phone_number,
			address: {
				country_id: organization?.address?.country_id,
				city_id: organization?.address?.city_id,
				district_id: organization?.address?.district_id,
				street: organization?.address?.street,
				house_number: organization?.address?.house_number,
				longitude: organization?.address?.longitude,
				latitude: organization?.address?.latitude,
				id: organization?.address?.id,
			},
			business_owner: {
				id: organization?.business_owner?.id,
				first_name: organization?.business_owner?.first_name,
				last_name: organization?.business_owner?.last_name,
				phone_number: organization?.business_owner?.phone_number,
			},
		});
	}, [organization]);

	if (!organization) return null;

	return (
		<Form {...form}>
			<Card>
				<CardHeader>
					<CardTitle className="font-medium lg:text-lg text-base">
						{t(
							"Ushbu bo'limda tashkilot ma'lumotlarini ko'rishingiz va tahrirlash mumkun",
						)}
					</CardTitle>
				</CardHeader>

				<CardContent>
					<OrgDetailsInfoForm orgFileInfo={organization?.logo} />
				</CardContent>
			</Card>
		</Form>
	);
}
