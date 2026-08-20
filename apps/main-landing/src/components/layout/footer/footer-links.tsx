import { cn } from '@esm-front/shared-ui';
import type { LucideIcon } from 'lucide-react';
import * as React from 'react';

interface SocialLink {
	name: string;
	href: string;
}

interface FooterLink {
	name: string;
	Icon: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>>;
	href?: string;
}

interface FooterColumn {
	title: string;
	links: FooterLink[];
}

interface FooterProps extends React.HTMLAttributes<HTMLDivElement> {
	brand: {
		content: React.ReactNode;
		description: string;
	};
	socialLinks: SocialLink[];
	columns: FooterColumn[];
	copyright?: string;
}

export const FooterLinks = React.forwardRef<HTMLDivElement, FooterProps>(
	({ className, brand, socialLinks, columns, copyright, ...props }, ref) => {
		return (
			<div
				ref={ref}
				className={cn('container mx-auto pt-14', className)}
				{...props}
			>
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="text-base lg:col-span-4">
						{brand.content}
						<p className="text-foreground/60">{brand.description}</p>
						<p className="mt-3.5 font-light text-foreground/55">
							{socialLinks.map((link, index) => (
								<React.Fragment key={link.name}>
									<a
										className="mr-1 hover:text-primary"
										target="_blank"
										href={link.href}
										rel="noopener noreferrer"
									>
										{link.name}
									</a>
									{index < socialLinks.length - 1 && ' • '}
								</React.Fragment>
							))}
						</p>
					</div>

					<div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:col-span-8 lg:mt-0 lg:justify-items-end">
						{columns.map(({ title, links }) => (
							<div key={title} className="last:mt-12 md:last:mt-0">
								<h3 className="font-medium lg:text-lg text-base">{title}</h3>
								<ul className="mt-4 space-y-2.5">
									{links.map(({ name, Icon, href }) => (
										<li key={name}>
											<a
												href={href || '#'}
												className="group text-base text-foreground/60 transition-all hover:text-primary"
											>
												<Icon className="mr-1.5 inline h-4 stroke-2 stroke-foreground/60 transition-all group-hover:stroke-primary" />
												{name}
											</a>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>

				{copyright && (
					<div className="mt-10 border-t pt-6">
						<p className="text-foreground/55 text-xs">{copyright}</p>
					</div>
				)}
			</div>
		);
	},
);

FooterLinks.displayName = 'FooterLinks';
