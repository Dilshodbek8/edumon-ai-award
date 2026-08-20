import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
} from '@esm-front/shared-ui';
import { ShieldAlert } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import PermissionSectionForm from './ps-form';

interface Props {
	readonly open: boolean;
	readonly handleStateChange: (value: boolean) => Promise<void>;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function PermissionSectionDrawer({
	handleStateChange,
	open,
	setOpen,
}: Props): JSX.Element {
	const { t } = useTranslation();
	return (
		<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
			<CredenzaContent className="px-0 pb-0">
				<CredenzaHeader className="w-full px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<ShieldAlert className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="font-medium lg:text-lg text-base">
						{t("Yangi ruxsat bo'limini qo'shish")}
					</CredenzaTitle>
					<CredenzaDescription className="font-normal text-gray-400 text-sm">
						{t(
							"Yangi ruxsat bo'limini qo'shish. Ruxsat bo'limi ro'yhatida ko'rinadi",
						)}
					</CredenzaDescription>
				</CredenzaHeader>
				<PermissionSectionForm close={setOpen} />
			</CredenzaContent>
		</Credenza>
	);
}
