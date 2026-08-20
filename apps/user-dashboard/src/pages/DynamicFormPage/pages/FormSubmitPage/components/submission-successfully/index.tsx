import { cn } from '@esm-front/shared-ui';
import { ArrowRight, Check } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useEffect, useState } from 'react';
import ReactConfetti from 'react-confetti';
import { useTranslation } from 'react-i18next';

interface SubmissionSuccessfulProps {
	onClose: Dispatch<SetStateAction<boolean>>;
	handleReset: () => void;
}

export const SubmissionSuccessful: FC<SubmissionSuccessfulProps> = ({
	onClose,
	handleReset,
}) => {
	const { t } = useTranslation();
	const [dims, setDims] = useState({
		width: typeof window !== 'undefined' ? window.innerWidth : 0,
		height: typeof window !== 'undefined' ? window.innerHeight : 0,
	});

	useEffect(() => {
		const onResize = () =>
			setDims({ width: window.innerWidth, height: window.innerHeight });
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

	const sendAnotherForm = () => {
		onClose(false);
		handleReset();
	};

	return (
		<div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-muted/40 px-4">
			<ReactConfetti
				width={dims.width}
				height={dims.height}
				recycle={false}
				numberOfPieces={320}
				gravity={0.12}
				colors={['#059669', '#d97706', '#0f172a', '#e11d48', '#a3a3a3']}
			/>

			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:28px_28px]"
			/>

			<div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
				<div className="relative mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/[0.08]">
					<span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20" />
					<Check
						className="relative h-8 w-8 text-emerald-600 dark:text-emerald-400"
						strokeWidth={2.25}
					/>
				</div>

				<span className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
					<span aria-hidden className="h-[1px] w-5 bg-emerald-500/80" />
					{t('Qabul qilindi')}
				</span>

				<h1 className="font-serif text-[2.25rem] leading-[1.08] tracking-tight sm:text-[2.75rem]">
					{t('Rahmat!')}
				</h1>

				<p className="mt-5 max-w-[44ch] text-[14.5px] leading-relaxed text-muted-foreground">
					{t(
						"Biz bilan bog'langaningiz uchun rahmat. Tez orada siz bilan aloqaga chiqamiz.",
					)}
				</p>

				<button
					type="button"
					onClick={sendAnotherForm}
					className={cn(
						'group mt-10 inline-flex items-center gap-2 rounded-full',
						'bg-foreground px-6 py-3 text-[12.5px] font-medium tracking-wide text-background',
						'transition-transform hover:-translate-y-[1px]',
					)}
				>
					<span>{t('Yana bir shakl yuborish')}</span>
					<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
				</button>
			</div>
		</div>
	);
};
