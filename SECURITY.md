# Tommy's Fleet Washing — security policy

## Reporting a vulnerability

Please do not report security vulnerabilities in public issues. Contact the repository owner through GitHub privately and include steps to reproduce, impact, and any relevant logs. Do not include customer data or secrets in a report.

## Security expectations

- Never commit credentials, private keys, or production data.
- Store credentials in GitHub environment secrets or the selected provider's secret manager.
- Require review and CI checks before merging or deploying.
- Treat production readiness as HOLD until hosting, identity, storage, monitoring, contacts, and deployment procedures are configured and verified.
