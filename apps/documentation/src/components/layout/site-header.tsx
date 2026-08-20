import {
	Badge,
	Button,
	DarkModeSwitcher,
	LanguageSwitcher,
	Logo,
} from '@esm-front/shared-ui';
import { ChevronRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSearch } from '../../context/search-context';
import { DocsBaseSidebarTrigger } from './docs-sidebar';
import SearchCommandTrigger from './search-command-trigger';

/**
 * The header's height is fixed per breakpoint and matches `--header-height`
 * exactly. It used to be `h-full py-3` with a `flex-wrap` row, so the real
 * height drifted from the 4rem the layout assumed — which put every sticky
 * offset and every anchor landing a few pixels out.
 */
export default function SiteHeader() {
	const { t } = useTranslation();
	const { setOpen } = useSearch();

	return (
		<header className="sticky top-0 z-50 h-[var(--header-height)] shrink-0 border-b border-border bg-background/85 backdrop-blur-md backdrop-saturate-150">
			<div className="mx-auto flex h-full w-full max-w-[85rem] items-center gap-2 px-4 sm:gap-3 lg:px-6">
				<div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
					<DocsBaseSidebarTrigger className="-ml-1 flex h-9 w-9 shrink-0 rounded-lg lg:hidden" />
					{/* The wordmark steps down on phones so it can't be pushed under the
					    controls on the right. */}
					<Logo className="[&>span:last-child]:text-xl sm:[&>span:last-child]:text-2xl" />
				</div>

				<div className="mx-auto hidden max-w-xl flex-1 lg:flex">
					<SearchCommandTrigger />
				</div>

				<div className="ml-auto flex items-center gap-1 sm:gap-2">
					<div className="hidden items-center gap-3 md:flex">
						<Link
							className="cursor-pointer text-sm capitalize text-foreground/80 transition-colors hover:text-foreground"
							to="/"
						>
							{t('Yordam')}
						</Link>
						<Link to="https://platform.edumon.uz" target="_blank">
							<Badge className="cursor-pointer bg-foreground px-3 py-1.5 text-sm text-background transition-opacity hover:bg-foreground hover:opacity-90">
								{t('Boshqaruv paneli')}
								<ChevronRight size={14} className="ml-1.5" />
							</Badge>
						</Link>
					</div>

					<Button
						variant="ghost"
						size="icon"
						className="flex h-9 w-9 rounded-lg lg:hidden"
						onClick={() => setOpen(true)}
						aria-label={t('Qidirish')}
					>
						<Search className="h-4 w-4" />
					</Button>

					{/* Phones show the flag and the chevron but drop the "UZ" label —
					    there isn't room for it beside nav, search and theme. The
					    switcher renders flag-then-label inside one row, so the label is
					    the row's last child. */}
					<LanguageSwitcher className="shrink-0 px-2 [&_div>span:last-child]:hidden sm:pl-3 sm:[&_div>span:last-child]:inline" />
					<DarkModeSwitcher />
				</div>
			</div>
		</header>
	);
}
