import type { DynamicFieldDefinitionControllerFindAllTargetEntity } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContentWithoutClose,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Settings2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../store/useUserDataStore';
import DynamicDefinitionFieldForm from './dynamic-defination-field-form';
import dynamicFieldSchema from './schema';

interface Props {
	targetEntity: DynamicFieldDefinitionControllerFindAllTargetEntity | null;
}

export default function DynamicFieldBuilder({ targetEntity }: Props) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const [dynamicDefinitionFieldId, setDynamicDefinitionFieldId] = useQueryState(
		'dynamicDefinitionFieldId',
		parseAsString,
	);
	const { userData } = useUserStore();

	const form = useForm({
		resolver: zodResolver(
			dynamicFieldSchema(t, targetEntity, userData?.active_branch_id as string),
		),
		mode: 'onChange',
		defaultValues: {
			type: undefined,
			label: undefined,
			required: false,
			is_active: true,
			options: undefined,
			branch_ids: userData?.active_branch_id
				? [userData?.active_branch_id]
				: undefined,
			target_entity: undefined,
		},
	});

	// Open drawer when dynamicDefinitionFieldId is present in query params
	useEffect(() => {
		if (dynamicDefinitionFieldId) {
			setOpen(true);
		}
	}, [dynamicDefinitionFieldId]);

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			reset();
			setDynamicDefinitionFieldId(null);
		},
	});

	function handleCloseDrawer() {
		setOpen(false);
		reset();
		setDynamicDefinitionFieldId(null);
	}

	function handleOpenDrawer() {
		setOpen(true);
		form.reset({
			type: undefined,
			label: undefined,
			required: false,
			is_active: true,
			options: undefined,
			branch_ids: userData?.active_branch_id
				? [userData?.active_branch_id]
				: undefined,
			target_entity: undefined,
		});
	}

	return (
		<Credenza open={open} onOpenChange={handleStateChange}>
			<Button
				type="button"
				size="sm"
				icon={<Plus />}
				className="font-normal text-sm"
				onClick={handleOpenDrawer}
			>
				{t("Dinamik maydon qo'shish")}
			</Button>
			<Form {...form}>
				<CredenzaContentWithoutClose className="p-0 lg:max-w-xl max-w-full w-full lg:max-h-full max-h-[calc(100vh-10rem)]">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							type="button"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Settings2 className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{t("Yangi dinamik maydon ta'rifini yarating")}
						</CredenzaTitle>
						<CredenzaDescription>
							{t(
								"Ushbu bo'limda mavjud turlar bo'yicha o'zingiz xoxlagandek maydon yasab olishingiz mumkun",
							)}
						</CredenzaDescription>
					</CredenzaHeader>
					<DynamicDefinitionFieldForm
						handleCloseDrawer={handleCloseDrawer}
						targetEntity={targetEntity}
					/>
				</CredenzaContentWithoutClose>
			</Form>
		</Credenza>
	);
}
