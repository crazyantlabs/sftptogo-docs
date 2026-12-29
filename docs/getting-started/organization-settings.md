---
sidebar_label: 'Organization settings'
title: 'Organization settings'
sidebar_position: 40
---
Organization settings is where you manage your organization's details, team, security, network, branding, web portal, usage and billing. To open it, click **Settings** in the dashboard menu.

## Finding a setting {#finding-a-setting}

The settings menu lists the settings sections. Click a section to open it. Each section has its own page, and every setting in it is shown in full.

Where you find the settings menu depends on your [dashboard layout](./dashboard.md#layout):

- **Sidebar**: the settings menu takes the place of the dashboard's pages in the sidebar. On a small screen, tap the menu button at the top of the page to open it. To go back to the page you came from, click **Back**, with the left arrow, at the top of the menu.
- **Tabs**: the settings menu is on the left of the page. On a phone, it's a row you can scroll sideways, below the search box.

![Organization settings, with the sidebar listing its sections and the General section open](../../static/img/organization-settings-general.png)

To find a setting without knowing its section, type in the search box above the sections. With the sidebar on a small screen, the search box is at the top of the page instead of in the menu. Search matches setting names and common terms for them: for example, `2fa` finds **Multi-factor authentication**, and `ip` finds **Inbound rules**. The results show each setting with its section, and the settings menu shows how many results each section has. Click a result, or select it with the arrow keys and press `Enter`, to open its section at that setting.

![Search results for "ip" in organization settings, with a result count next to each matching section](../../static/img/organization-settings-search.png)

:::tip
Press `/` to jump to the search box, and `Esc` to clear it.
:::

The sections, in the order the settings menu lists them:

| Section | What it holds |
|---|---|
| [General](#general) | Your organization's name and ID |
| [Team](#access---team-management) | Team members and single sign-on (SSO) |
| [Security](#security) | Authentication methods (including SSO for credentials), short-lived passwords, multi-factor authentication, password policy and sharing policy |
| [Data protection](#data-protection) | Malware protection |
| [Audit logs](#audit-logs) | Viewing, exporting and streaming audit logs |
| [Network](#network) | Servers, domains and inbound rules |
| [Connections & keys](#connections-and-keys) | Connections, outbound IP addresses and encryption keys |
| [Branding](#branding) | Your web portal's icon, logo and colors, and your public business information |
| [Web portal](#web-portal) | The portal login link and advanced search _(Beta)_ |
| [Usage](#usage) | Your usage metrics |
| [Billing](#billing) | Your subscription and billing portal |

## General {#general}

The organization is the top level object that holds the storage, credentials, automations, webhook notifications, and billing information.

In **Organization settings**, open **General** to change your organization's name and to copy its ID. We can ask you for this unique identifier during support conversations.

## Team {#access---team-management}

The **Team** section shows the **Team members** list: the accounts that have access to the organization's dashboard. Owners can invite more team members, change their roles, and view and reset their multi-factor authentication status.

To list your team members from code, see [List team members' accounts](/api/list-organization-accounts) in the API reference.

To invite a team member:

1. In **Organization settings**, open **Team**.
2. Click **Invite team member**.
3. Enter the team member's **Name** and **Email address**, and click **Send invite**.

After clicking the invitation link, the new member creates a password. When they sign in, they can access the organization according to their role.

:::info
If access to SFTP To Go is managed by a partner (e.g. Heroku), use the partner's access management to add or remove team members.
:::

To remove a member from the organization, open the **...** menu on their row in **Team** and select **Remove from team**.

To change a member's role, open the **...** menu on their row in **Team** and select **Change role**.

:::note
An organization must have at least one owner.
:::

### Resetting a team member's multi-factor authentication

If a team member loses access to the method they use for multi-factor authentication, an owner can reset it so they can set it up again. In **Organization settings**, open **Team**, open the **...** menu on the member's row and select **Reset multi-factor authentication**.

Only organization owners can reset a team member's multi-factor authentication.

All of the member's multi-factor authentication methods stop working immediately, whichever ones they had set up, and they are asked to set one up again the next time they sign in. Passkeys are managed separately and are not affected, so a member who has one can still sign in with it.

The member and every other owner of the organization are notified by email whenever this happens.

:::warning
Only reset a team member's multi-factor authentication after you have confirmed, outside of SFTP To Go, that the request really came from them. Resetting it on someone else's request is a common way for attackers to take over an account.
:::

:::note
You can't reset your own multi-factor authentication from this page. To change your own, go to [account settings](./account-settings#multi-factor-authentication).
:::

### Single sign-on (SSO) {#sso}

Enable your team to sign in to the SFTP To Go dashboard using your identity provider.
To activate SSO (single sign-on), open **Team** in **Organization settings**, turn it on under **Single Sign-On (SSO)** and follow the on-screen steps to connect your provider.

SFTP To Go supports Google Workspace, Microsoft ADFS, Microsoft Entra, Okta, OpenID, and custom SAML identity providers.

Once connected, users will be redirected to your identity provider for authentication. Their access to the dashboard will follow the roles you assign inside SFTP To Go.

With just-in-time provisioning, new users are created automatically when they sign in through your identity provider for the first time. You do not need to invite them manually. Their account is created on demand and assigned the default role you set in your organization settings. This keeps onboarding simple and ensures that access stays aligned with your identity provider.

If just-in-time provisioning is not enabled, users must be invited manually before they can sign in with SSO. Only accounts that already exist in your organization will be allowed to authenticate through your identity provider.

:::info
Using SSO is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing). Organizations billed through a partner (Heroku, DigitalOcean or Addons.io) don't have SSO, and **Team** doesn't show it.
:::

## Security {#security}

The **Security** section holds the settings that control how credentials sign in and share files: authentication methods (including SSO for credentials), short-lived passwords, multi-factor authentication, the password policy and the sharing policy.

### Authentication Methods

SFTP To Go allows several authentication methods, which are ways to identify the client when they are logging into the server:

* Magic Code - identification based on username and a unique, six character one-time-use code sent to the email address associated with the username. This form of authentication is only supported by the web portal.

* Password authentication - identification based on username and password. This authentication method can be used with both SFTP and FTPS protocols.

* Public key authentication - identification based on username and a cryptographic system that uses pairs of keys. To use it, add a public SSH key to each one of the credentials. This form of authentication is only supported by the SFTP protocol.

* Single Sign-On (SSO) - identification through your organization's identity provider when signing in to the web portal. Over SFTP and FTPS, people who sign in with SSO can use short-lived passwords they generate in the web portal. Refer to [Single sign-on (SSO) for credentials](../security/sso-for-credentials.md).


### Single sign-on for credentials {#single-sign-on-for-credentials}

Let the people who use your credentials sign in to the web portal with your organization's identity provider, and connect SFTP and FTPS clients with short-lived passwords. This is separate from [team SSO](#sso), which controls sign-in to the SFTP To Go dashboard. To set it up, click **Set up** under **Single Sign-On (SSO)** in **Authentication methods** to connect your identity provider, then turn on **Single Sign-On (SSO)** and save. Refer to [Single sign-on (SSO) for credentials](../security/sso-for-credentials.md).

:::info
SSO for credentials is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

### Short-lived passwords

Allow or prevent short-lived passwords, set how many each set of credentials can have active at once, and when each one expires. This block follows **Authentication methods** in **Security**, on plans with SSO for credentials. Refer to [Allowing short-lived passwords](../security/sso-for-credentials.md#allowing-short-lived-passwords) and [Setting the limits](../security/sso-for-credentials.md#short-lived-password-limits).

### Multi-factor Authentication

Choose which factors users can use to verify their identity when connecting to the web portal.

* **Require MFA for all users**: Toggle this to enforce mandatory MFA enrollment. You must enable at least one factor below for this to take effect.

* **Authenticator App**: Allows the use of apps like Google Authenticator, 1Password, or Authy. This is the most secure method for generating verification codes.

* **Email**: Allows users to receive a one-time password (OTP) via email. 
  * **Requirement**: Users must have an [associated email address](../getting-started/creating-and-modifying-users#associating-credentials-with-email-addresses). 
  * **Warning**: If MFA is enforced, users without an associated email address may be prompted for an OTP they cannot receive.

:::note
A sign-in to the web portal with [single sign-on (SSO)](../security/sso-for-credentials.md#multi-factor-authentication) isn't asked for these factors: your identity provider handles multi-factor authentication for it.
:::

### Password policy

Set your organization's password policy for credentials. This will not change existing passwords, but changes to passwords (either ones generated automatically or manually) must adhere to the organization's current password policy.

### Sharing policy

Control how your users share files and folders with others. This will not change existing share links, but newly created share links will adhere to changes you make in the policy.

## Data protection {#data-protection}

The **Data protection** section holds malware protection, which scans files for malware as they are uploaded to your storage. Turn it on with the **Enable** switch, then choose how to treat files detected as malware.

:::info
Malware protection is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing). The **Data protection** section appears only when your plan includes it.
:::

## Audit logs {#audit-logs}

Use the audit logs to monitor access to your storage. In **Organization settings**, open **Audit logs**. The section lists your organization's audit log entries; use the filters above the table to narrow them down by username, principal ID, session ID, IP address, event type or timestamp, and click an entry to expand its details. Below the table, you can:

* Export audit logs as files into your storage, for long term storage or further processing. Refer to [Exporting audit logs](../security/audit-logs.md#export).
* Stream audit logs to a security information and event management (SIEM) system or your own endpoint. Refer to [Streaming audit logs](../security/audit-logs.md#stream).

Refer to [Audit logs](../security/audit-logs.md) for the events they record.

## Network {#network}

The **Network** section includes your organization's servers, your custom domains and your organization's inbound rules.

### Servers {#servers}

The **Servers** list shows the servers your organization's credentials can connect to. Every listed server accepts your existing SFTP and FTPS credentials. Test a server before you make it the default.

For each server, the list shows:

* **Server ID** and **Hostname**.
* **Protocols**: SFTP, and FTPS where the server accepts it.
* **Static IPs**: the addresses to allow in your outbound firewall rules. Refer to [Using static IPs](../security/using-static-ips.md).
* **Security policy**: the server's security policy version, linked to the algorithms it accepts in [Security policies](../security/security-policies.md). A **Post-quantum SFTP** tag marks the servers that offer post-quantum key exchange for SFTP.
* A **Default** badge on your organization's default server.

Click a server's row to expand its details: its static IP addresses, its SSH host keys with their fingerprints, its protocols and a summary of its security policy. Refer to [How to get my host key and fingerprint](../questions-and-answers/host-public-key-and-fingerprints.md) to check a fingerprint.

![The Servers list in the Network section of organization settings, with two servers, their server IDs, hostnames, protocols, static IPs, and security policy versions 2018-11 and 2025-03, and the 2025-03 server's row expanded to show its details, SSH host keys, and security policy summary](../../static/img/organization-settings-network-servers.png)

If your organization's region has one server, the list shows one row.

#### Changing the default server

Only an owner of the organization can change the default server.

1. In **Organization settings**, open **Network**.
2. In the **Servers** list, click **Make default** on the server's row.
3. Read the confirmation, and click **Make default**.

After the change:

* Your credentials show the new server's hostname, and so do credentials you add.
* Every server keeps accepting your credentials, so a client that still connects to the earlier hostname keeps working.
* If your organization uses the Heroku add-on, your app's `SFTPTOGO_URL` config var changes to the new hostname, which restarts the app.
* Custom domains aren't changed.

To change it back, make the earlier server the default again, at any time.

Each SFTP / FTPS custom domain points to a server of its own. To change it, open the domain's details in [Domains](#domains), select a server under **Server** and click **Change server**. Then update the domain's CNAME record at your DNS provider if the dashboard asks you to.

### Domains {#domains}

Custom domains allow you to customize and brand your SFTP To Go endpoints for both SFTP / FTPS and web portal access.

You can also add and manage custom domains from code: see [Custom domains](/api/custom-domains) in the API reference.

To add a new custom domain:

1. In **Organization settings**, open **Network** and click **Add domain**.
2. Enter the fully qualified domain you'd like to use as an endpoint. Note that root domains cannot be used (i.e., use files.example.io instead of example.io). Also, the domain you enter should be in a domain that you manage (i.e. not sftptogo.com).
3. Select the type of endpoint that the domain will be used for:
    * SFTP/FTPS - For use with FTP clients. Requires adding a CNAME pointing to the endpoint.
    * Web portal - Accessible with any web browser. Requires adding a CNAME pointing to the endpoint. TLS certificates are managed by SFTP To Go.
4. Click **Add domain** to return to the list.
5. Wait for instructions on what records to add in your DNS provider. Either apply them yourself or send them to your network manager.
6. It may take some time for DNS records to apply. You can wait for the state of your domain to show as "Verified" or click the ... menu button to manually refresh the state.
7. Once the domain has been verified, you can click the ... menu button to set it as the default domain, which will replace the default domain with the newly set up domain in the SFTP To Go admin dashboard.

Organization owners get an email when a domain is verified for the first time, and when its verification fails or times out. While any domain is failed or timed out, owners also get periodic reminders listing those domains until the domains are updated or removed.

Owners can turn these emails off with **Developer notifications** in their [account settings](./account-settings#notifications).

:::info
SFTP domains can be added with any plan. Additionally, you can point subdomains to your SFTP endpoint without adding them to the domains list. Adding custom domains for use with the web portal is only available with certain plans. Read more about our various plans [here](https://sftptogo.com/pricing).
:::

:::warning
If your domain has a [CAA (Certificate Authority Authorization) record](https://docs.aws.amazon.com/acm/latest/userguide/troubleshooting-caa.html) configured on the root domain or on the subdomain you are adding as a web portal domain, you must ensure that the CAA record authorizes certificate issuance by including at least one of the following values:

* `amazon.com`
* `amazontrust.com`
* `awstrust.com`
* `amazonaws.com`

Without this, TLS certificate provisioning for your custom portal domain will fail. This requirement applies only to **Web portal** custom domains, as SFTP To Go manages TLS certificates on your behalf.
:::

Here are some links to documentation on editing DNS records with popular domain providers. If your DNS provider isn't listed, log in to your provider's website and search their documentation for adding DNS records.

| DNS Provider | Documentation |
|---|---|
| AWS Route53 | [Supported DNS record types](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/ResourceRecordTypes.html#CNAMEFormat) |
| Cloudflare | [Managing DNS records in Cloudflare](https://support.cloudflare.com/hc/en-us/articles/360019093151) |
| Digital Ocean | [How to Create, Edit, and Delete DNS Records](https://docs.digitalocean.com/products/networking/dns/how-to/manage-records/#cname-records) |
| Dreamhost | [Adding custom DNS records](https://help.dreamhost.com/hc/en-us/articles/360035516812-Adding-custom-DNS-records) |
| DNSimple | [Managing CNAME Records](https://support.dnsimple.com/articles/manage-cname-record/) |
| GoDaddy | [Add a CNAME record](https://www.godaddy.com/help/add-a-cname-record-19236) |
| Google Domains | [DNS basics](https://support.google.com/a/answer/48090) |
| Kinsta DNS | [How to Add DNS Records](https://kinsta.com/knowledgebase/dns/#cname-record) |
| HostGator | [Manage DNS Records with HostGator/eNom](https://www.hostgator.com/help/article/manage-dns-records-with-hostgatorenom) |
| Namecheap | [How to create CNAME record for your domain](https://www.namecheap.com/support/knowledgebase/article.aspx/9646/2237/how-to-create-a-cname-record-for-your-domain/) |
| Names.co.uk | [Changing your domain’s DNS settings](https://www.names.co.uk/support/articles/changing-your-domains-dns-settings/) |
| Wordpress | [Adding Custom DNS Records](https://wordpress.com/support/domains/custom-dns/#adding-custom-dns-records) |
| Wix | [Adding or Updating CNAME Records](https://support.wix.com/en/article/adding-or-updating-cname-records-in-your-wix-account) |


### Inbound rules {#inbound-network-rules}

Inbound network rules define IP address ranges from which a user can connect to your storage using the SFTP or FTPS protocols.

The organization level rules define the IP ranges from which any set of credentials can be used to login to your cloud storage.

By default, there is a single rule that allows access from any IP address to all endpoints/protocols (SFTP, FTPS or Web Portal).

To restrict access to your storage, you may edit, disable, or delete this rule, and either add rules at the organization level or at the 
[credentials level](../getting-started/creating-and-modifying-users.md)
To add a new inbound rule:

1. In **Organization settings**, open **Network** and click **Add inbound rule**.
2. Select the protocols you'd like to give access to (All, SFTP, FTPS or Web Portal).
3. Fill out the source IP address or CIDR for IP address range.
4. Add an optional description.
5. Click **Add inbound rule**.

You can also edit, disable, enable, and delete inbound network rules by clicking the menu button (...) on a specific network rule followed by the relevant menu item.

:::info
Editing inbound network rules is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

## Connections & keys {#connections-and-keys}

The **Connections & keys** section holds what your [automations](../automation/automations) reach for by name.

### Connections

Saved servers and storage that automations copy files to, such as a partner's SFTP server or your own cloud storage. Credentials are entered once and never shown again. Refer to [Connections](../automation/connections).

### Outbound IP addresses

Connections always reach your servers from a fixed set of IP addresses. Click **View IP addresses** to list every one of our addresses: allowing all of them in your firewall always works, but connections only use the addresses of your storage's region, listed in [Allowing our IP addresses](../automation/automations#allowing-our-ip-addresses).

Connections and outbound IP addresses appear in **Connections & keys** only for organizations that have connections.

### Encryption keys

PGP keys that automations encrypt and decrypt files with. Refer to [Encryption keys](../security/encryption-keys).

## Branding {#branding}

The **Branding** section is where you customize how your web portal, and the emails it sends to your users, look. A preview is beside the settings, and follows your changes before you save them. On a small screen, the preview is at the top of the page, with the settings under it.

![The Branding section of organization settings, with a preview of the web portal beside the Styles tab, which shows the icon, logo and brand color settings](../../static/img/organization-settings-branding.png)

To choose what the preview shows:

- **Web portal** shows your web portal's sign-in page. The sun or moon button switches it between light and dark mode. The button changes the preview only.
- **Emails** shows the emails that include your branding, such as **Sign-in code** and **Password reset**. Select an email from the list.

The settings are in two tabs, **Styles** and [**Business information**](#public-business-information). To apply your changes, click **Save and set live**, which saves both tabs. Sessions that are already open aren't affected.

While you have unsaved changes, **Undo all** appears next to **Save and set live**. Click it to put every unsaved change in both tabs back to the last save.

### Set your branding

Customize your web portal's appearance under **Set your branding**, in the **Styles** tab, by selecting your icon, logo, and colors for both light and dark modes.

For both the icon and the logo you can either upload an image or point to one you already host at an `https://` address. Uploading is usually simpler, since you don't need somewhere to publish the file first. To swap an image later, select it and choose a new file or address; to go back to the default, remove it.

Uploads accept PNG, JPEG, GIF, WebP and SVG images of up to 1 MB.

:::info
The icon serves as your site's favicon and the primary logo, unless you choose to use a logo instead. We recommend a square icon of at least 192x192 pixels, and a logo at least 192 pixels wide and 32 pixels high.
:::

The **Styles** tab also includes:

- **Icon and logo size**: click the size under the image, such as **32 × 32 px**, to change it. The logo's size is a maximum width and height.
- **Use logo instead of icon**: shows your logo in place of the icon and business name.
- **Brand colors**: the **Background** and **Primary** colors, in a **Light mode** and a **Dark mode** column. To start from a ready-made pair of colors, open the column's **Presets** menu.
- **Display a subtle link to the SFTP To Go website**: shows or hides the "Powered by SFTP To Go" link.
- **Add your domain**: shows the domain your web portal uses. To change it, refer to [Domains](#domains).

**Reset to defaults** sets the icon, the logo, their sizes, **Use logo instead of icon** and the brand colors of both modes back to their defaults. It doesn't change the link to the SFTP To Go website, your domain or your business information. The defaults take effect only after you click **Save and set live**.

:::info
Hiding the link to the SFTP To Go website and using a custom domain for your web portal are only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

### Public business information {#public-business-information}

In the **Business information** tab, input the information you want to be accessible to web portal users. The business partner information influences the site title. You can opt to leave these fields empty to use the default text and links.

- **Business name**: up to 80 characters.
- **Headline**: a few words about your business, shown as a tag line in your web portal. Up to 150 characters.
- **Business website**, **Terms of service**, **Privacy policy** and **Support website**: links to your pages, each starting with `https://`.
- **Support email**: the address your customers can use to contact your support.

## Web portal {#web-portal}

The web portal enables users to sign in and manage files in their designated home directories directly through their web browser. To activate it, open **Web portal** in **Organization settings** and turn on the **Active** switch under **Portal login link**. Once the web portal is enabled, your organization's login link is displayed there, ready to copy and share.

:::info
When the web portal is activated in your organization, any credentials can log in and manage files, provided the user or organization's inbound network rules permit access.
:::

### Advanced search

:::info
Advanced search is currently in **Beta**. Please report any issues to support.
:::

Advanced search lets your web portal users search, filter and sort the files and folders they can access. Refer to [Searching, sorting and filtering](../how-to-connect/connect-web-portal#searching-sorting-and-filtering) for how it works in the web portal.

Advanced search is off by default. To turn it on:

1. In **Organization settings**, open **Web portal**.
2. Under **Advanced search**, turn on **Enable advanced search**.
3. Click **Save and set live**.

The setting applies to web portal sessions and shared folder links alike.

After you turn it on, the section shows **Preparing the search index…**, then **Building the search index…** while SFTP To Go indexes your files. This takes from a few minutes to a few hours, depending on how many files you have. When the index is ready, advanced search is available to users who sign in to the web portal or open a shared folder link from then on. Users already signed in get it the next time they sign in.

To remove search, sorting and filtering from the web portal, turn off **Enable advanced search** and click **Save and set live**. The web portal goes back to plain folder listings, including for users already signed in, the next time they open a folder.

:::note
If your organization uses its own S3 bucket and you remove SFTP To Go's access to it, turn off advanced search as well. Until you do, search can still show the names and sizes of files in the bucket, including new ones, although their contents can't be opened.
:::

:::info
This feature is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

## Usage {#usage}

<p><span>The <b>Usage</b> section shows metrics such as storage, bandwidth and number of files to track your usage. Metrics refresh periodically, not in real time. The figures are current as of the last update. To view historical data, click the   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false" vector-effect="non-scaling-stroke"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941"></path></svg> button.</span></p>

## Billing {#billing}

The **Billing** section shows your current plan under **Subscription**. To change your organization's billing plan, open **Billing** in **Organization settings** and click **Open your billing portal**.

In the billing portal, you can change your billing details (including credit card details), change or cancel your plan, and download your historical invoices.

If you are billed for SFTP To Go by a partner (e.g. Heroku), **Billing** says which partner provisioned your organization instead. Change your billing settings through that partner's website.

:::info
If you'd like to change your plan during a trial, we ask that you please reach out to us via the live-chat button on the bottom-right corner of the screen and request that we modify it. Otherwise, your credit card may be automatically charged.
:::
