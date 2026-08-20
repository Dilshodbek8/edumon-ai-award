import { usePlanFeatureControllerFindAll } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TPlanFeatures } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { PlaneIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { usePlanFeaturesColumns } from './_hooks/plan-features-columns';
import { PlanFeatureHeader } from './components/plan-feature-header';
import { PlanFeaturesForm } from './components/plan-features-form';
import { type PlanFeaturesSchemaType, planFeaturesSchema } from './schema';

export default function PlanFeatures() {
	const { t } = useTranslation();

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { data, isLoading } = usePlanFeatureControllerFindAll<
		Array<TPlanFeatures>
	>({
		query: {
			queryKey: ['plans-features'],
		},
	});

	const form = useForm<PlanFeaturesSchemaType>({
		resolver: zodResolver(planFeaturesSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_uz: undefined,
			name_ru: undefined,
			name_en: undefined,
			description_uz: undefined,
			description_ru: undefined,
			description_en: undefined,
			type: undefined,
		},
	});

	const [, setId] = useQueryState('id', parseAsString);

	const {
		formState: { isDirty },
	} = form;

	const columns = usePlanFeaturesColumns({ setActions });

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			form.reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza
					open={actions.isOpen}
					onOpenChange={(open) => handleStateChange(open)}
				>
					<CredenzaContent className="w-full max-w-4xl p-0 pb-0">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<PlaneIcon className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-3 font-medium">
								{t('Create a plan feature')}
							</CredenzaTitle>
						</CredenzaHeader>
						<PlanFeaturesForm setActions={setActions} />
					</CredenzaContent>
					<PlanFeatureHeader total={data?.length || 0} setActions={setActions} />
					<DataTable data={data || []} columns={columns} isLoading={isLoading} />
				</Credenza>
		</Form>
	);
}
