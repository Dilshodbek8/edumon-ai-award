import { Button } from '@esm-front/shared-ui';
import { ListFilterIcon, PlusIcon } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface BlogHeaderProps {
	readonly setRefinerOpen: Dispatch<SetStateAction<boolean>>;
	readonly total: number;
}

export const BlogHeader: FC<BlogHeaderProps> = ({ setRefinerOpen, total }) => {
	const navigate = useNavigate();
	const { t } = useTranslation();

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 md:flex-nowrap">
			<div className="flex responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
				<h1 className="font-medium md:text-xl text-lg">{t("Bloglar ro'yhati")}</h1>
				<span
					className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary md:text-sm text-xs"
					aria-live="polite"
				>
					{total ? `${total} ${t('blog')}` : `${t('Mavjud emas')}`}
				</span>
			</div>

			<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
				<Button
					size="md"
					variant="secondary"
					onClick={() => setRefinerOpen((prev) => !prev)}
				>
					<ListFilterIcon className="h-5 w-5 mr-2" />
					<span className="ml-1">{t('Filter')}</span>
				</Button>

				<Button
					onClick={() => navigate('/blog/create')}
					className="focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 md:w-auto"
				>
					<PlusIcon className="h-5 w-5" />
					<span className="ml-1">{t("Yangi blog qo'shish")}</span>
				</Button>
			</div>
		</header>
	);
};
