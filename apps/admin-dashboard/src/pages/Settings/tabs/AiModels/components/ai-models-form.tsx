import { parseAsString, useQueryState } from 'nuqs';
import {
	type AiModelProviders,
	handleApiError,
	useAiModelsControllerCreate,
	useAiModelsControllerFindOne,
	useAiModelsControllerUpdate,
} from '@esm-front/shared';
import {
	Button,
	CredenzaFooter,
	FormControl,
	FormDescription,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	FormNumberInput,
	FullScreenLoader,
	Input,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	Switch,
	Textarea,
} from '@esm-front/shared-ui';
import { AiModelProvider } from '@esm-front/shared/enum';
import type { AIModelType } from '@esm-front/shared/types';
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';
import type { AIModelSchema } from '../schema';

interface IAiModelsFormProps {
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const AiModelsForm = ({ setIsOpen }: IAiModelsFormProps) => {
	const form = useFormContext<AIModelSchema>();
	const { t } = useTranslation();

	const {
		handleSubmit,
		reset,
		formState: { isDirty, isValid },
	} = form;
	const [id, setId] = useQueryState('id', parseAsString);
	const createMutation = useAiModelsControllerCreate();
	const updateMutation = useAiModelsControllerUpdate();

	const { data: aiModel, isLoading: aiModelLoading } =
		useAiModelsControllerFindOne<AIModelType>(id!, {
			query: {
				enabled: !!id,
			},
		});

	function onSubmit(values: AIModelSchema) {
		const payload = {
			description_en: values.description_en!,
			description_ru: values.description_ru!,
			description_uz: values.description_uz!,
			model_name: values.model_name,
			model_version: values.model_version,
			// Cast bridges the orval lag: the generated AiModelProviders union won't
			// include GEMINI until `yarn orval:generate` runs against the rebuilt
			// backend Swagger. The runtime value (a valid provider string) is correct.
			provider: values.provider as unknown as AiModelProviders,
			input_token_cost_for_1_million_tokens:
				values.input_token_cost_for_1_million_tokens,
			output_token_cost_for_1_million_tokens:
				values.output_token_cost_for_1_million_tokens,
			tax_percent: values.tax_percent,
			profit_percent: values.profit_percent,
			tts_cost_for_1_million_chars: values.tts_cost_for_1_million_chars,
			stt_cost_for_1_minute: values.stt_cost_for_1_minute,
			can_generate_image: values.can_generate_image,
			supports_tts: values.supports_tts,
			is_default: values.is_default,
		};

		if (id) {
			updateMutation.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						toast.success(t('AI model muvaffaqiyatli yangilandi'));
						reset();
						queryClient.invalidateQueries({
							queryKey: ['ai-models'],
						});
						setIsOpen(false);
					},
					onError: (error) => handleApiError(error),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						toast.success(t('AI model muvaffaqiyatli yangilandi'));
						reset();
						setIsOpen(false);
						queryClient.invalidateQueries({
							queryKey: ['ai-models'],
						});
						setId(null);
					},
					onError: (error) => handleApiError(error),
				},
			);
		}
	}

	const isPending = createMutation.isPending || updateMutation.isPending;

	useEffect(() => {
		if (id) {
			reset({
				model_name: aiModel?.model_name,
				provider: aiModel?.provider,
				model_version: aiModel?.model_version,
				description_uz: aiModel?.description_uz,
				description_ru: aiModel?.description_ru,
				description_en: aiModel?.description_en,
				input_token_cost_for_1_million_tokens:
					aiModel?.input_token_cost_for_1_million_tokens,
				output_token_cost_for_1_million_tokens:
					aiModel?.output_token_cost_for_1_million_tokens,
				tax_percent: aiModel?.tax_percent,
				profit_percent: aiModel?.profit_percent,
				tts_cost_for_1_million_chars: aiModel?.tts_cost_for_1_million_chars,
				stt_cost_for_1_minute: aiModel?.stt_cost_for_1_minute,
				can_generate_image: aiModel?.can_generate_image,
				supports_tts: aiModel?.supports_tts,
				is_default: aiModel?.is_default,
			});
		}
	}, [id, aiModel]);

	if (aiModelLoading) return <FullScreenLoader />;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex flex-col justify-around overflow-y-auto"
		>
			<div className="flex flex-col gap-4 px-4 pb-4">
				<FormField
					name="model_name"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Model nomi')}</FormLabel>
							<FormControl>
								<Input {...field} placeholder={t('Model nomi')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					name="provider"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>{t('Provider')}</FormLabel>
							<FormControl>
								<Select value={field.value} onValueChange={field.onChange}>
									<SelectTrigger>
										<SelectValue placeholder={t('Select provider')} />
									</SelectTrigger>
									<SelectContent>
										{Object.values(AiModelProvider).map((provider) => (
											<SelectItem
												key={provider}
												value={provider}
												className="cursor-pointer font-medium text-sm hover:bg-accent"
											>
												{provider}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormInput
					name="model_version"
					label={t('Model versiyasi')}
					isRequired
					control={form.control}
					placeholder={t('Model versiyasi')}
				/>

				<FormField
					control={form.control}
					name="is_default"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-0.5">
								<FormLabel>{t('Standart model sifatida belgilash')}</FormLabel>
								<FormDescription>
									{t(
										'Ushbu modelni standart model sifatida belgilash. Agar tanlansa, tizim ushbu modelni avtomatik tanlaydi.',
									)}
								</FormDescription>
							</div>
							<FormControl>
								<Switch checked={field.value} onCheckedChange={field.onChange} />
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="can_generate_image"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-0.5">
								<FormLabel>{t('Rasm yarata oladi')}</FormLabel>
								<FormDescription>
									{t(
										'Ushbu model rasm yaratishi mumkin. Faqat shunday modellar "Rasm generatsiyasi" amalida tanlanadi.',
									)}
								</FormDescription>
							</div>
							<FormControl>
								<Switch checked={field.value} onCheckedChange={field.onChange} />
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="supports_tts"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
							<div className="space-y-0.5">
								<FormLabel>{t('Ovozli (TTS) model')}</FormLabel>
								<FormDescription>
									{t(
										'Ushbu model matnni nutqqa aylantiradi (TTS). Tizim "Standart model" deb belgilangan TTS modelidan foydalanadi.',
									)}
								</FormDescription>
							</div>
							<FormControl>
								<Switch checked={field.value} onCheckedChange={field.onChange} />
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					name="description_uz"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Izoh (uz)')}</FormLabel>
							<FormControl>
								<Textarea {...field} placeholder={t('Izohni kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="description_ru"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Izoh (ru)')}</FormLabel>
							<FormControl>
								<Textarea {...field} placeholder={t('Izohni kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					name="description_en"
					control={form.control}
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t('Izoh (en)')}</FormLabel>
							<FormControl>
								<Textarea {...field} placeholder={t('Izohni kiriting')} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormNumberInput
					name="input_token_cost_for_1_million_tokens"
					label={t('Input token narxi (1 million token uchun)')}
					isRequired
					control={form.control}
					decimalScale={5}
					placeholder={t('Input token narxi (1 million token uchun)')}
				/>

				<FormNumberInput
					name="output_token_cost_for_1_million_tokens"
					label={t('Output token narxi (1 million token uchun)')}
					isRequired
					control={form.control}
					decimalScale={5}
					placeholder={t('Output token narxi (1 million token uchun)')}
				/>

				<FormNumberInput
					name="tax_percent"
					label={t('Soliq (%)')}
					isRequired
					control={form.control}
					decimalScale={2}
					placeholder={t('Masalan, 12')}
				/>

				<FormNumberInput
					name="profit_percent"
					label={t('Foyda (%)')}
					isRequired
					control={form.control}
					decimalScale={2}
					placeholder={t('Masalan, 10')}
				/>

				<FormNumberInput
					name="tts_cost_for_1_million_chars"
					label={t('TTS narxi (1M belgi uchun, USD)')}
					control={form.control}
					decimalScale={5}
					placeholder={t('Masalan, 15')}
				/>

				<FormNumberInput
					name="stt_cost_for_1_minute"
					label={t('STT narxi (1 daqiqa uchun, USD)')}
					control={form.control}
					decimalScale={5}
					placeholder={t('Masalan, 0.006')}
				/>
			</div>

			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<Button
						onClick={() => setIsOpen(false)}
						type="reset"
						variant="outline"
						className="w-full shadow-none hover:bg-background"
					>
						{t('Bekor qilish')}
					</Button>
					<Button
						disabled={!isValid || !isDirty}
						loading={isPending}
						className="w-full"
						type="submit"
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
};

export default AiModelsForm;
