'use client';
import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import { Check, LaptopIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useTranslation } from 'react-i18next';

export function ThemeToggle() {
	const { setTheme, theme } = useTheme();
	const { t } = useTranslation();
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button size="icon" className="size-8">
					<SunIcon className="dark:-rotate-90 rotate-0 scale-100 transition-all dark:scale-0" />
					<MoonIcon className="absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-90" />
					<span className="sr-only">Toggle theme</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="center" className="z-[1001]" side="bottom">
				<DropdownMenuItem
					className="cursor-pointer hover:bg-muted"
					onClick={() => setTheme('light')}
				>
					<SunIcon className="mr-2 size-4" />
					<span>{t('Light')}</span>
					{theme === 'light' && <Check className="ml-auto size-4" />}
				</DropdownMenuItem>
				<DropdownMenuItem
					className="cursor-pointer hover:bg-muted"
					onClick={() => setTheme('dark')}
				>
					<MoonIcon className="mr-2 size-4" />
					<span>{t('Dark')}</span>
					{theme === 'dark' && <Check className="ml-auto size-4" />}
				</DropdownMenuItem>
				<DropdownMenuItem
					className="cursor-pointer hover:bg-muted"
					onClick={() => setTheme('system')}
				>
					<LaptopIcon className="mr-2 size-4" />
					<span>{t('System')}</span>
					{theme === 'system' && <Check className="ml-auto size-4" />}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
