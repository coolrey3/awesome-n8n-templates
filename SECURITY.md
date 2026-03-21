# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this repository, please report it by:

1. **DO NOT** open a public issue
2. Email the maintainers directly at the contact information in the repository
3. Include detailed information about the vulnerability
4. Allow reasonable time for the issue to be addressed before public disclosure

## Template Security

When using templates from this repository:

### ⚠️ Important Security Considerations

1. **Never commit credentials**: All templates should have placeholder credentials. Always replace with your own.

2. **Review before importing**: Always review template code before importing into your n8n instance.

3. **API Keys and Tokens**: 
   - Never hardcode API keys or tokens
   - Use n8n's built-in credential management
   - Rotate keys regularly

4. **Data Privacy**:
   - Be aware of what data templates access
   - Review data flows and external API calls
   - Ensure compliance with relevant data protection regulations (GDPR, CCPA, etc.)

5. **Third-party Services**:
   - Verify the legitimacy of external services used in templates
   - Check service terms of service and privacy policies
   - Be cautious with templates that require extensive permissions

## Template Contribution Security

When contributing templates:

- ✅ Remove all real credentials, API keys, tokens, and sensitive data
- ✅ Use placeholder values (e.g., `YOUR_API_KEY_HERE`)
- ✅ Document required credentials in template description
- ✅ Test templates with fresh credentials to ensure no hardcoded values remain
- ❌ Do not include internal URLs, IP addresses, or network information
- ❌ Do not include personal or company-specific data

## Disclaimer

Templates in this repository are provided "as-is" without warranty. The repository maintainers are not responsible for:

- Security vulnerabilities in individual templates
- Data breaches or losses from template usage
- Compliance with laws and regulations
- Functionality or reliability of templates

Users are responsible for:

- Reviewing templates before use
- Ensuring proper security practices
- Compliance with applicable laws and regulations
- Proper credential management

## Supported Versions

This repository contains community-contributed templates. Security updates are applied to:

- Repository infrastructure (CI/CD, validation scripts)
- Documentation and guidelines

Individual templates may not receive regular security updates. Users should:

- Review template code before use
- Test in safe environments first
- Keep n8n instance and dependencies updated
- Monitor for security advisories from services used in templates

## Best Practices

1. **Principle of Least Privilege**: Grant minimal permissions required
2. **Regular Audits**: Review active workflows and credentials periodically
3. **Environment Separation**: Use different credentials for dev/staging/production
4. **Monitoring**: Set up logging and alerting for suspicious activity
5. **Updates**: Keep n8n and all integrations updated
6. **Backup**: Regularly backup workflows and data

---

For n8n-specific security best practices, see the [official n8n security documentation](https://docs.n8n.io/hosting/security/).
