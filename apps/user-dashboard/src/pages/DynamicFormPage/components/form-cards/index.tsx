import type { FormResponse } from '@esm-front/shared/types';
import type React from 'react';
import { Fragment, memo } from 'react';
import FormCard from '../form-card';

interface FormCardsProps {
	forms: FormResponse[];
}

const FormCards: React.FC<FormCardsProps> = ({ forms }) => {
	return (
		<Fragment>
			{forms?.map((form: FormResponse) => (
				<FormCard key={form.id} form={form} />
			))}
		</Fragment>
	);
};

export default memo(FormCards);
