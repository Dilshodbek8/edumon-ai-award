import type { ResultUseQuerySyllabusThemeType } from '@esm-front/shared/types';
import type { DropResult, ResponderProvided } from '@hello-pangea/dnd';
import { type Dispatch, type SetStateAction, useCallback } from 'react';

interface Props {
	mainThemes: ResultUseQuerySyllabusThemeType | undefined;
	setThemes: Dispatch<
		SetStateAction<Omit<ResultUseQuerySyllabusThemeType, 'meta'>>
	>;
	themes: Omit<ResultUseQuerySyllabusThemeType, 'meta'>;
}

export function useChangeDragEngDrop({ themes, setThemes, mainThemes }: Props) {
	// Reset handler
	const handleReset = useCallback(() => {
		setThemes({ data: mainThemes?.data || [] });
	}, [mainThemes]);

	// Drag and Drop handler function
	const onDragEnd = useCallback(
		(result: DropResult, _provided: ResponderProvided) => {
			if (!result.destination) return;

			const newThemes = Array.from(themes.data);
			const [moved] = newThemes.splice(result.source.index, 1);
			newThemes.splice(result.destination.index, 0, moved);

			const updatedThemes = {
				...themes,
				data: newThemes.map((theme, index) => ({ ...theme, order: index + 1 })),
			};
			setThemes(updatedThemes);
		},
		[themes],
	);

	return {
		handleReset,
		onDragEnd,
	};
}
