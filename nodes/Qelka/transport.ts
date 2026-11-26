import {
	NodeApiError,
	type IDataObject,
	type IExecuteSingleFunctions,
	type IHttpRequestMethods,
	type IHttpRequestOptions,
	type IN8nHttpFullResponse,
	type INode,
	type INodeExecutionData,
	type INodePropertyRouting,
	type JsonObject,
} from 'n8n-workflow';
import { brand } from '../../shared/brand';

type ApiErrorType =
	| 'invalid_request'
	| 'invalid_api_key'
	| 'insufficient_credits'
	| 'forbidden'
	| 'not_found'
	| 'unprocessable_input'
	| 'rate_limited'
	| 'internal_error'
	| 'upstream_unavailable';

type FailureCause =
	| 'rate-limited'
	| 'temporarily-unavailable'
	| 'credential-invalid'
	| 'configuration-invalid';

interface ApiErrorGuide {
	message: string;
	hint: string;
	cause?: FailureCause;
}

const retryHint =
	'Nothing was billed. Try again later: Retry On Fail in the node settings retries for you.';

const apiErrorGuides: Record<ApiErrorType, ApiErrorGuide> = {
	invalid_request: {
		message: `${brand.name} rejected the request: a field is missing or has a wrong value`,
		hint: 'Nothing was billed. Fix the field named above and run the node again.',
		cause: 'configuration-invalid',
	},
	invalid_api_key: {
		message: `The ${brand.name} API key is missing, malformed, unknown or revoked`,
		hint: `Open the ${brand.name} credential and paste a key that starts with sk_live_ or sk_test_. Create one at ${brand.keysUrl}.`,
		cause: 'credential-invalid',
	},
	insufficient_credits: {
		message: `Not enough ${brand.name} credits for this call`,
		hint: `Nothing was billed. Add credits at ${brand.pricingUrl} or wait for your plan's monthly credits. While you build, a sk_test_ key never spends credits.`,
	},
	forbidden: {
		message: `This ${brand.name} API key is not allowed to call this endpoint`,
		hint: `The key is restricted to other endpoints. Use a key whose restrictions include this one, from ${brand.keysUrl}.`,
		cause: 'configuration-invalid',
	},
	not_found: {
		message: `${brand.name} could not find what this call asked for`,
		hint: 'Nothing was billed.',
		cause: 'configuration-invalid',
	},
	unprocessable_input: {
		message: `${brand.name} cannot check this value`,
		hint: 'Nothing was billed. The same value gets the same answer, so retrying does not help.',
	},
	rate_limited: {
		message: `${brand.name} rate limit reached: too many requests`,
		hint: 'Nothing was billed. Turn on Retry On Fail in the node settings, or slow the workflow down with a Loop Over Items node and a Wait node.',
		cause: 'rate-limited',
	},
	internal_error: {
		message: `${brand.name} had an unexpected error`,
		hint: retryHint,
		cause: 'temporarily-unavailable',
	},
	upstream_unavailable: {
		message: `A source ${brand.name} relies on for this check did not answer`,
		hint: retryHint,
		cause: 'temporarily-unavailable',
	},
};

const typeByStatus: Record<number, ApiErrorType> = {
	400: 'invalid_request',
	401: 'invalid_api_key',
	402: 'insufficient_credits',
	403: 'forbidden',
	404: 'not_found',
	405: 'invalid_request',
	422: 'unprocessable_input',
	429: 'rate_limited',
	500: 'internal_error',
	502: 'upstream_unavailable',
};

interface ApiErrorBody {
	type?: string;
	message?: string;
	docs?: string;
}

function isApiErrorType(value: unknown): value is ApiErrorType {
	return typeof value === 'string' && value in apiErrorGuides;
}

function plainTextMessage(text: string): IDataObject {
	const trimmed = text.trim();
	return trimmed && !trimmed.startsWith('<') ? { message: trimmed.slice(0, 500) } : {};
}

function parseBody(body: unknown): IDataObject {
	if (Buffer.isBuffer(body)) return parseBody(body.toString('utf8'));
	if (typeof body === 'string') {
		try {
			const parsed: unknown = JSON.parse(body);
			return parsed && typeof parsed === 'object'
				? (parsed as IDataObject)
				: plainTextMessage(body);
		} catch {
			return plainTextMessage(body);
		}
	}
	return body && typeof body === 'object' ? (body as IDataObject) : {};
}

function readHeader(headers: IDataObject | undefined, name: string): string | undefined {
	const value = headers?.[name] ?? headers?.[name.toLowerCase()];
	if (Array.isArray(value)) return value.length ? String(value[0]) : undefined;
	return value === undefined || value === null ? undefined : String(value);
}

function errorTypeFor(statusCode: number, apiType: unknown): ApiErrorType | undefined {
	if (isApiErrorType(apiType)) return apiType;
	if (typeByStatus[statusCode]) return typeByStatus[statusCode];
	return statusCode >= 500 ? 'internal_error' : undefined;
}

interface ApiErrorDetails {
	type: ApiErrorType | undefined;
	httpStatus: number;
	apiMessage: string | undefined;
	docs: string;
	requestId: string | undefined;
	retryAfterSeconds: number | undefined;
	body: IDataObject;
}

function readApiError(response: IN8nHttpFullResponse): ApiErrorDetails {
	const body = parseBody(response.body);
	const apiError = (body.error && typeof body.error === 'object' ? body.error : {}) as ApiErrorBody;
	const type = errorTypeFor(response.statusCode, apiError.type);
	const retryAfter = Number(readHeader(response.headers, 'retry-after'));
	return {
		type,
		httpStatus: response.statusCode,
		apiMessage: apiError.message ?? (typeof body.message === 'string' ? body.message : undefined),
		docs: apiError.docs ?? (type ? `${brand.errorsDocsUrl}#${type}` : brand.errorsDocsUrl),
		requestId: readHeader(response.headers, 'x-request-id'),
		retryAfterSeconds: retryAfter > 0 ? retryAfter : undefined,
		body,
	};
}

function headlineFor(details: ApiErrorDetails): string {
	return details.type
		? apiErrorGuides[details.type].message
		: `${brand.name} answered with HTTP ${details.httpStatus}`;
}

export function buildApiError(
	node: INode,
	response: IN8nHttpFullResponse,
	itemIndex?: number,
): NodeApiError {
	const details = readApiError(response);
	const guide = details.type ? apiErrorGuides[details.type] : undefined;
	const description = [
		details.apiMessage,
		guide?.hint,
		details.type === 'rate_limited' && details.retryAfterSeconds
			? `Retry after ${details.retryAfterSeconds} seconds.`
			: undefined,
		details.requestId ? `Request ID: ${details.requestId}.` : undefined,
		`Details: ${details.docs}`,
	]
		.filter(Boolean)
		.join('\n');

	const failure = guide?.cause
		? guide.cause === 'rate-limited' && details.retryAfterSeconds
			? { cause: guide.cause, retryAfterMs: details.retryAfterSeconds * 1000 }
			: { cause: guide.cause }
		: undefined;

	return new NodeApiError(node, { ...details.body, statusCode: details.httpStatus } as JsonObject, {
		message: headlineFor(details),
		description,
		httpCode: String(details.httpStatus),
		itemIndex,
		...(failure ? { failure } : {}),
	});
}

export function continuedErrorItem(response: IN8nHttpFullResponse): INodeExecutionData {
	const details = readApiError(response);
	return {
		json: {
			error: headlineFor(details),
			details: {
				type: details.type ?? null,
				http_status: details.httpStatus,
				message: details.apiMessage ?? null,
				docs: details.docs,
				request_id: details.requestId ?? null,
				retry_after_seconds: details.retryAfterSeconds ?? null,
			},
		},
	};
}

export async function throwOnApiError(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode < 400) return items;
	if (this.continueOnFail()) return [continuedErrorItem(response)];
	throw buildApiError(this.getNode(), response, this.getItemIndex());
}

export async function cleanBody(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const body = requestOptions.body;
	if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.isBuffer(body)) {
		return requestOptions;
	}
	const fields = body as IDataObject;
	for (const [key, value] of Object.entries(fields)) {
		if (typeof value !== 'string') continue;
		const trimmed = value.trim();
		if (trimmed) fields[key] = trimmed;
		else delete fields[key];
	}
	return requestOptions;
}

export function apiRoute(method: IHttpRequestMethods, path: string): INodePropertyRouting {
	const routing: INodePropertyRouting = {
		request: { method, url: path, ignoreHttpStatusErrors: true },
		output: { postReceive: [throwOnApiError] },
	};
	if (method === 'POST') routing.send = { preSend: [cleanBody] };
	return routing;
}
