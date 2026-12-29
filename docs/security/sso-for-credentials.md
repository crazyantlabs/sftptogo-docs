---
sidebar_label: 'Single sign-on for credentials'
title: 'Single sign-on (SSO) for credentials'
sidebar_position: 13
description: 'Let the people who use your credentials sign in to the web portal with your identity provider, and connect SFTP and FTPS clients with short-lived passwords.'
---

Single sign-on (SSO) for credentials lets the people who use your SFTP To Go credentials sign in to the [web portal](../how-to-connect/connect-web-portal.md) with your organization's identity provider. From the web portal, they generate short-lived passwords to connect SFTP and FTPS clients.

SSO for credentials is for the people who transfer files: the web portal and SFTP and FTPS clients. It is separate from [team SSO](../getting-started/organization-settings.md#sso), which controls how your team members sign in to the SFTP To Go dashboard. You can use either one, or both.

:::info
SSO for credentials is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

## Before you start

- Only an organization owner can set up SSO for credentials, link credentials and turn SSO off.
- SSO for credentials is available to organizations that subscribe to SFTP To Go directly. It isn't available to organizations subscribed through a marketplace add-on, such as the Heroku add-on.
- On a plan without SSO for credentials, the **Single Sign-On (SSO)** authentication method is shown turned off and locked, with an upgrade prompt.
- The identity provider connection for credentials is separate from the one [team SSO](../getting-started/organization-settings.md#sso) uses. You set it up on its own, even if you already use team SSO. SFTP To Go names this connection "SSO for credentials", and the team one "SSO".

:::note
Each set of credentials links to one identity at your identity provider, and an identity links to one set of credentials. If a person uses several sets of credentials, they need a different identity at your identity provider for each set.
:::

## How it works

1. You connect your identity provider to SFTP To Go and turn on the **Single Sign-On (SSO)** authentication method.
2. For each set of credentials a person uses, you generate a one-time link and send it to them.
3. The person opens the link and signs in with your identity provider. Their identity is now linked to those credentials.
4. From then on, they sign in to the web portal with **Single sign-on**. To connect an SFTP or FTPS client, they generate a short-lived password in the web portal.

Your organization's default credentials can't be linked. They are the only credentials with [Amazon S3 access keys](../how-to-connect/connect-using-amazon-s3.md), so SSO doesn't change S3 access.

## Setting up SSO for credentials {#setting-up}

1. Click **Settings** in the dashboard menu, then select **Security** in the settings menu. **Authentication methods** is the first block. You can also type `sso` in the settings search box.
2. Under **Single Sign-On (SSO)**, the status panel shows "SSO for credentials is **not configured**". Click **Set up**. The identity provider setup wizard opens in a new browser tab. Follow its steps to connect your identity provider.
3. When the wizard is done, return to the settings tab. The status panel updates by itself and shows "SSO for credentials is **connected**". If it doesn't, click **Check again**.
4. Turn on **Single Sign-On (SSO)** and click **Save authentication methods**.

   ![Organization settings with Security selected in the sidebar: Authentication methods with Single Sign-On (SSO) turned on and the status panel showing SSO for credentials is connected, with Disable and Manage buttons](../../static/img/sso-credentials-settings-enabled.png)

The status panel shows the current state of your setup, and under it, what comes next:

| Status | Meaning | Buttons |
| --- | --- | --- |
| SSO for credentials is **not configured** | No identity provider is connected yet. | **Set up** |
| SSO for credentials setup **in progress** | The wizard was started but not finished. | **Continue setup**, **Disable** |
| SSO for credentials is **connected** | Your identity provider is connected. | **Manage**, **Disable** |

Until the connection is finished, the **Single Sign-On (SSO)** switch can't be turned on, and says "Finish setting up your identity provider below before turning on SSO sign-in."

To change the connection later, click **Manage** to open the wizard again.

:::warning
People sign in with SSO from your web portal's sign-in page. If the [portal login link](../getting-started/organization-settings.md#web-portal) is off, the status panel says "Your web portal's login page is off, so linked credentials have nowhere to sign in with SSO." Turn it on in **Web portal** settings.
:::

## Linking credentials {#linking-credentials}

To let a person sign in with SSO, generate a one-time link for their credentials and send it to them.

1. Click **Credentials** in the dashboard menu, then click the credentials' username.
2. On the credentials details page, open the **...** menu in the header and select **Set up SSO**, or click **Set up SSO** on the **Sign-in** card. The card shows **Set up SSO** after **Single Sign-On (SSO)** is saved as an authentication method; in the menu, it is greyed out until then. While the credentials have a link that hasn't been used yet, both show **Regenerate SSO link** instead.

   ![The ... menu of a credentials details page, with Set up SSO among Edit ..., Set password, Import SSH key, Remove SSO (greyed out), Open web portal →, View audit logs, Deactivate and Delete](../../static/img/sso-credentials-menu-set-up.png)

3. Optional: In **Expected email (optional)**, enter the person's email address at your identity provider. Only an identity with that email address can then use the link. This field belongs to the link only: it isn't filled in from the email address associated with the credentials, and it isn't saved to them.

   ![The Set up SSO for these credentials dialog with an expected email and the Generate link button](../../static/img/sso-credentials-set-up-dialog.png)

4. Click **Generate link**.
5. In **Share this one-time SSO link**, use the copy button next to the link, and send the link to the person. Then click **Done**.

   ![The Share this one-time SSO link dialog showing an example link in a field with a copy button](../../static/img/sso-credentials-link-dialog.png)

The link:

- works once, and expires 24 hours after you generate it;
- opens on SFTP To Go's default web portal address, even if your web portal uses a [custom domain](../how-to-customize-my-service/custom-web-portal.md);
- links the credentials to the identity the person signs in with, so send it only to the person who uses these credentials.

The person opens the link and signs in with your identity provider. That links the credentials, and nothing more: the link doesn't sign them in. They land on your web portal's sign-in page, where they sign in with **Single sign-on**. If your web portal's login page is off, they're told their credentials are linked and to ask you for the sign-in link. If the credentials are deactivated or expired, the link can't be used: the person sees "These credentials are not active." and the link stays unused. [Signing in with SSO](../how-to-connect/connect-web-portal.md#signing-in-with-sso) describes what they see.

Until the person uses the link, the **Sign-in** card of the credentials details page shows **Link not used yet** next to **Single Sign-On (SSO)**, and **Single Sign-On (SSO), link not used yet** under **Authentication methods**. After that, it shows **Set up**. In the credentials list, the **SSO** column and filter show the same: **Set up**, **Link not used yet**, or **–** (**Not set up** in the filter). Refer to [The credentials list](../getting-started/dashboard.md#credentials-list).

To send a new link, select **Regenerate SSO link**, then click **Regenerate link**. The new link replaces the earlier one, which stops working. A new link doesn't keep the earlier link's expected email, and nothing has to match it: enter an expected email for the new link if you want one, or leave the field empty.

To link the credentials to someone else after the link was used, remove SSO from them first, then set up SSO again.

### Removing SSO from credentials {#removing-sso}

1. Click **Credentials** in the dashboard menu, then click the credentials' username.
2. On the credentials details page, open the **...** menu in the header and select **Remove SSO**, or click **Remove SSO** on the **Sign-in** card.
3. Click **Yes, remove SSO**.

   ![The Remove SSO from these credentials dialog, noting that the credentials keep their password, and that their short-lived passwords stop working at once while open connections are not affected](../../static/img/sso-credentials-remove-dialog.png)

After you remove SSO:

- the person's identity no longer signs in to these credentials;
- the credentials keep their own password. If your organization allows **Password** sign-in, it still works;
- the credentials' short-lived passwords can no longer be used to connect from that moment ([open connections](#open-connections) aren't closed);
- a web portal tab the person has open ends at its next action, on a page that says the session has expired.

If the link wasn't used yet, removing SSO makes it stop working, and the password is unchanged.

## Short-lived passwords {#short-lived-passwords}

SFTP and FTPS clients can't sign in with SSO. Instead, a person signed in to the web portal with SSO opens **Connect with SFTP or FTPS** from their avatar's menu. The **Connect** dialog has a tab for each protocol, with the host, the port, the username and the address, each with a copy button. It generates a short-lived password for their client, shows steps for FileZilla, WinSCP, Cyberduck and the command line, and copies the details as text with **Copy instructions**, without the password. Its steps set up the person's app once, to ask for the password on each connection, so when a password expires they generate a new one and paste it when the app asks for it. [Connecting an SFTP or FTPS client](../how-to-connect/connect-web-portal.md#connect-with-sftp-or-ftps) walks through it.

Only a person who signed in to the web portal with SSO sees **Connect with SFTP or FTPS**, and only while your organization allows short-lived passwords. A person who signed in with a password or a magic code doesn't see it.

The dialog lists only the protocols your [inbound network rules](using-inbound-network-rules.md) allow: if no enabled rule allows FTPS, it has no **FTPS** tab. If they allow neither SFTP nor FTPS, **Connect with SFTP or FTPS** doesn't appear.

Linked credentials connect over SFTP and FTPS in these ways:

- with a short-lived password, over SFTP and FTPS, while your organization [allows short-lived passwords](#allowing-short-lived-passwords);
- with an SSH key, over SFTP, if an admin added one to the credentials in the dashboard. People can't add SSH keys in the web portal. SSO doesn't manage these keys: a key works while **SSH public key** sign-in is turned on, and under [SSO only](#sso-only) it keeps working until you remove SSO from the credentials or delete the key;
- with the credentials' own password, while **Password** sign-in is turned on.

A short-lived password:

- works over SFTP and FTPS only, never to sign in to the web portal;
- is shown once, when it is generated;
- can no longer be used to connect when it expires, when the person revokes it, or when a new one replaces it at your [limit](#short-lived-password-limits). It also stops when you [remove SSO from the credentials](#removing-sso), [turn SSO off](#turning-sso-off) or [turn short-lived passwords off](#allowing-short-lived-passwords), or when your [plan no longer includes SSO for credentials](#plan-change);
- works even when the **Password** authentication method is turned off.

### Allowing short-lived passwords {#allowing-short-lived-passwords}

Short-lived passwords are allowed by default. To prevent them:

1. Click **Settings** in the dashboard menu, then select **Security** in the settings menu. **Short-lived passwords** comes right after **Authentication methods**.
2. Turn off **Allow short-lived passwords** and click **Save short-lived password settings**.
3. In **Turn off short-lived passwords**, click **Yes, turn off**.

Turning short-lived passwords off:

- stops every short-lived password at once: new SFTP and FTPS connections with one are refused, and [connections already open](#open-connections) aren't affected;
- stops credentials from generating new ones until you allow them again. Allowing them again brings none of the old ones back.

If **Password** sign-in is off in your authentication methods, linked credentials then lose FTPS, and can connect over SFTP only with an SSH key. The confirmation says so.

### Setting the limits {#short-lived-password-limits}

1. Click **Settings** in the dashboard menu, then select **Security** in the settings menu. **Short-lived passwords** comes right after **Authentication methods**.
2. In **Active passwords per set of credentials**, enter how many short-lived passwords each set of credentials can have active at once, from 1 to 5. The default is 5.
3. In **Expires after**, enter how long after it is generated each new password expires, and choose a unit (seconds, minutes, hours or days). It can be from 1 minute to 7 days. The default is 1 hour.
4. Click **Save short-lived password settings**.

   ![The Short-lived passwords settings with Allow short-lived passwords turned on, Active passwords per set of credentials set to 5 and Expires after set to 1 hour](../../static/img/sso-credentials-short-lived-limits.png)

When a set of credentials already has as many active passwords as the limit allows, a new password replaces the oldest one, which stops working. The web portal shows the limit, and warns before generating which password a new one will revoke.

Lowering a limit doesn't change passwords already issued: they keep working until they expire or are revoked. The next time a set of credentials generates a password, its oldest active ones are revoked to fit the new limit.

## How SSO works with the other sign-in methods {#sign-in-methods}

### Linking adds a way to sign in

Linking adds SSO as a way to sign in and removes nothing. Linked credentials keep their own password and SSH keys, and can use every method your organization allows in [Authentication methods](../getting-started/organization-settings.md#authentication-methods). For example, while **Password** is turned on, a linked person can sign in to the web portal with SSO or with the password.

### SSO only {#sso-only}

To make SSO the only way to sign in, turn off every other authentication method and save, leaving only **Single Sign-On (SSO)**. Then:

- **Linked credentials** sign in to the web portal with SSO only. Over SFTP and FTPS, they connect with short-lived passwords. Over SFTP, they can also use SSH keys already added to the credentials (refer to [When someone leaves](#when-someone-leaves)). Their own password doesn't work anywhere, and **Forgot password** in the web portal sends no email.
- **Credentials that aren't linked** can't sign in at all, to the web portal or over SFTP and FTPS. Link them before you turn the other methods off.

:::warning
SSO only also stops credentials that scripts and integrations use, unless they are linked. A linked set of credentials can keep connecting over SFTP with an SSH key, because SSH keys of linked credentials keep working whenever **Password** and **SSH public key** are both turned off and **Single Sign-On (SSO)** is on. The **SSH keys** card of the credentials details page says so.
:::

### Multi-factor authentication

When a person signs in to the web portal with SSO, your identity provider is in charge of multi-factor authentication: set it up there. SFTP To Go doesn't ask for its own one-time code on an SSO sign-in, even when your organization's [multi-factor authentication](../getting-started/organization-settings.md#multi-factor-authentication) settings require it for the web portal.

Over SFTP and FTPS, short-lived passwords and SSH keys aren't asked for a one-time code.

### Inbound network rules

Your organization's and the credentials' [inbound network rules](using-inbound-network-rules.md) apply to SSO sign-in to the web portal, as they do to the other ways of signing in.

## Turning SSO off {#turning-sso-off}

There are two ways to turn SSO off.

**Disable SSO for credentials** disconnects your identity provider:

1. Click **Settings** in the dashboard menu, then select **Security** in the settings menu. **Authentication methods** is the first block. You can also type `sso` in the settings search box.
2. In the SSO status panel, click **Disable**.
3. Click **Yes, disable SSO**.

   ![The Disable SSO for credentials dialog, noting that SSO sessions end, short-lived passwords stop working while open connections are not affected, and every credential's SSO link is cleared](../../static/img/sso-credentials-disable-dialog.png)

Disabling SSO for credentials:

- turns off **Single Sign-On (SSO)** in your authentication methods;
- ends every web portal session signed in with SSO at once;
- revokes every short-lived password at once ([open connections](#open-connections) aren't closed);
- removes the SSO link from every set of credentials, including links not used yet.

Other sign-in methods keep working, and credentials keep their own passwords. If you set SSO up again later, each set of credentials needs a new link through **Set up SSO**.

You can't disable SSO for credentials while it is your organization's only sign-in method, because nobody could sign in afterwards. Turn on another authentication method and save it first.

**Turning off the Single Sign-On (SSO) method** keeps your identity provider connected and the credentials linked. Turn off **Single Sign-On (SSO)** in **Authentication methods** and click **Save authentication methods**. SSO sign-in to the web portal stops, open SSO sessions end at their next action, and every short-lived password is revoked at once ([open connections](#open-connections) aren't closed). When you turn the method on again, linked credentials sign in with SSO again, without new links.

## If your plan no longer includes SSO for credentials {#plan-change}

When your organization moves to a plan without SSO for credentials, these stop by themselves:

- signing in to the web portal with SSO: the web portal no longer offers **Single sign-on**;
- open web portal sessions signed in with SSO, at their next action;
- short-lived passwords;
- under [SSO only](#sso-only), the SSH keys of linked credentials.

These stay until an owner removes them: each set of credentials' SSO link, and your identity provider connection. On such a plan you can't set up SSO, see its status or generate new links, but you can remove what is left:

- **Remove SSO** from credentials: on the credentials details page, open the **...** menu and select **Remove SSO**.
- **Disable** the connection: click **Settings** in the dashboard menu, then select **Security** in the settings menu. In **Authentication methods**, a note under **Single Sign-On (SSO)** says that a connection is still set up, with a **Disable** button. [Disabling SSO for credentials](#turning-sso-off) works as on any plan. It removes every set of credentials' SSO link at once, so you don't need to remove SSO from each one first.

  ![Authentication methods on a plan without SSO for credentials: the Single Sign-On (SSO) method turned off with an upgrade prompt, and a note that an identity provider connection is still set up, with a Disable button](../../static/img/sso-credentials-after-downgrade.png)

If no other sign-in method is turned on, your credentials have no way to sign in on such a plan. The web portal's sign-in page then shows only "Sign-in is not available on this page right now. Ask your administrator how to sign in.", and the note in **Authentication methods** says "No other sign-in method is turned on: turn one on above and save, then disable."

If your plan includes SSO for credentials again, nothing obtained through SSO before works again: earlier SSO sessions and short-lived passwords stay ended. The web portal offers **Single sign-on** again, and credentials that are still linked sign in with SSO without new links, as long as **Single Sign-On (SSO)** is still turned on in **Authentication methods**. Saving your authentication methods on a plan without the feature turns it off: then turn it on again first. What you removed stays removed.

## When someone leaves {#when-someone-leaves}

When a person who uses linked credentials leaves, disable or delete them at your identity provider, then [remove SSO from their credentials](#removing-sso). Disabling the person at your identity provider stops new SSO sign-ins only: their short-lived passwords, and a web portal tab they have open, keep working until you remove SSO from the credentials. Removing SSO revokes their short-lived passwords at once.

If nobody else uses the credentials, you can deactivate them instead: on the credentials details page, open the **...** menu and select **Deactivate**. Deactivated credentials can't sign in to the web portal or connect over SFTP and FTPS, and a web portal tab that is open ends at its next action. They stay linked to the person's identity, so if you might reactivate them later, remove SSO from them first.

If the credentials stay active, also do the following:

- **Their password.** Linked credentials keep their own password. If **Password** sign-in is turned on, give the credentials a new password, so the person can't sign in with the old one: on the credentials details page, click **Set password** on the **Connection** card.
- **SSH keys.** If an admin added SSH keys to the credentials, delete them. If **SSH public key** sign-in is turned on, they keep working over SFTP after you remove SSO. Under [SSO only](#sso-only), they keep working until you remove SSO from the credentials or delete the key. Disabling the person at your identity provider doesn't stop a key.

In both cases, check **share links**. Share links the person created keep working: turning SSO off and removing SSO from the credentials don't end them. To delete them, click **Share links** in the dashboard menu. Refer to [Sharing files and folders](../getting-started/sharing-files-and-folders.md).

### Connections already open {#open-connections}

SFTP To Go checks access when an SFTP or FTPS client connects. Removing SSO, disabling SSO for credentials or turning off the **Single Sign-On (SSO)** method, revoking a short-lived password, turning short-lived passwords off, setting a new password, deleting an SSH key, and deactivating or deleting the credentials all stop new connections, but none of them closes an SFTP or FTPS connection that is already open.

## Audit log events {#audit-log-events}

Setting up and removing SSO, linking credentials, signing in with SSO, and generating and revoking short-lived passwords are recorded in your audit logs. Refer to [Audit logs](audit-logs.md#event-types) for the event types.
