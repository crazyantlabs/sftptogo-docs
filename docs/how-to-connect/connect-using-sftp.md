---
sidebar_label: 'Connect using SFTP'
title: 'Connect using SFTP'
sidebar_position: 1
---
SFTP is the secure file transfer protocol most apps support, and the one to use when you can. The **Connect** dialog in the SFTP To Go dashboard gives you everything an SFTP app needs for a set of credentials, with steps for common apps.

## Getting the connection details

1. In the dashboard, click **Credentials** in the menu.
2. On the row of the credentials you want to use, open the **...** menu and select **Connect**. Or expand the credentials and click **Connect** next to **SFTP / FTPS / Web portal Access**.

   ![The menu of the acme-reports credentials row, with Connect first under These credentials](../../static/img/connect-credentials-menu.png)

3. In the **Connect** dialog, select the **SFTP** tab. The dialog has a tab for each way these credentials can connect, SFTP first.
4. Copy each value into your app with the copy button next to it:
   - **Host**: your SFTP To Go server's hostname.
   - **Port**: `22`. If port 22 is blocked on your network, use 2222 or 22000 instead. Refer to [Ports](#ports).
   - **Username**: the credentials' username.
   - **Password**: hidden until you click the show button.
   - **Address**: the same details as a single line, `sftp://username@host`, for apps that take an address.

   ![The Connect dialog on its SFTP tab, with an example host, port 22 and the alternate ports 2222 and 22000, the username, the password shown masked and the address, each with a copy button](../../static/img/connect-dialog-sftp.png)

5. Optional: open **Set up your app** for step-by-step help. Refer to [Setting up your app](#setting-up-your-app).
6. Click **Done**.

**Set a new password**, under the password, opens the dialog that sets one. Apps using the current password stop connecting until they get the new one. Refer to [Setting user passwords](../getting-started/creating-and-modifying-users.md#setting-user-passwords).

If your organization turns off password sign-in, the tab shows no password. It says how these credentials sign in instead: with an SSH key, which [Using SSH key authentication](../security/using-ssh-key-authentication.md) covers, or, for credentials linked to [single sign-on (SSO)](../security/sso-for-credentials.md), with a short-lived password generated in the web portal. Refer to [Connecting an SFTP or FTPS client](connect-web-portal.md#connect-with-sftp-or-ftps).

## Setting up your app

Open **Set up your app** on the **SFTP** tab and choose your app: **FileZilla**, **WinSCP**, **Cyberduck** or **Command line**. The steps use the app's own labels and the port shown on the tab. The **Command line** steps include your host and username: `sftp -P 22 username@host`.

![Set up your app open on the SFTP tab, with FileZilla selected and its five steps](../../static/img/connect-dialog-sftp-set-up-your-app.png)

In any app:

- Choose SFTP, not FTP. In FileZilla, set **Protocol** to **SFTP - SSH File Transfer Protocol**.
- The first time you connect, your app asks whether to trust the server's host key. To check it before you accept, compare it with the fingerprints in [How to get my host key and fingerprint](../questions-and-answers/host-public-key-and-fingerprints.md).

The steps sign in with a password, so the dialog leaves them out for credentials that sign in with an SSH key only.

## Sending the details to someone else

Click **Copy instructions** at the bottom of the dialog. It copies a ready-to-send text: the host, the port with the alternate ports, the username, the steps for the app you chose under **Set up your app** (FileZilla, unless you chose another) and a link to this page. It never includes the password: send that separately.

For credentials that sign in with an SSH key only, the text links [Using SSH key authentication](../security/using-ssh-key-authentication.md) in place of the app steps.

## When the SFTP tab says it can't connect

An orange warning triangle on the **SFTP** tab means these credentials can't connect with SFTP right now. The tab says why, with a link to the setting that fixes it:

- **Your inbound rules don't allow SFTP from any address.** Refer to [Inbound rules](../getting-started/organization-settings.md#inbound-network-rules).
- **Password sign-in is off and the credentials have no SSH key.** Import an SSH key for the credentials. Refer to [Adding and removing public SSH keys](../getting-started/creating-and-modifying-users.md#adding-and-removing-public-ssh-keys).
- **Your organization allows no sign-in these credentials can use.** Refer to [Authentication Methods](../getting-started/organization-settings.md#authentication-methods).
- **The credentials sign in with SSO, the web portal can't give them a short-lived password, and they have no SSH key to use instead.** The credentials or the plan don't include the web portal, your inbound rules don't allow it, or its login page is off. Refer to [Connecting an SFTP or FTPS client](connect-web-portal.md#connect-with-sftp-or-ftps).

![The SFTP tab with a warning triangle, and a note that the inbound rules don't allow SFTP from any address, with the link Review the inbound rules](../../static/img/connect-dialog-sftp-not-allowed.png)

A flagged tab still shows where to connect, but offers no app steps and no **Copy instructions**. Deactivated credentials can't connect over SFTP until you activate them: the dialog says so above the tabs. Refer to [Deactivating and reactivating users](../getting-started/creating-and-modifying-users.md#deactivating-and-reactivating-users).

If the details are right but your app can't reach the server, refer to [Troubleshooting connectivity issues](../questions-and-answers/troubleshooting-connectivity-issues.md).

## Ports

Every SFTP To Go server accepts SFTP on port 22, and on the alternative ports 2222 and 22000 for networks that block port 22.

For cases that require TCP "piggybacking" (when the SFTP server is accessed indirectly through another system), use the alternative port 2223.

## More examples

Find more examples in the [SFTP To Go guides](https://sftptogo.com/blog/guides/). For code snippets, open the credentials' **...** menu and select **Code snippets**.
