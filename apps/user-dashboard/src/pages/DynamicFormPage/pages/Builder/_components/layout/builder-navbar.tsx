import {
	DynamicTooltip,
	EllipsesText,
	ScrollArea,
	ScrollBar,
	cn,
} from '@esm-front/shared-ui';
import { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { FormResponse } from '@esm-front/shared/types';
import { ArrowLeft } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { RenderFormStatus } from '../form-status';
import { ShareLinkModal } from '../share-form';
import PreviewDynamicElements from '../top-actions/preview-elements';
import PublishFormBtn from '../top-actions/publish-elements';
import Save from '../top-actions/save-elements';

interface Props {
	isDirty: boolean;
	shareURL: string;
	form: FormResponse;
	setShowModal: Dispatch<SetStateAction<boolean>>;
}

export default function FormBuilderNavbar({
	form,
	isDirty,
	shareURL,
	setShowModal,
}: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const isStandardForm = form.type === DynamicFormTypeEnum.LEAD_STANDART;
	const typeLabel = isStandardForm ? t('Standart') : t('Maxsus');

	return (
		<ScrollArea>
			<nav className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 bg-background px-6 py-3">
				<div className="flex items-start gap-4">
					<DynamicTooltip withArrow content={t('Ortga qaytish')}>
						<button
							type="button"
							onClick={() => {
								if (isDirty) setShowModal(true);
								else navigate('/dynamic-page-form');
							}}
							className={cn(
								'flex h-9 w-9 flex-none items-center justify-center rounded-full',
								'border border-border/70 bg-background text-muted-foreground',
								'transition-colors hover:text-foreground hover:border-foreground/40',
							)}
						>
							<ArrowLeft className="h-4 w-4" />
							<span className="sr-only">{t('Orqaga qaytish')}</span>
						</button>
					</DynamicTooltip>

					<div className="flex min-w-0 flex-col gap-1">
						<div className="flex items-center gap-2.5">
							<span aria-hidden className="h-[1px] w-5 bg-foreground/60" />
							<span className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-muted-foreground">
								{t('Shakl maydonlari')} · No.
								<span className="ml-1 text-foreground/80">{form?.id?.slice(0, 6)}</span>
								<span className="mx-2 text-muted-foreground/50">/</span>
								<span className="text-foreground/80">{typeLabel}</span>
							</span>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<EllipsesText
								name={form?.name}
								className="max-w-[36ch] font-serif text-[22px] leading-tight tracking-tight md:max-w-[60ch]"
								side="bottom"
								align="start"
							/>
							<RenderFormStatus isDirty={isDirty} published={form?.published} />
						</div>
					</div>
				</div>

				<div className="ml-auto flex items-center gap-2">
					<ScrollBar className="block md:hidden" />
					<Save isDirty={isDirty} form={form} />
					<PreviewDynamicElements form={form} />
					{form?.published && <ShareLinkModal shareURL={shareURL} form={form} />}
					<PublishFormBtn form={form} />
				</div>
			</nav>
		</ScrollArea>
	);
}
