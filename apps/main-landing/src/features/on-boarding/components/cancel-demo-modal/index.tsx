'use client';

import {
	Button,
	buttonVariants,
	cn,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@esm-front/shared-ui';
import { XIcon } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

export default function CancelDemoModal() {
	const { t } = useTranslation();
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button size="icon" variant="ghost">
					<XIcon className="size-4" />
				</Button>
			</DialogTrigger>
			<DialogContent className="px-10 py-5">
				<DialogHeader className="px-2">
					<DialogTitle className="text-center font-normal text-lg">
						{t("Demo so'rovini bekor qilish")}
					</DialogTitle>
					<DialogDescription>
						{t(
							"Haqiqatan ham demo so'rovini bekor qilmoqchimisiz? Bu amalni qaytarib bo'lmaydi.",
						)}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className="w-full items-center justify-between px-2 gap-2">
					<DialogClose asChild>
						<Button full variant="outline">
							{t('Orqaga')}
						</Button>
					</DialogClose>
					<Link
						className={cn(buttonVariants({ variant: 'destructive' }), 'w-full')}
						href="/"
					>
						{t('Bekor qilish')}
					</Link>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
