import { useStudentAndGroupControllerGetGroupStudents } from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Tabs,
	TabsList,
	TabsTrigger,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { GroupStudent } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Users } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { ApplyGroupStudentActions } from './_components/apply-group-student-actions';
import { BulkAddStudentForm } from './_components/bulk-enroll-student-form';
import { AddNewStudentForm } from './_components/enroll-student-form';
import { GroupOfStudentsHeader } from './_components/group-of-students-header';
import { MobileStudentTable } from './_components/mobile-student-table';
import useStudentsCols from './_hooks/student-table-column';
import {
	bulkFormSchema,
	type bulkFormSchemaType,
	formSchema,
	type formSchemaType,
} from './_schema';

export default function GroupStudentsInstance() {
	const { id } = useParams();
	const { t } = useTranslation();

	const [drawerActions, setDrawerActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});
	const [addMode, setAddMode] = useState<'single' | 'bulk'>('single');

	const queryOptions = {
		group_id: id!,
	};

	const { data: students, isLoading } =
		useStudentAndGroupControllerGetGroupStudents<Array<GroupStudent>>(
			queryOptions,
			{
				query: {
					enabled: !!queryOptions?.group_id,
					queryKey: ['/student-group/students', queryOptions],
				},
			},
		);

	const form = useForm<formSchemaType>({
		resolver: zodResolver(formSchema(t)),
		mode: 'onChange',
		defaultValues: {
			started_date: undefined,
			student_id: undefined,
			status_in_group: undefined,
		},
	});

	const bulkForm = useForm<bulkFormSchemaType>({
		resolver: zodResolver(bulkFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			students: [],
		},
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: isDirty || bulkForm.formState.isDirty,
		onConfirm: ({ modalState }) => {
			setDrawerActions({ isOpen: modalState, type: 'create' });
			reset();
			bulkForm.reset();
			setAddMode('single');
		},
	});

	const { columns } = useStudentsCols();

	function handleTabChange(value: string) {
		if (value === 'single' || value === 'bulk') {
			setAddMode(value);
		}
	}

	return (
		<Form {...form}>
			<GroupOfStudentsHeader
				setActions={setDrawerActions}
				total={students?.length || 0}
				groupStudents={students || []}
			/>

			<DataTable
				empty={{
					title: t("Bu joyda sizning talabalar ro'yxatingiz bo'ladi"),
					subtitle: t("Yangi talaba qo'shing!"),
				}}
				isLoading={isLoading}
				columns={columns}
				data={students || []}
				responsiveComponent={<MobileStudentTable studentList={students || []} />}
			/>

			<ApplyGroupStudentActions />
			<Credenza open={drawerActions?.isOpen} onOpenChange={handleStateChange}>
				<CredenzaContent
					className={`px-0 pb-0 ${addMode === 'bulk' ? 'sm:w-[600px]' : ''}`}
				>
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Users className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium sm:text-base md:text-lg">
							{t("Talaba qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<div className="px-4 pb-2">
						<Tabs value={addMode} onValueChange={handleTabChange}>
							<TabsList className="w-full">
								<TabsTrigger value="single" className="flex-1">
									{t('Yakka')}
								</TabsTrigger>
								<TabsTrigger value="bulk" className="flex-1">
									{t('Ommaviy')}
								</TabsTrigger>
							</TabsList>
						</Tabs>
					</div>
					{addMode === 'single' ? (
						<AddNewStudentForm
							groupStudents={students || []}
							close={setDrawerActions}
						/>
					) : (
						<Form {...bulkForm}>
							<BulkAddStudentForm
								groupStudents={students || []}
								close={(actions) => {
									setDrawerActions(actions);
									if (typeof actions === 'object' && !actions.isOpen) {
										bulkForm.reset();
									}
								}}
							/>
						</Form>
					)}
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
