import type { Dispatch, FC, SetStateAction } from 'react';

import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { parseAsString, useQueryState } from 'nuqs';
import type { TCourse } from '@esm-front/shared/types';
import { ChurchIcon } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { courseFormSchemaType } from '../schema';
import { CourseForm } from './course-form';

interface Props {
	readonly open: boolean;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
	readonly courses: TCourse[];
}

export const CourseDrawer: FC<Props> = ({ open, setOpen, courses }) => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	const {
		reset,
		formState: { isDirty },
	} = useFormContext<courseFormSchemaType>();

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			reset();
		},
	});
	return (
		<Credenza open={open} onOpenChange={handleStateChange}>
			<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-xl ">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<ChurchIcon className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-2 font-medium text-xl">
						{t("Kurs qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<CourseForm setOpen={setOpen} courses={courses} />
			</CredenzaContent>
		</Credenza>
	);
};
