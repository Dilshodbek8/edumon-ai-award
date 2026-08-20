import {
	handleApiError,
	useVocabularySettingsControllerCreateVocabularySettings,
	useVocabularySettingsControllerUpdateVocabularySettings,
} from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

interface VocabularySettingsData {
	org_id: string;
	lesson_steps_minutes: number[];
	lesson_mastery_required_reviews: number;
	lesson_mastery_required_days: number;
	new_cards_per_day: number;
	max_reviews_per_day: number;
	max_course_reviews: number;
	graduating_interval_days: number;
	easy_interval_days: number;
	starting_ease: number;
	maximum_interval_days: number;
	interval_modifier: number;
	easy_bonus: number;
	hard_interval: number;
	lapse_steps_minutes: number[];
	leech_threshold: number;
	enable_fuzz: boolean;
}

export function useVocabularySettingsSubmit() {
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const createMutation =
		useVocabularySettingsControllerCreateVocabularySettings();
	const updateMutation =
		useVocabularySettingsControllerUpdateVocabularySettings();

	const onSubmit = (
		settingsId: string | undefined,
		data: VocabularySettingsData,
	) => {
		if (settingsId) {
			// Update existing settings
			updateMutation.mutate(
				{
					id: settingsId,
					data,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/vocabulary-settings'],
							exact: false,
						});
						toast.success(t('Sozlamalar muvaffaqiyatli yangilandi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			// Create new settings (first time)
			createMutation.mutate(
				{ data },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/vocabulary-settings'],
							exact: false,
						});
						toast.success(t('Sozlamalar muvaffaqiyatli yaratildi'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	};

	return {
		onSubmit,
		isPending: createMutation.isPending || updateMutation.isPending,
	};
}
