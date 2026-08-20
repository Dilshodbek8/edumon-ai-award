import { Loader2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';

export const Loader = ({ className }: { className?: string }) => {
	const { t } = useTranslation();
	return (
		<div
			className={cn(
				'absolute inset-0 flex items-center justify-center bg-background  flex-col gap-2',
				className,
			)}
		>
			<Loader2Icon className="animate-spin text-primary" />
			<span className="text-center lg:text-base text-sm text-primary/70 font-medium">
				{t('Yuklanmoqda...')}
			</span>
		</div>
	);
};

interface FullScreenLoaderProps {
	className?: string;
}

export function FullScreenLoader({ className }: FullScreenLoaderProps) {
	return (
		<div
			className={cn(
				'flex min-h-screen gap-2 items-center justify-center relative flex-col',
				className,
			)}
		>
			<Loader />
		</div>
	);
}
