import type { Meta, Story } from '@storybook/react';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '../ui/button';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormSection,
} from '../ui/form';
import { Input } from '../ui/input';
export default {
	title: 'Form',
	component: Form,
} as Meta;

const Template: Story = (_args) => {
	const methods = useForm();

	return (
		<FormProvider {...methods}>
			<form onSubmit={methods.handleSubmit((data) => alert(JSON.stringify(data)))}>
				<FormSection label="Personal Information">
					<FormField
						name="firstName"
						control={methods.control}
						rules={{ required: 'First name is required' }}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Ism</FormLabel>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormDescription>This is your first name.</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						name="lastName"
						control={methods.control}
						rules={{ required: 'Last name is required' }}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Last Name</FormLabel>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormDescription>This is your last name.</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
				</FormSection>

				<FormSection label="Contact Information">
					<FormField
						name="email"
						control={methods.control}
						rules={{ required: 'Email is required' }}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Email</FormLabel>
								<FormControl>
									<Input type="email" {...field} />
								</FormControl>
								<FormDescription>We will never share your email.</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						name="phone"
						control={methods.control}
						rules={{ required: 'Phone number is required' }}
						render={({ field }) => (
							<FormItem className="my-2">
								<FormLabel>Phone</FormLabel>
								<FormControl>
									<Input type="tel" {...field} />
								</FormControl>
								<FormDescription>
									We will never share your phone number.
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
					<Button type="submit" className="space-y-2">
						Submit
					</Button>
				</FormSection>
			</form>
		</FormProvider>
	);
};

export const Default = Template.bind({});
Default.args = {};
