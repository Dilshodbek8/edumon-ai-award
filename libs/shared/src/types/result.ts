type MetaType<M extends object = {}> = {
	total: number;
	page: number;
	take: number;
} & M;

export type APIResponse<T extends object, customMeta extends object = {}> = {
	data: T[];
	meta: MetaType<customMeta>;
};

export type APIResponseObject<
	T extends object,
	metaInfo extends object = {},
> = {
	data: T;
	meta: MetaType<metaInfo>;
};
