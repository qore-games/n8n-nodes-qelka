import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';
import { brand } from '../shared/brand';

export class QelkaApi implements ICredentialType {
	name = 'qelkaApi';

	displayName = `${brand.name} API`;

	icon = { light: 'file:../icons/qelka.svg', dark: 'file:../icons/qelka.dark.svg' } as const;

	documentationUrl = brand.authenticationDocsUrl;

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			placeholder: 'sk_live_...',
			description: `Create a key at ${brand.keysUrl}. A key starting with sk_test_ returns simulated results and never spends credits.`,
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: brand.apiBaseUrl,
			url: '/account',
			method: 'GET',
		},
		rules: [
			{
				type: 'responseCode',
				properties: {
					value: 401,
					message: `The API key is missing, malformed, unknown or revoked. Paste a key that starts with sk_live_ or sk_test_ from ${brand.keysUrl}.`,
				},
			},
			{
				type: 'responseCode',
				properties: {
					value: 403,
					message:
						'The key is valid but restricted, and the test calls the account endpoint, which is not in its list. Save the credential anyway: the endpoints in its list still work.',
				},
			},
		],
	};
}
