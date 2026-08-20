import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { AiModelProvider } from '@esm-front/shared/enum';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { AIModelSchemaForRefiner } from '../schema';

interface IAiModelsRefinerProps {
	readonly resetFilter: () => void;
}

export default function AiModelsRefiner({
	resetFilter,
}: IAiModelsRefinerProps) {
	const { t } = useTranslation();
	const form = useFormContext<AIModelSchemaForRefiner>();
	const [, setProvider] = useQueryState('provider', parseAsString);

	return (
		<div className="flex items-center gap-2">
			<FormField
				name="provider"
				control={form.control}
				render={({ field }) => (
					<FormItem>
						<FormControl>
							<Select
								value={field.value}
								onValueChange={(value) => {
									setProvider(value);
									field.onChange(value);
								}}
							>
								<SelectTrigger className="min-w-48">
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

			<Button variant="secondary" size="md" onClick={resetFilter}>
				{t('Tozalash')}
			</Button>
		</div>
	);
}
