import { useBookingSpecialDayControllerFindAll } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { TBookingSpecialDays } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarX } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { BookingSpecialDaysForm } from './_components/booking-special-days-form';
import { BookingSpecialDaysHeader } from './_components/booking-special-days-header';
import { useBookingDaysCols } from './_hooks/use-booking-days-cols';
import {
	bookingSpecialDaysSchema,
	type BookingSpecialDaysType,
} from './_schema';

const BookingSpecialDays = () => {
	const { t } = useTranslation();
	const [open, setOpen] = useState<boolean>(false);
	const [, setId] = useQueryState('id', parseAsString);

	const { data: bookingSpecialDays, isLoading } =
		useBookingSpecialDayControllerFindAll<Array<TBookingSpecialDays>>({
			query: {
				queryKey: ['booking-special-days'],
			},
		});

	const form = useForm<BookingSpecialDaysType>({
		resolver: zodResolver(bookingSpecialDaysSchema(t)),
		mode: 'onChange',
		defaultValues: {
			is_working: false,
		},
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const cols = useBookingDaysCols({ setOpen });

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={handleStateChange}>
					<CredenzaContent className="w-full max-w-full p-0 pb-0 md:max-w-xl">
						<CredenzaHeader className="px-4">
							<Button
								variant="outline"
								size="icon"
								className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
							>
								<CalendarX className="h-5 w-5" />
							</Button>
							<CredenzaTitle className="my-3 font-medium">
								{t('Dam olish kunlarni belgilash')}
							</CredenzaTitle>
							<CredenzaDescription>
								{t(
									'Ushbu bo‘limda siz muayyan kunlarni dam olish yoki ish kuni sifatida belgilashingiz mumkin',
								)}
							</CredenzaDescription>
						</CredenzaHeader>
						<BookingSpecialDaysForm setOpen={setOpen} />
					</CredenzaContent>
					<Form {...form}>
						<BookingSpecialDaysHeader
							setOpen={setOpen}
							total={bookingSpecialDays?.length || 0}
						/>
					</Form>
					<DataTable
						columns={cols}
						data={bookingSpecialDays || []}
						isLoading={isLoading}
					/>
				</Credenza>
		</Form>
	);
};

export default BookingSpecialDays;
