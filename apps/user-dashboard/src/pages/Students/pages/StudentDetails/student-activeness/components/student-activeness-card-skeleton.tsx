import type { FC } from 'react';

export const StudentActivenessCardSkeleton: FC = () => {
	return (
		<article
			aria-hidden="true"
			className="rounded-xl border border-border bg-card overflow-hidden border-l-4 border-l-muted grid grid-cols-1 md:grid-cols-[1.2fr_1fr]"
		>
			<div className="p-5 md:border-r md:border-border/50">
				<div className="h-2.5 w-24 rounded bg-muted animate-pulse" />
				<div className="mt-2 h-4 w-3/4 rounded bg-muted animate-pulse" />
				<div className="mt-1.5 h-4 w-1/2 rounded bg-muted animate-pulse" />
				<div className="mt-4 flex items-center gap-3">
					<div className="h-3 w-20 rounded bg-muted animate-pulse" />
					<div className="h-4 w-16 rounded-full bg-muted animate-pulse" />
				</div>
			</div>
			<div className="p-5 bg-muted/40 grid gap-2.5 content-center">
				{[0, 1, 2].map((i) => (
					<div key={i} className="grid grid-cols-[64px_1fr_32px] items-center gap-3">
						<div className="h-2.5 w-12 rounded bg-muted animate-pulse" />
						<div className="h-1.5 rounded-full bg-muted animate-pulse" />
						<div className="h-3 w-6 rounded bg-muted animate-pulse justify-self-end" />
					</div>
				))}
			</div>
		</article>
	);
};
