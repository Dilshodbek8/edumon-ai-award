import {
	Button,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@esm-front/shared-ui';
import { MessageSquareWarning } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const FeedbackButton: FC = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					variant="outline"
					size="icon"
					className="size-9 cursor-pointer"
					style={{ borderRadius: '7px' }}
					onClick={() => navigate('/client-feedback')}
					aria-label={t('Fikr-mulohaza va bug hisobotlari')}
				>
					<MessageSquareWarning />
				</Button>
			</TooltipTrigger>
			<TooltipContent>{t('Fikr-mulohaza va bug hisobotlari')}</TooltipContent>
		</Tooltip>
	);
};

export default FeedbackButton;
