import type { Meta, StoryFn } from '@storybook/react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Button } from '../ui/button';
import { Toaster } from '../ui/toaster';

type ToasterProps = React.ComponentProps<typeof Toaster>;

const meta: Meta<ToasterProps> = {
	title: 'Toaster',
	component: Toaster,
	argTypes: {
		position: {
			control: { type: 'select' },
			options: [
				'top-left',
				'top-center',
				'top-right',
				'bottom-left',
				'bottom-center',
				'bottom-right',
			],
		},
		autoClose: { control: 'number' },
		hideProgressBar: { control: 'boolean' },
		newestOnTop: { control: 'boolean' },
		closeOnClick: { control: 'boolean' },
		rtl: { control: 'boolean' },
		pauseOnFocusLoss: { control: 'boolean' },
		draggable: { control: 'boolean' },
		pauseOnHover: { control: 'boolean' },
		className: { control: 'text' },
	},
	parameters: {
		docs: {
			description: {
				component:
					'A dynamic Toaster component wrapping react-toastify’s ToastContainer. Use the controls below to interactively modify its behavior.',
			},
		},
	},
};

export default meta;

// Define the Template function with proper TypeScript types
const Template: StoryFn<ToasterProps> = (args) => {
	const handleSuccess = () => {
		toast.success('This is a success message!');
	};

	const handleError = () => {
		toast.error('This is an error message!');
	};

	const handleWarning = () => {
		toast.warning('This is a warning message!');
	};

	const handleInfo = () => {
		toast.info('This is an info message!');
	};

	const functionThatReturnPromise = () =>
		new Promise((resolve) => setTimeout(resolve, 3000));

	return (
		<div>
			<div className="flex items-center gap-2">
				<Button onClick={handleSuccess}>Show Success Toast</Button>
				<Button onClick={handleError}>Show Error Toast</Button>
				<Button onClick={handleWarning}>Show Warning Toast</Button>
				<Button onClick={handleInfo}> Show Info Toast</Button>
				<Button
					onClick={() => {
						toast.promise(functionThatReturnPromise(), {
							pending: 'Promise is pending',
							success: 'Promise resolved 👌',
							error: 'Promise rejected 🤯',
						});
					}}
				>
					Show promise toast
				</Button>
			</div>
			<Toaster {...args} />
		</div>
	);
};

export const Default = Template.bind({});
Default.args = {
	position: 'top-center',
	autoClose: 3000,
	hideProgressBar: false,
	newestOnTop: false,
	closeOnClick: true,
	rtl: false,
	pauseOnFocusLoss: true,
	draggable: true,
	pauseOnHover: true,
	className: 'text-sm',
};

export const LongDuration = Template.bind({});
LongDuration.args = {
	...Default.args,
	autoClose: 5000,
};

export const HiddenProgressBar = Template.bind({});
HiddenProgressBar.args = {
	...Default.args,
	hideProgressBar: true,
};
