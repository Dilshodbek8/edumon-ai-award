import { StudentCoinOperation } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Coins, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { studentAddCoinSchema, type StudentAddCoinSchemaType } from '../schema';
import StudentCoinsForm from './student-coins-form';

export default function StudentCoinsDrawer() {
	const { t } = useTranslation();
	const [open, setOpen] = useState<boolean>(false);

	const form = useForm<StudentAddCoinSchemaType>({
		resolver: zodResolver(studentAddCoinSchema(t)),
		mode: 'onChange',
		defaultValues: {
			coin: undefined,
			description: undefined,
			operation: StudentCoinOperation.INCREASED,
			group_id: undefined,
		},
	});

	return (
		<Credenza open={open} onOpenChange={setOpen}>
			<Button
				onClick={() => setOpen(true)}
				variant="default"
				icon={<PlusIcon className="h-5 w-5" />}
			>
				{t("Talabaga coin qo'shish")}
			</Button>

			<CredenzaContent className="px-0">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Coins className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{t("Coin qo'shish yoki olish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<Form {...form}>
					<StudentCoinsForm setOpen={setOpen} />
				</Form>
			</CredenzaContent>
		</Credenza>
	);
}
