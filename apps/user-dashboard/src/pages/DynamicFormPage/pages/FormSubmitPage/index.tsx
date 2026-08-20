import { useFormControllerGetOnePublic } from '@esm-front/shared';
import { Loader } from '@esm-front/shared-ui';
import type { FormContentWithShareUrl } from '@esm-front/shared/types';
import { useParams } from 'react-router-dom';
import type {
	FormAdditionalAttributes,
	FormElementInstance,
} from '../Builder/_components/FormElements';
import FormSubmitComponent from './components/FormSubmit';
import NotPublishedForm from './components/not-published';

const FormSubmitPage = () => {
	const params = useParams<{ formURL: string }>();

	const {
		data: formContent,
		isLoading: isLoadingForm,
		error,
	} = useFormControllerGetOnePublic<FormContentWithShareUrl>(
		params?.formURL as string,
	);

	if (error) {
		return <NotPublishedForm />;
	}

	if (isLoadingForm) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-muted/40">
				<Loader />
			</div>
		);
	}

	let parsedContent:
		| [
				{ dynamicFields?: FormElementInstance[] } | undefined,
				{ standardFields?: unknown } | undefined,
		  ]
		| null = null;

	try {
		parsedContent = JSON.parse(formContent?.content ?? '[]');
	} catch {
		parsedContent = null;
	}

	if (!parsedContent) {
		return <NotPublishedForm />;
	}

	const dynamicFields = parsedContent[0]?.dynamicFields ?? [];
	const staticFields = parsedContent[1]
		?.standardFields as FormAdditionalAttributes;

	return (
		<FormSubmitComponent
			statisSubmissionFields={staticFields}
			content={dynamicFields}
			bannerUrl={formContent?.banner_img?.url ?? null}
			formId={formContent?.id!}
		/>
	);
};

export default FormSubmitPage;
