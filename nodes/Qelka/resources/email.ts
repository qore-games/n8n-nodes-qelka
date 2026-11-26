import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForVerify = { resource: ['email'], operation: ['verify'] };

export const emailDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['email'] } },
		options: [
			{
				name: 'Verify',
				value: 'verify',
				action: 'Verify an email address',
				description:
					'Check the syntax, domain, mail servers and mailbox of an email address, with a deliverability status, a reason, a score and a typo suggestion',
				routing: apiRoute('POST', '/email'),
			},
		],
		default: 'verify',
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'name@email.com',
		description: 'The email address to verify',
		displayOptions: { show: showForVerify },
		routing: { send: { type: 'body', property: 'email' } },
	},
	{
		displayName: 'Mode',
		name: 'mode',
		type: 'options',
		options: [
			{
				name: 'Full',
				value: 'full',
				description: 'Includes the SMTP mailbox check, which waits for the mail server',
			},
			{
				name: 'Fast',
				value: 'fast',
				description: 'Skips the SMTP mailbox check and answers right away',
			},
		],
		default: 'full',
		description: 'Whether to ask the mail server if the mailbox exists',
		displayOptions: { show: showForVerify },
		routing: { send: { type: 'body', property: 'mode' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForVerify },
		options: [bypassCacheOption],
	},
];
