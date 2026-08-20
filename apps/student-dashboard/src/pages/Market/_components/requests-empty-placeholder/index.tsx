import { FilterXIcon, PackageOpenIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	hasFilter?: boolean;
}

export function RequestsEmptyPlaceholder({ hasFilter = false }: Props) {
	const { t } = useTranslation();

	const Icon = hasFilter ? FilterXIcon : PackageOpenIcon;
	const title = hasFilter
		? t('Ushbu holatda hech nima topilmadi')
		: t("Hozircha so'rovlaringiz yo'q");
	const subtitle = hasFilter
		? t('Boshqa holatni tanlang yoki filtrni tozalang')
		: t("Mahsulotlar ro'yxatidan foydalanib birinchi so'rovingizni yuboring.");

	return (
		<div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
			<div className="relative mb-4">
				<span
					aria-hidden
					className="absolute inset-0 rounded-full bg-primary/10 blur-2xl"
				/>
				<div className="relative grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary/10 to-transparent ring-1 ring-inset ring-border/60">
					<Icon className="h-7 w-7 text-muted-foreground/80" />
				</div>
			</div>
			<h3 className="font-medium text-foreground text-sm leading-tight tracking-tight">
				{title}
			</h3>
			<p className="mt-1.5 max-w-[240px] text-muted-foreground text-xs leading-relaxed">
				{subtitle}
			</p>
		</div>
	);
}
