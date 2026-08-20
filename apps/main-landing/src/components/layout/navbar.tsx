'use client';
import {
	Button,
	cn,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTrigger,
	Logo,
} from '@esm-front/shared-ui';
// Logo already renders an <a href="/">, so we never wrap it in <Link>
// (causes invalid <a>-inside-<a> hydration error).
import { MenuIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '../theme/mode-toggle';
import { NextLanguageSwitcher } from './lang-selector';

const Navbar = () => {
	const { t } = useTranslation();

	// Brief §2.1 was "exactly 4 items"; a public "Jamoa" (Team) link was added so
	// the founder/About section is crawler-discoverable for platform verification.
	// The Jamoa link is hidden while the Team section is commented out.
	const links = [
		{ name: t('Imkoniyatlar'), link: '/#features' },
		{ name: t('Narxlar'), link: '/#pricing' },
		{ name: t('Mijozlar'), link: '/#customers' },
		// { name: t('nav.team'), link: '/about' },
		{ name: t('Blog'), link: '/blog' },
	] as const;

	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [isScrolled, setIsScrolled] = useState<boolean>(false);

	useEffect(() => {
		const handleScroll = () => {
			setIsScrolled(window.scrollY > 12);
		};
		handleScroll();
		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const renderedLinks = useMemo(
		() =>
			links.map((link) => (
				<li key={link.link} className="flex items-center">
					<Link href={link.link} className="nav-link">
						{link.name}
					</Link>
				</li>
			)),
		[t],
	);

	return (
		<header
			className={cn(
				'-translate-x-1/2 fixed top-4 left-1/2 z-40 flex w-[min(96%,1180px)] items-center justify-center transition-[height,background-color,backdrop-filter,box-shadow,border-color] duration-300',
				isScrolled
					? 'h-12 rounded-full border border-border/60 bg-background/72 shadow-[0_2px_24px_-12px_hsl(var(--foreground)/0.18)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/55'
					: 'h-16 rounded-[28px] border border-transparent bg-transparent',
			)}
		>
			<div className="flex w-full items-center justify-between gap-6 px-4 sm:px-6">
				<Logo
					logoIcon="/images/logo-icon.png"
					className="shrink-0"
					aria-label="Edumon"
				/>

				<nav className="hidden lg:block">
					<ul className="flex items-center gap-10">{renderedLinks}</ul>
				</nav>

				<div className="flex items-center gap-2 sm:gap-3">
					<div className="hidden items-center gap-2 lg:flex">
						<NextLanguageSwitcher />
						<ThemeToggle />
					</div>

					<Credenza open={isOpen} onOpenChange={setIsOpen}>
						<CredenzaHeader>
							<CredenzaTrigger asChild>
								<Button
									size="icon"
									variant="ghost"
									className="rounded-full lg:hidden"
									aria-label={t('Toggle navigation menu')}
								>
									<MenuIcon className="h-5 w-5" />
									<span className="sr-only">{t('Toggle navigation menu')}</span>
								</Button>
							</CredenzaTrigger>
						</CredenzaHeader>
						<CredenzaContent>
							<div className="flex h-max flex-col justify-around">
								<div className="flex h-max flex-col justify-around gap-2 pb-3">
									<div className="mb-8 flex items-center justify-center gap-4 p-2">
										<Logo logoIcon="/images/logo-icon.png" />
										<NextLanguageSwitcher />
										<ThemeToggle />
									</div>
									<ul className="flex h-max flex-col items-center gap-7">
										{links.map((item) => (
											<li key={item.name}>
												<Link
													href={item.link}
													onClick={() => setIsOpen(false)}
													className="font-display font-medium text-2xl text-foreground/85 leading-none tracking-[-0.02em] transition-colors hover:text-foreground"
												>
													{item.name}
												</Link>
											</li>
										))}
									</ul>
								</div>
							</div>
						</CredenzaContent>
					</Credenza>
				</div>
			</div>
		</header>
	);
};

export default Navbar;
