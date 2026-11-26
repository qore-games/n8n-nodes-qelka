import type { INodeProperties } from 'n8n-workflow';
import { bypassCacheOption } from '../fields';
import { apiRoute } from '../transport';

const showForValidate = { resource: ['phone'], operation: ['validate'] };
const showForReports = { resource: ['phone'], operation: ['getReports'] };

export const phoneDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['phone'] } },
		options: [
			{
				name: 'Get FTC Reports',
				value: 'getReports',
				action: 'Get FTC reports for a phone number',
				description:
					'Count the complaints consumers filed with the FTC Do Not Call registry naming a North American number as the caller',
				routing: apiRoute('POST', '/phone/reports'),
			},
			{
				name: 'Validate',
				value: 'validate',
				action: 'Validate a phone number',
				description:
					'Check that a phone number exists in the numbering plan and get its E.164 and national formats, country, line type and carrier',
				routing: apiRoute('POST', '/phone'),
			},
		],
		default: 'validate',
	},
	{
		displayName: 'Phone Number',
		name: 'phone',
		type: 'string',
		required: true,
		default: '',
		placeholder: '+14155550123',
		description:
			'The phone number in any common format. Use the international format with a + prefix, or set a default country in the options.',
		displayOptions: { show: showForValidate },
		routing: { send: { type: 'body', property: 'phone' } },
	},
	{
		displayName: 'Level',
		name: 'level',
		type: 'options',
		options: [
			{
				name: 'Basic',
				value: 'basic',
				description:
					'Reads the numbering plan: validity, formats, line type and the carrier the number range was assigned to',
			},
			{
				name: 'Live',
				value: 'live',
				description:
					'Also asks the network for the current carrier and whether the number was ported. Costs more credits than Basic.',
			},
		],
		default: 'basic',
		description: 'How deep the check goes',
		displayOptions: { show: showForValidate },
		routing: { send: { type: 'body', property: 'level' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForValidate },
		options: [
			bypassCacheOption,
			{
				displayName: 'Default Country',
				name: 'country',
				type: 'string',
				default: '',
				placeholder: 'US',
				description:
					'Two-letter ISO 3166-1 country code used to read numbers written without a + prefix',
				routing: { send: { type: 'body', property: 'country' } },
			},
		],
	},
	{
		displayName:
			'Reports are unverified consumer complaints and caller ID can be spoofed: a report says what consumers wrote, not who called. Only numbers of the North American Numbering Plan (United States, Canada, Caribbean) are covered.',
		name: 'reportsNotice',
		type: 'notice',
		default: '',
		displayOptions: { show: showForReports },
	},
	{
		displayName: 'Phone Number',
		name: 'phone',
		type: 'string',
		required: true,
		default: '',
		placeholder: '+12025550143',
		description: 'A North American phone number, in international or national format',
		displayOptions: { show: showForReports },
		routing: { send: { type: 'body', property: 'phone' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		displayOptions: { show: showForReports },
		options: [
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: '',
				placeholder: 'US',
				description:
					'Two-letter ISO 3166-1 country code used to read a national number. The API uses US when it is empty.',
				routing: { send: { type: 'body', property: 'country' } },
			},
		],
	},
];
