import { usePlanUsageTypeControllerFindAll } from '@esm-front/shared';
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
import type { TPlanUsageType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { PlaneIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { usePlanUsageTypeColumns } from './_hooks/plan-usage-type-columns';
import { PlanUsageTypesForm } from './components/plan-usage-types-form';
import { PlanUsageTypesHeader } from './components/plan-usage-types-header';
import { type PlanUsageSchemaTypes, planUsageTypesSchema } from './schema';

export default function PlanUsageTypes() {
	const { t } = useTranslation();

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const [, setId] = useQueryState('id', parseAsString);

	const { data, isLoading } = usePlanUsageTypeControllerFindAll<
		Array<TPlanUsageType>
	>({
		query: {
			queryKey: ['plan-usage-types'],
		},
	});

	const form = useForm<PlanUsageSchemaTypes>({
		resolver: zodResolver(planUsageTypesSchema(t)),
		mode: 'onChange',
		defaultValues: {
			description_uz: undefined,
			description_ru: undefined,
			description_en: undefined,
			measurement_unit_uz: undefined,
			measurement_unit_ru: undefined,
			measurement_unit_en: undefined,
			usage_type: undefined,
			is_renewable: false,
		},
	});

	const {
		formState: { isDirty },
	} = form;

	const columns = usePlanUsageTypeColumns({ setActions });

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
					<CredenzaContent className="p-0 pb-0">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<PlaneIcon className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-3 font-medium">
								{t('Reja foydalanish turini yaratish')}
							</CredenzaTitle>
						</CredenzaHeader>
						<PlanUsageTypesForm setActions={setActions} />
					</CredenzaContent>
					<PlanUsageTypesHeader total={data?.length || 0} setActions={setActions} />
					<DataTable data={data || []} columns={columns} isLoading={isLoading} />
				</Credenza>
		</Form>
	);
}
