import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

type Context = IExecuteFunctions | ILoadOptionsFunctions;

export const CREDENTIAL_NAME = 'conquerorApi';

async function apiBaseUrl(context: Context): Promise<string> {
	const credentials = await context.getCredentials(CREDENTIAL_NAME);
	const baseUrl = String(credentials.baseUrl ?? '').replace(/\/+$/, '');
	return `${baseUrl}/api/v1`;
}

function errorMessage(body: unknown): string | undefined {
	if (typeof body !== 'object' || body === null) return undefined;
	const error = (body as IDataObject).error;
	if (typeof error !== 'object' || error === null) return undefined;
	const message = (error as IDataObject).message;
	return typeof message === 'string' ? message : undefined;
}

/**
 * Calls Conqueror's REST API (/api/v1) with the credential's API key.
 * Errors come back as { error: { code, message } }; the message is written
 * for the user, so it becomes the n8n error message.
 */
export async function conquerorApiRequest(
	this: Context,
	method: IHttpRequestMethods,
	path: string,
	options: { body?: IDataObject; qs?: IDataObject; itemIndex?: number } = {},
): Promise<IDataObject> {
	const request: IHttpRequestOptions = {
		method,
		url: `${await apiBaseUrl(this)}${path}`,
		json: true,
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	};
	if (options.body) request.body = options.body;
	if (options.qs) request.qs = options.qs;

	const response = (await this.helpers.httpRequestWithAuthentication.call(
		this,
		CREDENTIAL_NAME,
		request,
	)) as { statusCode: number; body: unknown };

	if (response.statusCode >= 400) {
		const message = errorMessage(response.body) ?? `Conqueror returned HTTP ${response.statusCode}`;
		throw new NodeApiError(this.getNode(), (response.body ?? {}) as JsonObject, {
			message,
			httpCode: String(response.statusCode),
			itemIndex: options.itemIndex,
		});
	}

	return (response.body ?? {}) as IDataObject;
}

/** Splits a comma- or newline-separated list into its trimmed, non-empty values. */
export function splitList(value: string): string[] {
	return value
		.split(/[,\n]/)
		.map((part) => part.trim())
		.filter((part) => part.length > 0);
}

/** Copies the set values of an options collection, dropping empty ones. */
export function compact(values: IDataObject): IDataObject {
	const result: IDataObject = {};
	for (const [key, value] of Object.entries(values)) {
		if (value === '' || value === undefined || value === null) continue;
		result[key] = value;
	}
	return result;
}
