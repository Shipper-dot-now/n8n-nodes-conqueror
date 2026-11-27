import type { INodeProperties } from 'n8n-workflow';
import { marketOptions, projectField, simplifyField } from './shared';

// SERP, Domain, Backlink and AI Search: the research lookups. Each run is a
// paid lookup in the user's Conqueror plan.

export const serpOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['serp'] } },
		options: [
			{
				name: 'Get Results',
				value: 'getResults',
				description: 'Get live Google organic results for up to 10 keywords',
				action: 'Get SERP results',
			},
		],
		default: 'getResults',
	},
];

const serpShow = { resource: ['serp'], operation: ['getResults'] };

export const serpFields: INodeProperties[] = [
	projectField(serpShow),
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. seo tools, keyword research',
		description: 'One to ten keywords, separated by commas. Each keyword is one paid lookup.',
		displayOptions: { show: serpShow },
	},
	simplifyField(serpShow, 'search result'),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: serpShow },
		options: [...marketOptions],
	},
];

export const domainOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['domain'] } },
		options: [
			{
				name: 'Get Overview',
				value: 'getOverview',
				description: "Get a domain's organic traffic, keywords and backlinks",
				action: 'Get a domain overview',
			},
			{
				name: 'Get Ranked Keywords',
				value: 'getRankedKeywords',
				description: 'Get the keywords a domain or page ranks for',
				action: 'Get ranked keywords for a domain',
			},
		],
		default: 'getOverview',
	},
];

const overviewShow = { resource: ['domain'], operation: ['getOverview'] };
const rankedShow = { resource: ['domain'], operation: ['getRankedKeywords'] };

export const domainFields: INodeProperties[] = [
	projectField({ resource: ['domain'], operation: ['getOverview', 'getRankedKeywords'] }),
	{
		displayName: 'Domain',
		name: 'domain',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. example.com',
		displayOptions: { show: overviewShow },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: overviewShow },
		options: [
			{
				displayName: 'Include Subdomains',
				name: 'includeSubdomains',
				type: 'boolean',
				default: false,
				description: "Whether to include the domain's subdomains",
			},
			...marketOptions,
		],
	},
	{
		displayName: 'Target',
		name: 'target',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. example.com or https://example.com/blog',
		description: 'A domain (without https:// or www) or a full page URL',
		displayOptions: { show: rankedShow },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: { show: rankedShow },
	},
	simplifyField(rankedShow, 'keyword'),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: rankedShow },
		options: [
			{
				displayName: 'Include Subdomains',
				name: 'includeSubdomains',
				type: 'boolean',
				default: true,
				description: 'Whether to include subdomains of a domain target',
			},
			{
				displayName: 'Max Rank',
				name: 'maxRank',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 10,
				description: 'Only keywords ranking at this position or better',
			},
			{
				displayName: 'Min Search Volume',
				name: 'minSearchVolume',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Only keywords with at least this monthly search volume',
			},
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 1000 },
				default: 0,
				description: 'Number of rows to skip, for paging',
			},
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{ name: 'CPC', value: 'cpc' },
					{ name: 'Rank', value: 'rank' },
					{ name: 'Search Volume', value: 'search_volume' },
					{ name: 'Traffic Estimate', value: 'traffic_estimate' },
				],
				default: 'search_volume',
			},
			...marketOptions,
		],
	},
];

export const backlinkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['backlink'] } },
		options: [
			{
				name: 'Get Overview',
				value: 'getOverview',
				description: 'Get total backlinks, referring domains and top referring domains',
				action: 'Get a backlinks overview',
			},
		],
		default: 'getOverview',
	},
];

const backlinkShow = { resource: ['backlink'], operation: ['getOverview'] };

export const backlinkFields: INodeProperties[] = [
	projectField(backlinkShow),
	{
		displayName: 'Target',
		name: 'target',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. example.com or https://example.com/blog',
		displayOptions: { show: backlinkShow },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: backlinkShow },
		options: [
			{
				displayName: 'Hide Spam',
				name: 'hideSpam',
				type: 'boolean',
				default: true,
				description: 'Whether to filter out spammy referring domains',
			},
			{
				displayName: 'Scope',
				name: 'scope',
				type: 'options',
				options: [
					{ name: 'Domain', value: 'domain', description: 'The whole domain' },
					{ name: 'Page', value: 'page', description: 'Just this URL' },
				],
				default: 'domain',
			},
		],
	},
];

export const aiSearchOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['aiSearch'] } },
		options: [
			{
				name: 'Get Visibility',
				value: 'getVisibility',
				description:
					'Get brand mentions in ChatGPT and Google AI Overviews, with share of voice against competitors',
				action: 'Get AI search visibility',
			},
		],
		default: 'getVisibility',
	},
];

const aiShow = { resource: ['aiSearch'], operation: ['getVisibility'] };

export const aiSearchFields: INodeProperties[] = [
	projectField(aiShow),
	{
		displayName: 'Brand or Domain',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. Conqueror or conquerorapp.com',
		displayOptions: { show: aiShow },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: aiShow },
		options: [
			{
				displayName: 'Competitors',
				name: 'competitors',
				type: 'string',
				default: '',
				placeholder: 'e.g. Semrush, Ahrefs',
				description:
					'Up to 5 competitor brands or domains to compare against, separated by commas. Each is an extra paid lookup.',
			},
		],
	},
];
