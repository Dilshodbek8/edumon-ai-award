import { parseAsString, useQueryState } from 'nuqs';
import { SmsTemplateType } from '@esm-front/shared';
import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	type OptionType,
	ReactSelect,
} from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { SmsTemplatesRefinerSchema } from '../schema';

interface SmsTemplatesRefinerProps {
	readonly resetRefiner: () => void;
}

const smsTemplatesTypeOptions: OptionType[] = Object.values(
	SmsTemplateType,
).map((el) => {
	return {
		label: el,
		value: el,
	};
}) as OptionType[];

export default function SmsTemplatesRefiner({
	resetRefiner,
}: SmsTemplatesRefinerProps) {
	const { t } = useTranslation();
	const [, setSmsTemplateType] = useQueryState('sms_template_type', parseAsString);

	const { control } = useFormContext<SmsTemplatesRefinerSchema>();

	return (
		<div className="flex items-center gap-2">
			<FormField
				control={control}
				name="sms_template_type"
				render={({ field }) => (
					<FormItem>
						<FormControl>
							<ReactSelect
								value={field.value}
								onChange={(selected) => {
									setSmsTemplateType(selected as string);
									field.onChange(selected);
								}}
								isSearchable={true}
								className="lg:min-w-56 min-w-max"
								isClearable={false}
								placeholder={t('SMS turlarini tanlang')}
								id="sms_template_type"
								options={smsTemplatesTypeOptions as OptionType[]}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<Button variant="secondary" size="sm" onClick={resetRefiner}>
				{t('Tozalash')}
			</Button>
		</div>
	);
}
