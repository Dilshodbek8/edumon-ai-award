'use client';

import { useTranslation } from 'react-i18next';
import MultiStepForm from '../../../../features/on-boarding/components/multi-step-form';
import { bookDemoFormConfig } from '../../../../features/on-boarding/constants/book-demo-form-config';
import { MtStepFormProvider } from '../../../../features/on-boarding/contexts/multi-step-form-context';

export default function BookDemoPage() {
	const { t } = useTranslation();
	return (
		<MtStepFormProvider>
			<MultiStepForm formConfig={bookDemoFormConfig(t)} />
		</MtStepFormProvider>
	);
}
