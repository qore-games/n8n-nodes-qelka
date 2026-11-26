# @qelka/n8n-nodes-qelka

This is an n8n community node for [Qelka](https://qelka.com), a validation API. It verifies email addresses, validates phone numbers, analyzes IP addresses, checks IBAN, EU VAT, VIN and LEI identifiers, looks up domains and websites, and screens names against public sanctions lists, with one API key and one credit balance.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

- [Installation](#installation)
- [Credentials](#credentials)
- [Operations](#operations)
- [Errors and retries](#errors-and-retries)
- [Use with AI agents](#use-with-ai-agents)
- [Compatibility](#compatibility)
- [Resources](#resources)

## Installation

On a self-hosted n8n instance, open **Settings > Community nodes**, select **Install**, enter `@qelka/n8n-nodes-qelka` and confirm. See the n8n [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) for the other ways to install, such as the command line or a Docker image.

## Credentials

1. Create an API key on the [API keys page](https://qelka.com/dashboard/keys) of the Qelka dashboard.
2. In n8n, create a **Qelka API** credential and paste the key in **API Key**.
3. Save. n8n tests the key by reading your account, which costs no credits.

Keys starting with `sk_live_` run real checks and spend credits. Keys starting with `sk_test_` return fixed, simulated results and never spend credits: use one while you build the workflow. See [Test mode](https://qelka.com/docs/test-mode).

A key restricted to some endpoints works for those endpoints only. The credential test reads the account endpoint, so a restricted key without it fails the test while its own endpoints still work: save the credential anyway. See [Authentication](https://qelka.com/docs/authentication).

## Operations

Each operation sends one request to the Qelka API and returns its JSON response as the item. Optional parameters sit under **Options**.

| Resource | Operation | Parameters | API endpoint |
|---|---|---|---|
| Account | Get | none | `GET /account` |
| Domain | Look Up | Domain (a URL or an email address also works). Options: Bypass Cache | `POST /domain` |
| Email | Verify | Email, Mode (Full with the SMTP mailbox check, or Fast without it). Options: Bypass Cache | `POST /email` |
| IBAN | Validate | IBAN. Options: Bypass Cache | `POST /iban` |
| IP | Analyze | IP Address. Options: Bypass Cache | `POST /ip` |
| LEI | Look Up | Search By (LEI or Legal Name), then LEI or Legal Name. Options: Bypass Cache | `POST /lei` |
| Phone | Validate | Phone Number, Level (Basic reads the numbering plan, Live also asks the network for the current carrier and porting). Options: Default Country, Bypass Cache | `POST /phone` |
| Phone | Get FTC Reports | Phone Number (North American numbers only). Options: Country | `POST /phone/reports` |
| Sanctions List | Screen | Name. Options: Country, Date of Birth, Entity Type, Minimum Score | `POST /sanctions` |
| VAT | Check | VAT Number. Options: Country, Requester VAT Number, Bypass Cache | `POST /vat` |
| VIN | Decode | VIN. Options: Bypass Cache | `POST /vin` |
| Website | Look Up | URL. Options: Bypass Cache | `POST /website` |

The fields of each response are listed in the [API reference](https://qelka.com/docs/api-reference). Credit costs per operation are on the [Credits](https://qelka.com/docs/credits) page. A few notes:

- **Phone > Get FTC Reports** counts the complaints consumers filed with the FTC Do Not Call registry naming the number as the caller. Reports are unverified consumer complaints and caller ID can be spoofed: a report says what consumers wrote, not who called.
- **Sanctions List > Screen** is a screening aid, not a legal determination: review every possible match against the official list.
- **Bypass Cache** skips the cached result of an earlier identical check and runs the check again.

## Errors and retries

When the API refuses a call, the node fails with a message that names the problem and a description with the API's own explanation, what to do next, the request ID and a link to the [error reference](https://qelka.com/docs/errors). For example, a revoked key gives "The Qelka API key is missing, malformed, unknown or revoked", and an empty balance gives "Not enough Qelka credits for this call". A failed call is never billed.

To keep a workflow running when a check fails, open the node's **Settings** and set **On Error** to **Continue** or **Continue (using error output)**. The failed item then carries:

```json
{
  "error": "Not enough Qelka credits for this call",
  "details": {
    "type": "insufficient_credits",
    "http_status": 402,
    "message": "The explanation sent by the API",
    "docs": "https://qelka.com/docs/errors#insufficient_credits",
    "request_id": "req_...",
    "retry_after_seconds": null
  }
}
```

Branch on `details.type`. `rate_limited`, `internal_error` and `upstream_unavailable` succeed on a later try: turn on **Retry On Fail** in the node settings. `invalid_api_key`, `forbidden` and `insufficient_credits` need a person to fix the key or add credits. `unprocessable_input` means the value cannot be checked, and retrying gives the same answer. See [Rate limits](https://qelka.com/docs/rate-limits) before you loop over many items.

## Use with AI agents

The node can be used as a tool by the n8n AI Agent node. Add it from the agent's **Tools** connector and let the model fill the fields, for example the email address to verify. Use a key restricted to the endpoints the agent needs.

## Compatibility

Built with `@n8n/node-cli` and tested on n8n 2.49.

## Resources

- [Qelka documentation](https://qelka.com/docs)
- [API reference](https://qelka.com/docs/api-reference)
- [Errors](https://qelka.com/docs/errors)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
