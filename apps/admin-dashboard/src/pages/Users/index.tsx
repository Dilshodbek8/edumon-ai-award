import {
	useAdministrationControllerGetUsers,
	UserRoleTypeEnum,
} from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	DataTable,
	DynamicBreadcrumbs,
	Pagination,
	Wrapper,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { AdminUsersType } from '@esm-front/shared/types';
import { removeFalseFields } from '@esm-front/shared/utils';
import { MapIcon } from 'lucide-react';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import { UsersHeader } from './_components/users-header';
import { adminUsersTableColumns } from './_components/users-table/users-table-columns';

export default function Users() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const [searchTerm, setSearchTerm] = useState<string | undefined>(undefined);

	const [userType] = useQueryState('user_type', parseAsString);
	const navigate = useNavigate();

	const abortControllerRef = useRef<AbortController | null>(null);

	const effectiveSearch = searchTerm === undefined ? '' : searchTerm;
	const deferredQuery = useDeferredValue(effectiveSearch);

	const queryOptions = {
		page,
		take,
		search: deferredQuery,
		user_type:
			(userType as UserRoleTypeEnum) || UserRoleTypeEnum.USER,
	};

	const { data, isLoading } = useAdministrationControllerGetUsers<
		APIResponse<AdminUsersType>
	>(queryOptions, {
		query: {
			queryKey: ['administration/users', removeFalseFields(queryOptions)],
		},
	});

	useEffect(() => {
		const controller = new AbortController();
		abortControllerRef.current = controller;

		return () => {
			controller.abort();
		};
	}, [deferredQuery, page, take, abortControllerRef]);

	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	const { columns } = adminUsersTableColumns();

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							link: '/users',
							title: t('Foydalanuvchilar'),
						},
					]}
				/>
			</div>
			<Wrapper>
				<UsersHeader setSearchTerm={setSearchTerm} total={data?.meta?.total!} />
				<DataTable
					isLoading={isLoading}
					onRowClick={(row) => navigate(`/users/${row?.id}`)}
					empty={{
						icon: (
							<Button
								variant="outline"
								size="icon"
								className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
							>
								<MapIcon className="h-6 w-6" />
							</Button>
						),
						title: t('Foydalanuvchi topilmadi'),
						subtitle: t('Foydalanuvchilar mavjud emas'),
					}}
					columns={columns}
					data={data ? data?.data : []}
				/>
				<Pagination total={data?.meta?.total} />
			</Wrapper>
		</>
	);
}
