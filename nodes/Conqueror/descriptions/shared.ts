import type { INodeProperties } from 'n8n-workflow';

type Show = { resource: string[]; operation: string[] };

/** The project an operation runs in: picked from a list, or given by ID. */
export function projectField(show: Show): INodeProperties {
	return {
		displayName: 'Project',
		name: 'project',
		type: 'resourceLocator',
		default: { mode: 'list', value: '' },
		required: true,
		description: 'The Conqueror project to run this in. Its market is the default for lookups.',
		displayOptions: { show },
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				typeOptions: {
					searchListMethod: 'searchProjects',
					searchable: true,
				},
			},
			{
				displayName: 'ID',
				name: 'id',
				type: 'string',
				placeholder: 'e.g. 3f2c9a1e-...',
			},
		],
	};
}

/** Whether to split a list response into one item per row. */
export function simplifyField(show: Show, rows: string): INodeProperties {
	return {
		displayName: 'Simplify',
		name: 'simplify',
		type: 'boolean',
		default: true,
		description: `Whether to return one item per ${rows} instead of the full response`,
		displayOptions: { show },
	};
}

/** Market overrides; the project's market is used when they're left out. */
export const marketOptions: INodeProperties[] = [
	{
		displayName: 'Location Code',
		name: 'locationCode',
		type: 'number',
		default: 2840,
		description:
			'DataForSEO location code, e.g. 2840 for the United States. Defaults to the project market.',
	},
	{
		displayName: 'Language Code',
		name: 'languageCode',
		type: 'string',
		default: '',
		placeholder: 'e.g. en',
		description: 'Language code. Defaults to the project market language.',
	},
];
