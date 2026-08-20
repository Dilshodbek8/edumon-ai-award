import { Button } from '@esm-front/shared-ui';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { DocsContentRefinerSchema } from './schema';

interface DocumentationContentRefinerProps {
	readonly resetFilter: () => void;
}

export default function DocumentationContentRefiner({
	resetFilter,
}: DocumentationContentRefinerProps) {
	const { t } = useTranslation();

	const { control } = useFormContext<DocsContentRefinerSchema>();

	return (
		<div className="flex flex-col gap-2">
			<Button variant="secondary" onClick={resetFilter}>
				{t('Tozalash')}
			</Button>
		</div>
	);
}
