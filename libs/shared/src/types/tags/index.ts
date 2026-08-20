enum TagTypeEnum {
	STUDENT = 'STUDENT',
	GROUP = 'GROUP',
	LEAD = 'LEAD',
}

export type TTags = {
	id: string;
	branch_id: string;
	type: TagTypeEnum;
	tagName: string;
	color: string;
};
