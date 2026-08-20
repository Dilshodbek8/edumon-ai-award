import {
	useLanguageControllerFindAll,
	type LanguageResponseDto,
} from '@esm-front/shared';
import { Form } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import LanguageDataTable from './components/language-data-table';
import LanguageDrawer from './components/language-drawer';
import LanguageHeader from './components/language-header';
import { languageFormSchema, type LanguageFormSchemaType } from './schema';

const Languages = () => {
	const [isOpen, setIsOpen] = useState(false);

	const { data: languagesResponse, isLoading } = useLanguageControllerFindAll<
		LanguageResponseDto[]
	>({
		query: {
			queryKey: ['/api/vocabulary/languages'],
		},
	});

	const languages = Array.isArray(languagesResponse)
		? languagesResponse
		: (languagesResponse as unknown as { data?: LanguageResponseDto[] })?.data ||
			[];

	const form = useForm<LanguageFormSchemaType>({
		resolver: zodResolver(languageFormSchema()),
		mode: 'onChange',
		defaultValues: {
			code: '',
			name_uz: '',
			name_ru: '',
			name_en: '',
		},
	});

	return (
		<Form {...form}>
			<LanguageDrawer isOpen={isOpen} setIsOpen={setIsOpen} />
			<LanguageHeader total={languages.length || 0} setOpen={setIsOpen} />
			<LanguageDataTable
				data={languages}
				isLoading={isLoading}
				setIsOpen={setIsOpen}
			/>
		</Form>
	);
};

export default Languages;
