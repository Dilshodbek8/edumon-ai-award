import { cn } from '@esm-front/shared-ui';
import { TestimonialCard, type TestimonialAuthor } from './testimonials-card';

interface TestimonialsSectionProps {
	title: string;
	description?: string;
	testimonials: Array<{
		author: TestimonialAuthor;
		text: string;
		href?: string;
	}>;
	className?: string;
}

export function TestimonialsSection({
	title,
	description,
	testimonials,
	className,
}: TestimonialsSectionProps) {
	return (
		<section
			id="customers"
			className={cn('bg-background text-foreground scroll-mt-28', className)}
		>
			<div className="mx-auto flex max-w-container flex-col items-center gap-4 text-center sm:gap-16">
				<div className="flex flex-col items-center gap-4 px-4 sm:gap-8">
					<h2 className="max-w-3xl font-medium text-3xl leading-tight sm:text-5xl sm:leading-tight">
						{title}
					</h2>
					{description ? (
						<p className="max-w-xl font-medium text-md text-muted-foreground sm:text-xl">
							{description}
						</p>
					) : null}
				</div>

				<div className="group relative flex w-full flex-col items-center justify-center overflow-hidden">
					<div
						className="flex w-max animate-marquee-loop flex-row items-stretch py-2 [--gap:1rem] [gap:var(--gap)] group-hover:[animation-play-state:paused] motion-reduce:[animation-play-state:paused]"
						style={{ '--duration': '60s' } as React.CSSProperties}
					>
						{[...testimonials, ...testimonials, ...testimonials, ...testimonials].map(
							(testimonial, i) => (
								<TestimonialCard
									key={`local-testimonial-${i}`}
									{...testimonial}
									className="shrink-0"
								/>
							),
						)}
					</div>

					<div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-background sm:block" />
					<div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-background sm:block" />
				</div>
			</div>
		</section>
	);
}
