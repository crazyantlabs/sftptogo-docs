---
sidebar_label: 'Connect using SFTP'
title: 'Connect using SFTP'
sidebar_position: 1
---
To connect to your SFTP To Go storage using the SFTP protocol, follow these general instructions:

1. Go to your organization's credentials list (click **Credentials** in the menu).
2. In the credentials list, expand the credentials you'd like to use.
3. Copy the host, username, and the password (unless you're using public key authentication) to your SFTP client of choice. Make sure you use the default SFTP port (22) in your connection.

:::note
If you sign in to the web portal with [single sign-on (SSO)](../security/sso-for-credentials.md), open **Connect with SFTP or FTPS** from your avatar's menu in the web portal. Its **SFTP** tab shows the host, port and username, generates a [short-lived password](connect-web-portal.md#connect-with-sftp-or-ftps) to use in place of a password, and has steps for common apps. Short-lived passwords work even when your organization turns off password sign-in. You can also connect with an SSH key added to the credentials, if your organization allows **SSH public key** sign-in or allows only SSO.
:::

:::info 
The SFTP endpoint is also available on the alternative ports 2222 and 22000. 

For cases that require TCP "piggybacking" (when the SFTP server is accessed indirectly through another system), you can use the alternative port 2223.
:::

Follow this [link](https://sftptogo.com/blog/guides/) for more examples. You can also find useful code snippets in the dashboard by clicking the credentials' menu button (...) and then click `<> Code Snippets`.
