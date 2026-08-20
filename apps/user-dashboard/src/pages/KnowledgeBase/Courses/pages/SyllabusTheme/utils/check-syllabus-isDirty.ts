import type { SyllabusThemeType } from '@esm-front/shared/types';

export const checkSyllabusThemeIsDirty = (
	themes: SyllabusThemeType[],
	newThemes: SyllabusThemeType[],
) => {
	return themes?.some(
		(theme) => theme.order !== newThemes.find((t) => t.id === theme.id)?.order,
	);
};
