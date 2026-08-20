import type { Meta, Story } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../ui/button';
import {
	Credenza,
	CredenzaBody,
	CredenzaClose,
	CredenzaContent,
	CredenzaDescription,
	CredenzaFooter,
	CredenzaHeader,
	CredenzaTitle,
	CredenzaTrigger,
} from '../ui/credenza'; // Adjust the import path as needed

export default {
	title: 'Credenza',
	component: Credenza,
} as Meta;

const Template: Story = (_args) => {
	return (
		<div>
			<Credenza>
				<CredenzaTrigger>
					<Button>Open Credenza</Button>
				</CredenzaTrigger>
				<CredenzaContent>
					<CredenzaHeader>
						<CredenzaTitle>Credenza Title</CredenzaTitle>
						<CredenzaClose>Close</CredenzaClose>
					</CredenzaHeader>
					<CredenzaBody>
						<CredenzaDescription>
							This is a description of the Credenza content.
						</CredenzaDescription>
						<p>Some content goes here...</p>
					</CredenzaBody>
					<CredenzaFooter>
						<CredenzaClose>
							<button type="button">Close</button>
						</CredenzaClose>
					</CredenzaFooter>
				</CredenzaContent>
			</Credenza>
		</div>
	);
};

export const Default = Template.bind({});

Default.args = {};

export const WithState = () => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Credenza open={isOpen} onOpenChange={setIsOpen}>
			<CredenzaTrigger>
				<Button>Open Credenza</Button>
			</CredenzaTrigger>
			<CredenzaContent>
				<CredenzaHeader>
					<CredenzaTitle>Credenza Title</CredenzaTitle>
					<CredenzaClose>Close</CredenzaClose>
				</CredenzaHeader>
				<CredenzaBody>
					<CredenzaDescription>
						This is a description of the Credenza content.
					</CredenzaDescription>
					<p>Some content goes here...</p>
				</CredenzaBody>
			</CredenzaContent>
		</Credenza>
	);
};
