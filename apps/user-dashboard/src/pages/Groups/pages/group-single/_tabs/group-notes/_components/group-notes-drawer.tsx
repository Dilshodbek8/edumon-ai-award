import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { PartyPopper } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GroupNotesForm } from './group-notes-form';

interface Props {
	readonly isOpen: boolean;
	readonly setActions: SetPageActions;
	readonly handleStateChange: (open: boolean) => void;
}

const GroupNotesDrawer = ({ isOpen, setActions, handleStateChange }: Props) => {
	const { t } = useTranslation();
	return (
		<Credenza open={isOpen} onOpenChange={handleStateChange}>
			<CredenzaContent className="px-0 pb-0 md:max-w-xl max-w-full w-full">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<PartyPopper className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{t("Izoh qo'shish")}
					</CredenzaTitle>
					<CredenzaDescription>
						{t(
							"Bu bo'limda xodimlar guruhga oid eslatma yoki muhim ma'lumotlarni yozib qoldirishlari mumkin.",
						)}
					</CredenzaDescription>
				</CredenzaHeader>
				<GroupNotesForm close={setActions} />
			</CredenzaContent>
		</Credenza>
	);
};

export default GroupNotesDrawer;
