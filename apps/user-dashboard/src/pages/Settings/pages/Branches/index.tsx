import { useOrganizationControllerGetAllBranchesByOrgId } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Landmark } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../store/useUserDataStore';
import { branchCols } from './_components/branch-cols';
import BranchForm from './_components/branch-form';
import { BranchHeader } from './_components/branch-header';
import { BranchTable } from './_components/branch-table';
import { branchesFormSchema, type BranchFormSchemaType } from './schema';

const Branches = () => {
	const { userData } = useUserStore();
	const [open, setOpen] = useState(false);

	const { t } = useTranslation();

	const { data, isLoading } = useOrganizationControllerGetAllBranchesByOrgId<
		Array<TBranch>
	>(userData?.active_org_id!, {
		query: {
			enabled: !!userData?.active_org_id,
			queryKey: ['organization/branches-by-org'],
		},
	});

	// Form setup
	const form = useForm<BranchFormSchemaType>({
		resolver: zodResolver(branchesFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			address: {
				city_id: undefined,
				district_id: undefined,
				country_id: undefined,
				street: '',
				house_number: '',
			},
			name: '',
		},
	});

	const [id, setId] = useQueryState('id', parseAsString);

	const cols = branchCols({ setOpen });

	const {
		formState: { isDirty },
	} = form;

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
			<Credenza open={open} onOpenChange={handleStateChange}>
				<BranchHeader total={data?.length!} setOpen={setOpen} />
				<BranchTable
					setOpen={setOpen}
					columns={cols}
					isLoading={isLoading}
					data={data || []}
				/>
				<CredenzaContent className="px-0 pb-0 max-w-full md:max-w-xl w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Landmark className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{id ? t('Filialni tahrirlash') : t("Filial qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<BranchForm close={setOpen} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
};

export default Branches;
