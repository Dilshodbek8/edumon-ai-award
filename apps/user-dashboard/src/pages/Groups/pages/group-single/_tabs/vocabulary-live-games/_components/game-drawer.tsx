import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import { Gamepad2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GameForm } from './game-form';

interface Props {
	readonly isOpen: boolean;
	readonly actions: PageActionsProps;
	readonly setActions: (actions: PageActionsProps) => void;
	readonly handleStateChange: (open: boolean) => void;
}

const GameDrawer = ({
	isOpen,
	actions,
	setActions,
	handleStateChange,
}: Props) => {
	const { t } = useTranslation();
	const isEdit = actions.type === 'update';

	return (
		<Credenza open={isOpen} onOpenChange={handleStateChange}>
			<CredenzaContent className="px-0 pb-0 md:max-w-3xl max-w-full w-full">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Gamepad2 className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{isEdit ? t("O'yinni tahrirlash") : t("Jonli o'yin yaratish")}
					</CredenzaTitle>
					<CredenzaDescription>
						{isEdit
							? t(
									"O'yin sozlamalarini o'zgartiring. Faqat kutish holatidagi o'yinlarni tahrirlash mumkin.",
								)
							: t(
									"Talabalar uchun interaktiv lug'at o'yinini sozlang. O'yinni yaratganingizdan so'ng, talabalar PIN kod orqali qo'shilishlari mumkin.",
								)}
					</CredenzaDescription>
				</CredenzaHeader>
				<GameForm close={setActions} actions={actions} />
			</CredenzaContent>
		</Credenza>
	);
};

export default GameDrawer;
