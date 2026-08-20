import { useAdministrationSettingControllerFindOne } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TAdminTrationSettings } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileQuestion } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { SettingsForm } from './_components/settings-form';
import { SettingsHeader } from './_components/settings-header';
import { useSettingsCols } from './_hooks/use-settings-cols';
import {
	type TAdministrationSchema,
	administrationSettingsSchema,
} from './schema';

const Settings = () => {
	const { t } = useTranslation();

	const form = useForm<TAdministrationSchema>({
		resolver: zodResolver(administrationSettingsSchema(t)),
		mode: 'onChange',
	});

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const [, setId] = useQueryState('id', parseAsString);

	const { data, isLoading } =
		useAdministrationSettingControllerFindOne<TAdminTrationSettings>();

	const {
		formState: { isDirty },
		reset,
	} = form;

	const cols = useSettingsCols({ setActions });

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions((prev) => ({ ...prev, isOpen: modalState }));
			reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza open={actions.isOpen} onOpenChange={handleStateChange}>
					<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-xl">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<FileQuestion className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-3 font-medium">
								{t('Boshqaruv sozlamalarini qo‘shish')}
							</CredenzaTitle>
							<CredenzaDescription className="my-2 text-muted-foreground">
								{t(
									'Bu bo‘limda boshqaruv va bron qilish bilan bog‘liq parametrlarni sozlashingiz mumkin.',
								)}
							</CredenzaDescription>
						</CredenzaHeader>
						<SettingsForm setActions={setActions} />
					</CredenzaContent>
				</Credenza>
				<SettingsHeader setActions={setActions} total={data ? 1 : 0} />
				<DataTable isLoading={isLoading} columns={cols} data={data ? [data] : []} />
		</Form>
	);
};

export default Settings;
