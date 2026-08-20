import { Wrapper, DynamicBreadcrumbs } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { routePaths } from '../../routes/route-paths';
import { CoursesList } from './_components/courses-list';
import { DISPLAY_FONT, InkRule, SectionLabel } from './_components/vocab-ui';

export default function VocabularyPage() {
	const { t } = useTranslation();

	return (
		<>
			<div className="mx-2 my-3 sm:m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t("Lug'at"),
							link: routePaths.vocabulary,
						},
					]}
				/>
			</div>
			<Wrapper className="p-2 sm:p-4">
				<div className="mx-auto w-full max-w-7xl">
					<header className="vocab-reveal mb-6 sm:mb-8">
						<SectionLabel marker="Aa">{t("So'z boyligi")}</SectionLabel>
						<h1
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.025em' }}
							className="mt-3 text-3xl font-semibold leading-tight text-foreground sm:text-4xl"
						>
							{t("Lug'at")}
						</h1>
						<p className="mt-2 max-w-prose text-sm text-muted-foreground sm:text-base">
							{t("O'rganayotgan kurslaringiz va ularning so'zlari")}
						</p>
						<InkRule className="mt-5" />
					</header>
					<CoursesList />
				</div>
			</Wrapper>
		</>
	);
}
