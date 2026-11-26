import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { brand } from '../../shared/brand';
import { accountDescription } from './resources/account';
import { domainDescription } from './resources/domain';
import { emailDescription } from './resources/email';
import { ibanDescription } from './resources/iban';
import { ipDescription } from './resources/ip';
import { leiDescription } from './resources/lei';
import { phoneDescription } from './resources/phone';
import { sanctionsDescription } from './resources/sanctions';
import { vatDescription } from './resources/vat';
import { vinDescription } from './resources/vin';
import { websiteDescription } from './resources/website';

export class Qelka implements INodeType {
	description: INodeTypeDescription = {
		displayName: brand.name,
		name: 'qelka',
		icon: { light: 'file:../../icons/qelka.svg', dark: 'file:../../icons/qelka.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Verify email addresses, validate phone numbers, analyze IP addresses and check IBAN, VAT, VIN, LEI, domains, websites and sanctions lists',
		defaults: {
			name: brand.name,
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'qelkaApi', required: true }],
		requestDefaults: {
			baseURL: brand.apiBaseUrl,
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Domain', value: 'domain' },
					{ name: 'Email', value: 'email' },
					{ name: 'IBAN', value: 'iban' },
					{ name: 'IP', value: 'ip' },
					{ name: 'LEI', value: 'lei' },
					{ name: 'Phone', value: 'phone' },
					{ name: 'Sanctions List', value: 'sanctions' },
					{ name: 'VAT', value: 'vat' },
					{ name: 'VIN', value: 'vin' },
					{ name: 'Website', value: 'website' },
				],
				default: 'email',
			},
			...accountDescription,
			...domainDescription,
			...emailDescription,
			...ibanDescription,
			...ipDescription,
			...leiDescription,
			...phoneDescription,
			...sanctionsDescription,
			...vatDescription,
			...vinDescription,
			...websiteDescription,
		],
	};
}
