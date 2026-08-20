import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	ParentType,
} from '@esm-front/shared';
import {
	Button,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	PhoneInput,
	ReactSelect,
} from '@esm-front/shared-ui';
import {
	ACTIONS_ICON_SIZE,
	relationsOptions,
} from '@esm-front/shared/variables';
import { Plus, Trash2Icon } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import DynamicFieldBuilder from '../../../../../components/dynamic-definition-fields/dynamic-field-builder';
import PreviewDynamicElements from '../dynamic-values/components/preview-dynamic-elements';

interface Props {
	dynamicFieldDefinitions: Array<DynamicFieldDefinitionControllerFindOneDtoType>;
}

export default function EntRelForm({ dynamicFieldDefinitions }: Props) {
	const { t } = useTranslation();
	const { control } = useFormContext();

	const { fields, append, remove } = useFieldArray({
		name: 'relations',
		control: control,
	});

	function addRelation() {
		append({
			type: ParentType.FATHER,
			name: '',
			surname: '',
			phone_number: '',
			leads_id: '',
		});
	}

	return (
		<>
			<div className="flex flex-col gap-3 rounded-xl border bg-veil p-4">
				<h3 className="font-medium text-sm">{t('Qarindoshlik malumotlari')}</h3>
				{fields.map((item, index) => (
					<div
						key={item.id}
						className="flex lg:flex-nowrap flex-wrap items-center gap-3"
					>
						<FormField
							control={control}
							name={`relations.${index}.type`}
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel htmlFor="relation-type" isRequired>
										{t('Qarindoshlik turi')}
									</FormLabel>
									<ReactSelect
										{...field}
										inputId="relation-type"
										isSearchable={false}
										value={field.value}
										options={relationsOptions(t)}
										placeholder={t('Qarindoshlik turi tanlang')}
									/>
								</FormItem>
							)}
						/>

						<FormInput
							name={`relations.${index}.name`}
							placeholder={t('Ismini kiriting')}
							label={t('Ism')}
							isRequired
						/>

						<FormInput
							name={`relations.${index}.surname`}
							placeholder={t('Familaysini kiriting')}
							label={t('Familyasi')}
							isRequired
						/>

						<FormField
							control={control}
							name={`relations.${index}.phone_number`}
							render={({ field }) => (
								<FormItem className="w-full space-y-1">
									<FormLabel isRequired htmlFor={`relations.${index}.phone_number`}>
										{t('Tel')}
									</FormLabel>
									<FormControl>
										<PhoneInput
											{...field}
											className="w-full"
											id={`relations.${index}.phone_number`}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<Button
							onClick={() => remove(index)}
							type="button"
							variant="link"
							icon={<Trash2Icon size={ACTIONS_ICON_SIZE} />}
							className="self-end text-destructive"
						>
							{t("O'chirish")}
						</Button>
					</div>
				))}

				<Button
					type="button"
					variant={'link'}
					size="md"
					className="w-max self-center"
					icon={<Plus size={ACTIONS_ICON_SIZE} />}
					disabled={fields?.length === 2}
					onClick={addRelation}
				>
					{t("Qarindosh qo'shish")}
				</Button>
			</div>

			<div className="my-2 flex flex-col gap-3 rounded-xl border bg-veil p-4">
				<div className="flex items-center justify-between">
					<h3 className="font-medium text-sm">{t("Qo'shimcha ma'lumotlari")}</h3>
					<DynamicFieldBuilder
						targetEntity={DynamicFieldDefinitionControllerFindAllTargetEntity.LEAD}
					/>
				</div>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<FormField
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Telegram profil nomi')}</FormLabel>
								<FormControl>
									<Input
										defaultValue={'t.me/'}
										type="text"
										placeholder={t('Telegram profil nomi')}
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
						name="telegram_username"
					/>
					<FormField
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t('Email')}</FormLabel>
								<FormControl>
									<Input type="email" placeholder={t('Email')} {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
						name="email"
					/>
				</div>
				<PreviewDynamicElements dynamicFieldDefinitions={dynamicFieldDefinitions} />
			</div>
		</>
	);
}
