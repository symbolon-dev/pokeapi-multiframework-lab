export type SortOrder = 'id-asc' | 'id-desc' | 'name-asc' | 'name-desc';

export type Filters = {
	name: string;
	types: string[];
	generation: string | number;
	sort: string;
	order: string;
};
