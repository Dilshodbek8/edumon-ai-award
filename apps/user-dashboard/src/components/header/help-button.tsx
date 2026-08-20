import {
	Button,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { HelpCircleIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const DOCS_URL =
	(import.meta.env.VITE_DOCS_URL as string | undefined) ??
	'http://localhost:4200';

function pathToDocsSlug(pathname: string): string {
	if (pathname === '/' || pathname === '') return 'dashboard';
	const [first] = pathname.replace(/^\/+/, '').split('/');
	return first || 'dashboard';
}

const HelpButton: FC = () => {
	const { t } = useTranslation();
	const location = useLocation();
	const url = `${DOCS_URL}/${pathToDocsSlug(location.pathname)}`;

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					variant="outline"
					size="icon"
					className="size-9 cursor-pointer"
					style={{ borderRadius: '7px' }}
					onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
					aria-label={t('Yordam')}
				>
					<HelpCircleIcon />
				</Button>
			</TooltipTrigger>
			<TooltipContent>{t('Yordam')}</TooltipContent>
		</Tooltip>
	);
};

export default HelpButton;
