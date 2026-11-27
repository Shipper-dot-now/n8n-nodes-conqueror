import type { INodeProperties } from 'n8n-workflow';
import { projectField, simplifyField } from './shared';

export const siteAuditOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['siteAudit'] } },
		options: [
			{
				name: 'Get Issues',
				value: 'getIssues',
				description: 'Get the SEO issues an audit found',
				action: 'Get site audit issues',
			},
			{
				name: 'Get Status',
				value: 'getStatus',
				description: "Get an audit's progress and results summary",
				action: 'Get a site audit status',
			},
			{
				name: 'Start',
				value: 'start',
				description: 'Start crawling a site for SEO issues. It runs in the background.',
				action: 'Start a site audit',
			},
		],
		default: 'start',
	},
];

const show = (operation: string) => ({ resource: ['siteAudit'], operation: [operation] });
const auditIdShow = { resource: ['siteAudit'], operation: ['getStatus', 'getIssues'] };

export const siteAuditFields: INodeProperties[] = [
	projectField({ resource: ['siteAudit'], operation: ['start', 'getStatus', 'getIssues'] }),

	// Start
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. https://example.com',
		description: 'Page to start crawling from',
		displayOptions: { show: show('start') },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: show('start') },
		options: [
			{
				displayName: 'Max Pages',
				name: 'maxPages',
				type: 'number',
				typeOptions: { minValue: 10, maxValue: 10000 },
				default: 50,
				description: 'How many pages to crawl at most',
			},
			{
				displayName: 'Run Lighthouse',
				name: 'runLighthouse',
				type: 'boolean',
				default: true,
				description: 'Whether to run Lighthouse on up to 10 representative pages',
			},
		],
	},

	// Get Status, Get Issues
	{
		displayName: 'Audit ID',
		name: 'auditId',
		type: 'string',
		default: '',
		placeholder: 'e.g. {{ $json.auditId }}',
		description: "The audit's ID, from Start. Leave empty for the project's latest audit.",
		displayOptions: { show: auditIdShow },
	},

	// Get Issues
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: { show: show('getIssues') },
	},
	simplifyField(show('getIssues'), 'issue'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show('getIssues') },
		options: [
			{
				displayName: 'Issue Type',
				name: 'issueType',
				type: 'string',
				default: '',
				placeholder: 'e.g. missing_title',
				description: 'Only issues of this type',
			},
			{
				displayName: 'Severity',
				name: 'severity',
				type: 'options',
				options: [
					{ name: 'Critical', value: 'critical' },
					{ name: 'Info', value: 'info' },
					{ name: 'Warning', value: 'warning' },
				],
				default: 'critical',
			},
		],
	},
];
