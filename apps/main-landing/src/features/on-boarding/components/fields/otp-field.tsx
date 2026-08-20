import { handleApiError, useAuthControllerSendOtp } from '@esm-front/shared';
import {
	Button,
	FormControl,
	FormDescription,
	FormItem,
	FormLabel,
	FormMessage,
	InputOTP,
	InputOTPGroup,
	InputOTPSeparator,
	InputOTPSlot,
} from '@esm-front/shared-ui';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import type { ControllerRenderProps } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useMtStepFormContext } from '../../contexts/multi-step-form-context';
import type { FormFieldType } from '../../types/forms';

type TextFieldProps = {
	field: ControllerRenderProps;
	type: FormFieldType;
	label?: string;
	description?: string;
};

export const OtpInputField = ({
	field,
	label,
	description,
}: TextFieldProps) => {
	const sendPhoneMutation = useAuthControllerSendOtp();
	const { t } = useTranslation();
	const { formData } = useMtStepFormContext();

	function resendOtp() {
		if (!formData?.phoneNumber) {
			toast.error(t('Please enter your phone number'));
			return;
		}

		if (formData?.phoneNumber) {
			sendPhoneMutation.mutate(
				{
					data: {
						phone: formData?.phoneNumber as unknown as string,
					},
				},
				{
					onSuccess: () => {
						toast.success(t('Phone number sent successfully enter the code'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return (
		<FormItem className="flex w-full flex-col items-center space-y-1.5">
			{label && <FormLabel>{label}</FormLabel>}
			<FormControl>
				<InputOTP
					className="border-none"
					maxLength={6}
					autoComplete="one-time-code"
					inputMode="numeric"
					pattern={REGEXP_ONLY_DIGITS}
					pushPasswordManagerStrategy="none"
					{...field}
					value={field.value ?? ''}
				>
					<InputOTPGroup>
						<InputOTPSlot className="bg-muted text-foreground" index={0} />
						<InputOTPSlot className="bg-muted text-foreground" index={1} />
						<InputOTPSlot className="bg-muted text-foreground" index={2} />
					</InputOTPGroup>
					<InputOTPSeparator />
					<InputOTPGroup>
						<InputOTPSlot className="bg-muted text-foreground" index={3} />
						<InputOTPSlot className="bg-muted text-foreground" index={4} />
						<InputOTPSlot className="bg-muted text-foreground" index={5} />
					</InputOTPGroup>
				</InputOTP>
			</FormControl>
			<Button type="button" onClick={resendOtp} variant="link">
				{t('повторно отправить')}
			</Button>
			{description && <FormDescription>{description}</FormDescription>}
			<FormMessage />
		</FormItem>
	);
};
