import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
	Logo,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import VerificationForm from './verification-form';

const Verification = () => {
	const { t } = useTranslation();

	return (
		<div className="flex h-full items-center justify-center min-h-screen">
			<Card className="gap-4 max-w-lg">
				<CardHeader>
					<Logo />
					<CardTitle className="text-base tracking-tight">
						{t('Verification')}
					</CardTitle>
					<CardDescription>
						{t(
							'Please enter the authentication code. We have sent the authentication code to your phone number.',
						)}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<VerificationForm />
				</CardContent>
				<CardFooter>
					<p className="text-muted-foreground px-8 text-center text-sm">
						{t("Haven't received it?")}
					</p>
					<Button
						variant="link"
						className="hover:text-primary underline underline-offset-4"
					>
						{t('Resend a new code.')}
					</Button>
				</CardFooter>
			</Card>
		</div>
	);
};

export default Verification;
