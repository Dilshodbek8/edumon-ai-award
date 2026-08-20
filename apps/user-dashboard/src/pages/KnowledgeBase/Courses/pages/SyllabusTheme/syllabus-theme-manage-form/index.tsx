import { Badge, Button } from '@esm-front/shared-ui';
import { ArrowLeft, BookOpen, Pencil, Sparkles } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { SyllabusThemeManageForm } from './syllabus-theme-form';

const CreateNewSyllabusTheme = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [id] = useQueryState('id', parseAsString);

	return (
		<div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.08),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,119,198,0.12),transparent)]">
			<div className="sticky top-0 z-20 border-b border-border/40 bg-background/60 backdrop-blur-xl backdrop-saturate-150 px-4 py-3">
				<div className="mx-auto flex max-w-5xl items-center justify-between">
					<div className="flex items-center gap-3">
						<Button
							variant="ghost"
							size="icon"
							className="h-8 w-8 rounded-full hover:bg-muted/80 transition-all duration-200"
							onClick={() => navigate(-1)}
						>
							<ArrowLeft className="h-4 w-4" />
						</Button>
						<div className="h-5 w-px bg-border/60" />
						<div className="flex items-center gap-2.5">
							<div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 ring-1 ring-primary/10">
								{id ? (
									<Pencil className="h-3.5 w-3.5 text-primary" />
								) : (
									<BookOpen className="h-3.5 w-3.5 text-primary" />
								)}
							</div>
							<div>
								<h1 className="text-sm font-semibold tracking-tight">
									{id ? t("Mavzular ro'yxati") : t("Yangi mavzu qo'shish")}
								</h1>
								<p className="text-[11px] text-muted-foreground/70">
									{id
										? t('Mavzu va vazifalarni tahrirlang')
										: t("Mavzular va uyga vazifalarni qo'shing")}
								</p>
							</div>
						</div>
					</div>
					<Badge
						variant="outline"
						className="hidden sm:inline-flex gap-1.5 rounded-full border-primary/20 bg-primary/5 px-2.5 py-1 text-[10px] font-medium text-primary"
					>
						<Sparkles className="h-3 w-3" />
						{id ? t('Tahrirlash') : t('Yaratish')}
					</Badge>
				</div>
			</div>

			<SyllabusThemeManageForm />
		</div>
	);
};

export default CreateNewSyllabusTheme;
