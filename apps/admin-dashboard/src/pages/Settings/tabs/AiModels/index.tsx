import { parseAsString, useQueryState } from 'nuqs';
import {
	type AiModelProviders,
	useAiModelsControllerFindAll,
} from '@esm-front/shared';
import { Form } from '@esm-front/shared-ui';
import { AiModelProvider } from '@esm-front/shared/enum';
import type { AIModelType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AiModelHeader from './components/ai-model-header';
import AiModelTable from './components/ai-model-table';
import AiModelsDrawer from './components/ai-models-drawer';
import AiModelsRefiner from './components/ai-models-refiner';
import {
	aiModelSchema,
	type AIModelSchema,
	type AIModelSchemaForRefiner,
	aiModelSchemaForRefiner,
} from './schema';

const AiModels = () => {
	const { t } = useTranslation();
	const [isOpen, setIsOpen] = useState(false);

	const [provider, setProvider] = useQueryState('provider', parseAsString);

	const hasFilterParams = [provider].some(Boolean);
	const [refinerOpen, setRefinerOpen] = useState<boolean>(
		hasFilterParams || false,
	);

	const aiModelsFindAllQueryParams = provider
		? { provider: [provider] as Array<AiModelProviders> }
		: {};

	const {
		data: aiModels,
		isLoading,
		error,
	} = useAiModelsControllerFindAll<Array<AIModelType>>(
		aiModelsFindAllQueryParams,
		{
			query: {
				queryKey: ['ai-models', aiModelsFindAllQueryParams],
			},
		},
	);

	const providerValues = Object.values(AiModelProvider) as [
		AiModelProvider,
		...AiModelProvider[],
	];

	const form = useForm<AIModelSchema>({
		resolver: zodResolver(aiModelSchema(t)),
		mode: 'onChange',
		defaultValues: {
			model_name: '',
			provider: providerValues[0],
			model_version: '',
			description_uz: '',
			description_ru: '',
			description_en: '',
			input_token_cost_for_1_million_tokens: 0,
			output_token_cost_for_1_million_tokens: 0,
			is_default: false,
		},
	});

	const refinerForm = useForm<AIModelSchemaForRefiner>({
		resolver: zodResolver(aiModelSchemaForRefiner()),
		mode: 'onChange',
		defaultValues: {
			provider: providerValues[0],
		},
	});

	useEffect(() => {
		if (provider) {
			refinerForm.setValue('provider', provider as AiModelProvider);
		}
	}, [provider]);

	function resetRefiner() {
		refinerForm.reset();
		setProvider(null);
		setRefinerOpen(false);
	}

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<Form {...form}>
			<div className="flex flex-col gap-2">
				<AiModelsDrawer isOpen={isOpen} setIsOpen={setIsOpen} />
				<AiModelHeader
					total={aiModels?.length || 0}
					setOpen={setIsOpen}
					setRefinerOpen={setRefinerOpen}
				/>
				<Form {...refinerForm}>
					{refinerOpen && <AiModelsRefiner resetFilter={resetRefiner} />}
				</Form>
				<AiModelTable
					data={aiModels || []}
					isLoading={isLoading}
					setIsOpen={setIsOpen}
				/>
			</div>
		</Form>
	);
};

export default AiModels;
