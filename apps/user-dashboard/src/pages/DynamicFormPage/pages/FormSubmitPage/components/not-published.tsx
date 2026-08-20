import { LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function NotPublishedForm() {
	const { t } = useTranslation();

	return (
		<div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-muted/40 px-4">
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:28px_28px]"
			/>

			<div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
				<div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground">
					<LockKeyhole className="h-7 w-7" strokeWidth={1.5} />
				</div>

				<span className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
					<span aria-hidden className="h-[1px] w-5 bg-foreground/60" />
					{t('404')}
				</span>

				<h1 className="font-serif text-[2rem] leading-[1.08] tracking-tight sm:text-[2.5rem]">
					{t('Havola faol emas')}
				</h1>

				<p className="mt-5 max-w-[40ch] text-[14px] leading-relaxed text-muted-foreground">
					{t('Ushbu havola hozircha omma uchun ochiq emas')}
				</p>
			</div>
		</div>
	);
}
