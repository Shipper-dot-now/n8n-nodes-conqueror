import type { INodeProperties } from 'n8n-workflow';
import { marketOptions, projectField, simplifyField } from './shared';

export const keywordOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['keyword'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				description: "Get many of the project's saved keywords",
				action: 'Get many saved keywords',
			},
			{
				name: 'Get Metrics',
				value: 'getMetrics',
				description: 'Get search volume, difficulty, CPC and trends for keywords',
				action: 'Get keyword metrics',
			},
			{
				name: 'Research',
				value: 'research',
				description: 'Find related keyword ideas for up to 5 seed keywords',
				action: 'Research keywords',
			},
			{
				name: 'Save',
				value: 'save',
				description: "Save keywords to the project's saved keywords",
				action: 'Save keywords',
			},
		],
		default: 'research',
	},
];

const show = (operation: string) => ({ resource: ['keyword'], operation: [operation] });

export const keywordFields: INodeProperties[] = [
	projectField({ resource: ['keyword'], operation: ['getAll', 'getMetrics', 'research', 'save'] }),

	// Research
	{
		displayName: 'Seed Keywords',
		name: 'seeds',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. seo tools, keyword research',
		description: 'One to five seed keywords, separated by commas. Each seed is one paid lookup.',
		displayOptions: { show: show('research') },
	},
	simplifyField(show('research'), 'keyword idea'),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: show('research') },
		options: [
			{
				displayName: 'Include Clickstream Data',
				name: 'includeClickstreamData',
				type: 'boolean',
				default: false,
				description:
					'Whether to refine search volumes with clickstream data. Doubles the credit cost.',
			},
			{
				displayName: 'Results per Seed',
				name: 'resultLimit',
				type: 'options',
				options: [
					{ name: '150', value: 150 },
					{ name: '300', value: 300 },
					{ name: '500', value: 500 },
				],
				default: 150,
				description: 'Maximum keyword ideas returned for each seed',
			},
			...marketOptions,
		],
	},

	// Get Metrics
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. seo tools, best seo tools',
		description: 'Keywords to get metrics for, separated by commas or new lines (up to 700)',
		displayOptions: { show: show('getMetrics') },
	},
	simplifyField(show('getMetrics'), 'keyword'),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: show('getMetrics') },
		options: [
			{
				displayName: 'Include Clickstream Data',
				name: 'includeClickstreamData',
				type: 'boolean',
				default: false,
				description:
					'Whether to refine search volumes with clickstream data. Doubles the credit cost.',
			},
			{
				displayName: 'Include Monthly Trends',
				name: 'includeMonthlyTrends',
				type: 'boolean',
				default: true,
				description: 'Whether to include monthly search volume for the last 12 months',
			},
			...marketOptions,
		],
	},

	// Get Many (saved keywords)
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'options',
		options: [
			{ name: '50', value: 50 },
			{ name: '100', value: 100 },
			{ name: '250', value: 250 },
		],
		default: 100,
		description: 'Max number of results to return',
		displayOptions: { show: show('getAll') },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show('getAll') },
		options: [
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				placeholder: 'e.g. seo',
				description: 'Only keywords containing this text',
			},
			{
				displayName: 'Tags',
				name: 'tags',
				type: 'string',
				default: '',
				placeholder: 'e.g. blog, pricing',
				description: 'Only keywords with any of these tags, separated by commas',
			},
		],
	},

	// Save
	{
		displayName: 'Keywords',
		name: 'keywordsToSave',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. seo tools, best seo tools',
		description: 'Keywords to save, separated by commas or new lines (up to 100)',
		displayOptions: { show: show('save') },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: show('save') },
		options: [
			{
				displayName: 'Tags',
				name: 'tags',
				type: 'string',
				default: '',
				placeholder: 'e.g. blog, pricing',
				description: 'Tags to add to every saved keyword, separated by commas',
			},
			{
				displayName: 'Tag Mode',
				name: 'tagMode',
				type: 'options',
				options: [
					{
						name: 'Append',
						value: 'append',
						description: 'Add the tags to the keywords’ existing tags',
					},
					{
						name: 'Replace',
						value: 'replace',
						description: 'Remove the keywords’ existing tags first',
					},
				],
				default: 'append',
			},
			...marketOptions,
		],
	},
];
