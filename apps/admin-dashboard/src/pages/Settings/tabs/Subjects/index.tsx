import {
	type SubjectResponseDto,
	useSubjectControllerFindAll,
} from '@esm-front/shared';
import { Form } from '@esm-front/shared-ui';
import { removeFalseFields } from '@esm-front/shared/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import SubjectsDataTable from './components/subjects-data-table';
import SubjectsDrawer from './components/subjects-drawer';
import SubjectsHeader from './components/subjects-header';
import { subjectSchema, type SubjectSchema } from './schema';

const Subjects = () => {
	const [isOpen, setIsOpen] = useState(false);

	const abortControllerRef = useRef<AbortController | null>(null);

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const { data: subjects, isLoading } = useSubjectControllerFindAll<
		Array<SubjectResponseDto>
	>(
		{ search: deferredQuery },
		{
			query: {
				queryKey: ['subjects', removeFalseFields({ search: deferredQuery })],
			},
		},
	);

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		// Abort the previous request
		return () => {
			controller.abort();
		};
	}, [deferredQuery, abortControllerRef]);

	useEffect(() => {
		// Cleanup the abort controller
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	const form = useForm<SubjectSchema>({
		resolver: zodResolver(subjectSchema()),
		mode: 'onChange',
		defaultValues: {
			name_uz: '',
			name_ru: '',
			name_en: '',
		},
	});

	return (
		<Form {...form}>
			<SubjectsDrawer isOpen={isOpen} setIsOpen={setIsOpen} />
			<SubjectsHeader
				setSearchTerm={setSearchTerm}
				searchTerm={searchTerm}
				total={subjects?.length || 0}
				setOpen={setIsOpen}
			/>
			<SubjectsDataTable
				data={subjects || []}
				isLoading={isLoading}
				setIsOpen={setIsOpen}
			/>
		</Form>
	);
};

export default Subjects;
