---
sidebar_label: 'Connect using FTPS'
title: 'Connect using FTPS'
sidebar_position: 2
---
FTPS is FTP secured with TLS, for apps and systems that don't support SFTP. Every SFTP To Go server accepts FTPS. The **Connect** dialog in the dashboard gives you everything an FTPS app needs for a set of credentials, with steps for common apps.

## Getting the connection details

1. In the dashboard, click **Credentials** in the menu.
2. On the row of the credentials you want to use, open the **...** menu and select **Connect**. Or expand the credentials and click **Connect** next to **SFTP / FTPS / Web portal Access**.
3. In the **Connect** dialog, select the **FTPS** tab. The dialog has a tab for each way these credentials can connect.
4. Copy each value into your app with the copy button next to it:
   - **Host**: your SFTP To Go server's hostname.
   - **Port**: `21`, with explicit TLS (FTP over TLS), in passive mode. Refer to [Explicit TLS and passive mode](#explicit-tls-and-passive-mode).
   - **Username**: the credentials' username.
   - **Password**: hidden until you click the show button.
   - **Address**: the same details as a single line, `ftpes://username@host`, for apps that take an address.

   ![The Connect dialog on its FTPS tab, with an example host, port 21 and the note Explicit TLS (FTP over TLS), in passive mode, the username, the password shown masked and the address, each with a copy button](../../static/img/connect-dialog-ftps.png)

5. Optional: open **Set up your app** for step-by-step help. Refer to [Setting up your app](#setting-up-your-app).
6. Click **Done**.

**Set a new password**, under the password, opens the dialog that sets one. Apps using the current password stop connecting until they get the new one. Refer to [Setting user passwords](../getting-started/creating-and-modifying-users.md#setting-user-passwords).

FTPS signs in with a password. If your organization turns off password sign-in, credentials linked to [single sign-on (SSO)](../security/sso-for-credentials.md) sign in with a short-lived password generated in the web portal, and the tab says so. Refer to [Connecting an SFTP or FTPS client](connect-web-portal.md#connect-with-sftp-or-ftps).

## Setting up your app

Open **Set up your app** on the **FTPS** tab and choose your app: **FileZilla**, **WinSCP**, **Cyberduck** or **Command line**. The steps use the app's own labels and the port shown on the tab. The **Command line** steps list your files with `curl --ssl-reqd --user username ftp://host:21/`.

![Set up your app open on the FTPS tab, with FileZilla selected and its five steps](../../static/img/connect-dialog-ftps-set-up-your-app.png)

Each app names explicit TLS its own way:

| App | Setting |
| --- | --- |
| FileZilla | **Protocol**: **FTP - File Transfer Protocol**, **Encryption**: **Require explicit FTP over TLS**, and **Transfer mode**: **Passive** on the **Transfer Settings** tab |
| WinSCP | **File protocol**: **FTP**, **Encryption**: **TLS/SSL Explicit encryption** |
| Cyberduck | **FTP-SSL (Explicit AUTH TLS)** |

The first time you connect, FileZilla shows the server's certificate and asks whether to trust it.

## Sending the details to someone else

Click **Copy instructions** at the bottom of the dialog. It copies a ready-to-send text: the host, the port with its TLS mode, the username, the steps for the app you chose under **Set up your app** (FileZilla, unless you chose another) and a link to this page. It never includes the password: send that separately.

## When the FTPS tab says it can't connect

An orange warning triangle on the **FTPS** tab means these credentials can't connect with FTPS right now. The tab says why, with a link to the setting that fixes it:

- **Your inbound rules don't allow FTPS from any address.** Refer to [Inbound rules](../getting-started/organization-settings.md#inbound-network-rules).
- **Your organization allows no password these credentials can use.** Refer to [Authentication Methods](../getting-started/organization-settings.md#authentication-methods).
- **The credentials sign in with SSO, and the web portal can't give them a short-lived password.** The credentials or the plan don't include the web portal, your inbound rules don't allow it, or its login page is off. Refer to [Connecting an SFTP or FTPS client](connect-web-portal.md#connect-with-sftp-or-ftps).

A flagged tab still shows where to connect, but offers no app steps and no **Copy instructions**. Deactivated credentials can't connect over FTPS until you activate them: the dialog says so above the tabs. Refer to [Deactivating and reactivating users](../getting-started/creating-and-modifying-users.md#deactivating-and-reactivating-users).

If the details are right but your app can't reach the server, refer to [Troubleshooting connectivity issues](../questions-and-answers/troubleshooting-connectivity-issues.md).

## Explicit TLS and passive mode

The FTPS endpoint listens on port 21 and supports only explicit TLS and passive mode. Implicit mode is not supported. Refer to [Known limitations with FTPS](../questions-and-answers/known-limitations-with-ftps.md).

## More examples

Find more examples in the [SFTP To Go guides](https://sftptogo.com/blog/guides/). For code snippets, open the credentials' **...** menu and select **Code snippets**.
