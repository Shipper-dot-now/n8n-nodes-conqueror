import type {
	IDataObject,
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodeListSearchResult,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { compact, conquerorApiRequest, CREDENTIAL_NAME, splitList } from './GenericFunctions';
import { keywordFields, keywordOperations } from './descriptions/KeywordDescription';
import { projectFields, projectOperations } from './descriptions/ProjectDescription';
import {
	aiSearchFields,
	aiSearchOperations,
	backlinkFields,
	backlinkOperations,
	domainFields,
	domainOperations,
	serpFields,
	serpOperations,
} from './descriptions/ResearchDescription';
import { siteAuditFields, siteAuditOperations } from './descriptions/SiteAuditDescription';

// Programmatic rather than declarative: the project is a resource locator
// whose value goes into the URL, list inputs (seeds, SERP keywords) are
// reshaped into the API's arrays, and per-seed / per-keyword results are
// flattened into one item per row with the seed or keyword kept on each.

type Request = {
	method: 'GET' | 'POST';
	path: string;
	body?: IDataObject;
	qs?: IDataObject;
};

const MAX_SEEDS = 5;
const MAX_SERP_KEYWORDS = 10;

function asObjects(value: unknown): IDataObject[] {
	return Array.isArray(value)
		? value.filter((entry): entry is IDataObject => typeof entry === 'object' && entry !== null)
		: [];
}

/** Rows of per-seed / per-keyword results, each tagged with its seed or keyword. */
function flattenResults(results: unknown, key: string, rowsKey: string): IDataObject[] {
	return asObjects(results).flatMap((result) =>
		result.ok === false
			? [{ [key]: result[key], error: result.error }]
			: asObjects(result[rowsKey]).map((row) => ({ [key]: result[key], ...row })),
	);
}

export class Conqueror implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Conqueror',
		name: 'conqueror',
		icon: { light: 'file:conqueror.svg', dark: 'file:conqueror.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Keyword research, SERP, domain and backlink data, site audits and AI search visibility from Conqueror',
		defaults: {
			name: 'Conqueror',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: CREDENTIAL_NAME,
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'AI Search', value: 'aiSearch' },
					{ name: 'Backlink', value: 'backlink' },
					{ name: 'Domain', value: 'domain' },
					{ name: 'Keyword', value: 'keyword' },
					{ name: 'Project', value: 'project' },
					{ name: 'SERP', value: 'serp' },
					{ name: 'Site Audit', value: 'siteAudit' },
				],
				default: 'keyword',
			},
			...aiSearchOperations,
			...aiSearchFields,
			...backlinkOperations,
			...backlinkFields,
			...domainOperations,
			...domainFields,
			...keywordOperations,
			...keywordFields,
			...projectOperations,
			...projectFields,
			...serpOperations,
			...serpFields,
			...siteAuditOperations,
			...siteAuditFields,
		],
	};

	methods = {
		listSearch: {
			async searchProjects(
				this: ILoadOptionsFunctions,
				filter?: string,
			): Promise<INodeListSearchResult> {
				const response = await conquerorApiRequest.call(this, 'GET', '/projects');
				const needle = filter?.trim().toLowerCase() ?? '';
				const results = asObjects(response.projects)
					.filter((project) =>
						`${project.name ?? ''} ${project.domain ?? ''}`.toLowerCase().includes(needle),
					)
					.map((project) => ({
						name: project.domain ? `${project.name} (${project.domain})` : String(project.name),
						value: String(project.id),
						url: typeof project.url === 'string' ? project.url : undefined,
					}));
				return { results };
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const rows = await runOperation.call(this, resource, operation, i);
				for (const row of rows) {
					returnData.push({ json: row, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				// API failures are already NodeApiErrors (with the HTTP code and the
				// API's message); keep them. Anything else becomes an operation error.
				throw error instanceof NodeApiError
					? error
					: new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}

function projectPath(this: IExecuteFunctions, i: number, suffix: string): string {
	const projectId = this.getNodeParameter('project', i, '', { extractValue: true }) as string;
	if (!projectId) {
		throw new NodeOperationError(this.getNode(), 'Choose a project in the Project field', {
			itemIndex: i,
		});
	}
	return `/projects/${encodeURIComponent(projectId)}${suffix}`;
}

function listParameter(
	this: IExecuteFunctions,
	name: string,
	displayName: string,
	i: number,
	max: number,
): string[] {
	const values = splitList(this.getNodeParameter(name, i) as string);
	if (values.length === 0) {
		throw new NodeOperationError(this.getNode(), `Enter at least one value in ${displayName}`, {
			itemIndex: i,
		});
	}
	if (values.length > max) {
		throw new NodeOperationError(
			this.getNode(),
			`${displayName} takes at most ${max} values, but got ${values.length}`,
			{ itemIndex: i, description: 'Split them across several items or runs.' },
		);
	}
	return values;
}

function options(this: IExecuteFunctions, name: string, i: number): IDataObject {
	return compact(this.getNodeParameter(name, i, {}) as IDataObject);
}

async function send(this: IExecuteFunctions, request: Request, i: number): Promise<IDataObject> {
	return conquerorApiRequest.call(this, request.method, request.path, {
		body: request.body,
		qs: request.qs,
		itemIndex: i,
	});
}

// Each operation: the request it sends and the items it returns.
async function runOperation(
	this: IExecuteFunctions,
	resource: string,
	operation: string,
	i: number,
): Promise<IDataObject[]> {
	const simplify = () => this.getNodeParameter('simplify', i, true) as boolean;

	if (resource === 'project' && operation === 'getAll') {
		const response = await send.call(this, { method: 'GET', path: '/projects' }, i);
		return asObjects(response.projects);
	}

	if (resource === 'project' && operation === 'create') {
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: '/projects',
				body: {
					name: this.getNodeParameter('name', i) as string,
					...options.call(this, 'additionalFields', i),
				},
			},
			i,
		);
		return [(response.project as IDataObject | undefined) ?? response];
	}

	if (resource === 'keyword' && operation === 'research') {
		const { locationCode, languageCode, ...rest } = options.call(this, 'options', i);
		const seeds = listParameter
			.call(this, 'seeds', 'Seed Keywords', i, MAX_SEEDS)
			.map((seed) => compact({ seed, locationCode, languageCode }));
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/keywords/research'),
				body: { seeds, ...rest },
			},
			i,
		);
		return simplify() ? flattenResults(response.results, 'seed', 'rows') : [response];
	}

	if (resource === 'keyword' && operation === 'getMetrics') {
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/keywords/metrics'),
				body: {
					keywords: listParameter.call(this, 'keywords', 'Keywords', i, 700),
					...options.call(this, 'options', i),
				},
			},
			i,
		);
		return simplify() ? asObjects(response.keywords) : [response];
	}

	if (resource === 'keyword' && operation === 'getAll') {
		const { search, tags } = options.call(this, 'filters', i);
		const response = await send.call(
			this,
			{
				method: 'GET',
				path: projectPath.call(this, i, '/keywords'),
				qs: compact({
					limit: this.getNodeParameter('limit', i) as number,
					search,
					tags: typeof tags === 'string' ? splitList(tags).join(',') : undefined,
				}),
			},
			i,
		);
		return asObjects(response.rows);
	}

	if (resource === 'keyword' && operation === 'save') {
		const { tags, ...rest } = options.call(this, 'options', i);
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/keywords'),
				body: {
					keywords: listParameter.call(this, 'keywordsToSave', 'Keywords', i, 100),
					...(typeof tags === 'string' ? { tags: splitList(tags) } : {}),
					...rest,
				},
			},
			i,
		);
		return [response];
	}

	if (resource === 'serp' && operation === 'getResults') {
		const market = options.call(this, 'options', i);
		const queries = listParameter
			.call(this, 'keywords', 'Keywords', i, MAX_SERP_KEYWORDS)
			.map((keyword) => ({ keyword, ...market }));
		const response = await send.call(
			this,
			{ method: 'POST', path: projectPath.call(this, i, '/serp'), body: { queries } },
			i,
		);
		return simplify() ? flattenResults(response.results, 'keyword', 'items') : [response];
	}

	if (resource === 'domain' && operation === 'getOverview') {
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/domain/overview'),
				body: {
					domain: this.getNodeParameter('domain', i) as string,
					...options.call(this, 'options', i),
				},
			},
			i,
		);
		return [response];
	}

	if (resource === 'domain' && operation === 'getRankedKeywords') {
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/domain/ranked-keywords'),
				body: {
					target: this.getNodeParameter('target', i) as string,
					limit: this.getNodeParameter('limit', i) as number,
					...options.call(this, 'options', i),
				},
			},
			i,
		);
		return simplify() ? asObjects(response.keywords) : [response];
	}

	if (resource === 'backlink' && operation === 'getOverview') {
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/backlinks/overview'),
				body: {
					target: this.getNodeParameter('target', i) as string,
					...options.call(this, 'options', i),
				},
			},
			i,
		);
		return [response];
	}

	if (resource === 'siteAudit' && operation === 'start') {
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/audits'),
				body: {
					url: this.getNodeParameter('url', i) as string,
					...options.call(this, 'options', i),
				},
			},
			i,
		);
		return [response];
	}

	if (resource === 'siteAudit' && (operation === 'getStatus' || operation === 'getIssues')) {
		const auditId = (this.getNodeParameter('auditId', i, '') as string).trim() || 'latest';
		const auditPath = `/audits/${encodeURIComponent(auditId)}`;

		if (operation === 'getStatus') {
			return [
				await send.call(this, { method: 'GET', path: projectPath.call(this, i, auditPath) }, i),
			];
		}

		const response = await send.call(
			this,
			{
				method: 'GET',
				path: projectPath.call(this, i, `${auditPath}/issues`),
				qs: compact({
					limit: this.getNodeParameter('limit', i) as number,
					...options.call(this, 'filters', i),
				}),
			},
			i,
		);
		return simplify() ? asObjects(response.issues) : [response];
	}

	if (resource === 'aiSearch' && operation === 'getVisibility') {
		const { competitors } = options.call(this, 'options', i);
		const response = await send.call(
			this,
			{
				method: 'POST',
				path: projectPath.call(this, i, '/ai-search/visibility'),
				body: {
					query: this.getNodeParameter('query', i) as string,
					...(typeof competitors === 'string' ? { competitors: splitList(competitors) } : {}),
				},
			},
			i,
		);
		return [response];
	}

	throw new NodeOperationError(
		this.getNode(),
		`The operation "${operation}" isn't supported for "${resource}"`,
		{ itemIndex: i },
	);
}
