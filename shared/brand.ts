const domain = 'qelka.com';
const siteUrl = `https://${domain}`;

export const brand = {
	name: 'Qelka',
	siteUrl,
	apiBaseUrl: `https://api.${domain}/v1`,
	docsUrl: `${siteUrl}/docs`,
	authenticationDocsUrl: `${siteUrl}/docs/authentication`,
	errorsDocsUrl: `${siteUrl}/docs/errors`,
	keysUrl: `${siteUrl}/dashboard/keys`,
	pricingUrl: `${siteUrl}/pricing`,
} as const;
