import { type Dispatch, type FC, type SetStateAction, useEffect } from 'react';

import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FullScreenLoader,
	Input,
} from '@esm-front/shared-ui';

import { useFormContext } from 'react-hook-form';
import type { LanguageFormSchemaType } from '../schema';

import { parseAsString, useQueryState } from 'nuqs';
import {
	useLanguageControllerFindAll,
	type LanguageResponseDto,
} from '@esm-front/shared';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useOnSubmit } from '../hooks/useOnSubmit';

interface LanguageFormProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const LanguageForm: FC<LanguageFormProps> = ({ setOpen }) => {
	const { t } = useTranslation();

	const form = useFormContext<LanguageFormSchemaType>();

	const {
		handleSubmit,
		formState: { isDirty, isValid },
		control,
		reset,
	} = form;

	const [code] = useQueryState('code', parseAsString);

	const checkIsDirty = !isDirty || !isValid;

	// Fetch all languages to find the one we're editing
	const { data: languagesResponse, isLoading } = useLanguageControllerFindAll<
		LanguageResponseDto[]
	>({
		query: {
			enabled: !!code,
			queryKey: ['/api/vocabulary/languages'],
		},
	});

	const language = useMemo(() => {
		if (!code || !languagesResponse) return null;
		const languages = Array.isArray(languagesResponse)
			? languagesResponse
			: (languagesResponse as { data?: LanguageResponseDto[] })?.data || [];
		return languages.find((lang) => lang.code === code);
	}, [code, languagesResponse]);

	// Form submission handler hook
	const { onSubmit, isPending } = useOnSubmit({ setOpen });

	// Handle language data population for editing
	useEffect(() => {
		if (language && code) {
			reset({
				code: language.code,
				name_uz: language.name_uz,
				name_ru: language.name_ru,
				name_en: language.name_en,
			});
		} else if (!code) {
			reset({
				code: '',
				name_uz: '',
				name_ru: '',
				name_en: '',
			});
		}
	}, [language, code, reset]);

	return (
		<>
			{isLoading && code ? (
				<FullScreenLoader />
			) : (
				<form
					autoComplete="off"
					className="flex h-full flex-col"
					onSubmit={handleSubmit(onSubmit)}
				>
					<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
						<FormField
							control={control}
							name="code"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Til kodi (ISO 639-1)')}</FormLabel>
									<FormControl>
										<Input
											placeholder={t('Masalan: en, ru, uz')}
											maxLength={5}
											className="uppercase"
											disabled={!!code}
											{...field}
											onChange={(e) => field.onChange(e.target.value.toLowerCase())}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="name_uz"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t("Til nomi (O'zbekcha)")}</FormLabel>
									<FormControl>
										<Input
											placeholder={t("Masalan: Ingliz tili, Rus tili, O'zbek tili")}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="name_ru"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Til nomi (Ruscha)')}</FormLabel>
									<FormControl>
										<Input
											placeholder={t('Masalan: Английский, Русский, Узбекский')}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name="name_en"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>{t('Til nomi (Inglizcha)')}</FormLabel>
									<FormControl>
										<Input
											placeholder={t('Masalan: English, Russian, Uzbek')}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<CredenzaFooter className="border-t bg-background">
						<div className="flex w-full gap-4 p-4">
							<CredenzaClose asChild>
								<Button
									type="reset"
									disabled={isPending}
									variant="outline"
									className="w-full shadow-none hover:bg-background"
								>
									{t('Bekor qilish')}
								</Button>
							</CredenzaClose>
							<Button className="w-full" disabled={checkIsDirty} loading={isPending}>
								{t('Saqlash')}
							</Button>
						</div>
					</CredenzaFooter>
				</form>
			)}
		</>
	);
};

export default LanguageForm;
