import { Avatar, AvatarFallback, AvatarImage, cn } from '@esm-front/shared-ui';

export interface TestimonialAuthor {
	name: string;
	handle: string;
	avatar: string;
}

export interface TestimonialCardProps {
	author: TestimonialAuthor;
	text: string;
	href?: string;
	className?: string;
}

const getInitials = (name: string) =>
	name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((n) => n[0]?.toUpperCase() ?? '')
		.join('');

export function TestimonialCard({
	author,
	text,
	href,
	className,
}: TestimonialCardProps) {
	const Card = href ? 'a' : 'div';
	const hasPhoto = Boolean(author.avatar);

	return (
		<Card
			{...(href ? { href } : {})}
			className={cn(
				'flex flex-col rounded-lg border',
				'bg-gradient-to-b from-muted/50 to-muted/10',
				'p-4 text-start sm:p-6',
				'hover:from-muted/60 hover:to-muted/20',
				'max-w-350',
				'transition-colors duration-500',
				className,
			)}
		>
			<div className="flex items-center gap-3">
				<Avatar className="h-12 w-12">
					{hasPhoto && (
						<AvatarImage
							className="h-full w-full object-cover"
							src={author.avatar}
							alt={author.name}
						/>
					)}
					<AvatarFallback className="bg-brand/10 font-semibold text-brand text-sm">
						{getInitials(author.name)}
					</AvatarFallback>
				</Avatar>
				<div className="flex flex-col items-start">
					<h3 className="font-medium text-md leading-none">{author.name}</h3>
					<p className="text-muted-foreground text-sm">{author.handle}</p>
				</div>
			</div>
			<p className="mt-4 text-muted-foreground text-sm sm:text-md">{text}</p>
		</Card>
	);
}
