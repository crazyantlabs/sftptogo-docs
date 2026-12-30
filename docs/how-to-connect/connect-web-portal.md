---
sidebar_label: 'Connect using Web Portal'
title: 'Connect using Web Portal'
sidebar_position: 10
---
The web portal enables users with SFTP To Go credentials to manage files in their designated storage (i.e., their home directory) using a web browser over a secure HTTPS channel.

:::info
The web portal is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing).
:::

## Getting the web portal address

The **Web portal** tab of the **Connect** dialog in the dashboard gives you the address and username for a set of credentials, and how they sign in.

1. In the dashboard, click **Credentials** in the menu, then click the username of the credentials you want to use.
2. On the credentials details page, click **Connect** in the header.
3. In the **Connect** dialog, select the **Web portal** tab. The tab appears when your plan includes the web portal and the credentials can use it.
4. Use the **Web portal address**: copy it, show its QR code to open it on a phone, or open it in a new tab. It's your organization's portal login link, the same as **Portal login link** in **Web portal** settings.
5. Copy the **Username**. **Signs in with** lists how these credentials sign in, as your organization allows: **Password**, a code emailed to the credentials' email address, or **Single sign-on (SSO)**.

6. Optional: under **Client instructions**, click **Browser** for the sign-in steps, written for these credentials: open the address, enter the username, then sign in with each method they have (a password, an emailed code, multi-factor authentication or single sign-on). **Browser** appears while the portal's login page is on and the tab has no warning.

   ![The Connect dialog on its Web portal tab, with an example web portal address and its QR code, new tab and copy buttons, the username, Signs in with listing Password and a code emailed to an example address, and Client instructions with Browser open on its sign-in steps](../../static/img/connect-dialog-web-portal.png)

7. Click **Done**.

To send the address to the person who uses the credentials, click **Copy instructions**. It copies the address, the username, how they sign in, the **Browser** sign-in steps and a link to this page.

If the tab shows an orange warning triangle, these credentials can't sign in to the web portal right now, and the tab says why:

- **The web portal's login page is off.** Turn it on in **Web portal** settings. Refer to [Web portal](../getting-started/organization-settings#web-portal).
- **Your inbound rules don't allow the web portal from any address.** Refer to [Inbound rules](../getting-started/organization-settings.md#inbound-network-rules).
- **Your organization allows no sign-in these credentials can use.** Refer to [Authentication Methods](../getting-started/organization-settings.md#authentication-methods).

## Signing in

To access the web portal, first make sure it is enabled: open **Settings** in the dashboard menu and go to **Web portal**. Refer to [Web portal](../getting-started/organization-settings#web-portal).
Then, log in using your organization's portal login link, which **Web portal** displays under **Portal login link**, and the **Connect** dialog displays as the **Web portal address**. If your organization uses SSO for credentials, click **Single sign-on** on that first page instead, without a username (refer to [Signing in with SSO](#signing-in-with-sso)). Otherwise:

1. Enter a credentials username and click **Continue**.
2. Enter a credentials password, or click **Email magic code** if the credentials are associated with an email address and the [Magic Code](../getting-started/organization-settings#authentication-methods) authentication method is enabled.
3. If MFA is enabled, use an extra factor in the authentication process.

:::note
Alternatively, use a shortcut from your SFTP To Go dashboard to open the web portal as any set of credentials: on the credentials details page, open the **...** menu and select **Open web portal →**.
:::

:::note
Credentials associated with email addresses can reset their passwords without contacting an administrator by initiating the "Forgot password" flow, unless your organization allows only SSO sign-in.
:::

## Signing in with SSO

If your organization uses [single sign-on (SSO) for credentials](../security/sso-for-credentials.md), you sign in to the web portal with your organization's identity provider.

### The first time: your SSO link

Your administrator sends you a one-time SSO link for your credentials.

1. Open the link. Your browser goes to your identity provider.
2. Sign in with your identity provider. This links your credentials to your account at your identity provider. It doesn't sign you in to the web portal.
3. You land on the web portal's sign-in page, which says "Your credentials are linked. Sign in with Single sign-on." Follow the steps in [Every time after that](#every-time-after-that).

   ![The web portal sign-in page after a one-time link, with the notice Your credentials are linked and the Single sign-on button first](../../static/img/sso-credentials-portal-linked.png)

If your organization's web portal sign-in page is off, the page says your credentials are linked and asks you to get the sign-in link from your administrator. If SSO sign-in has been turned off since, the sign-in page says "Single sign-on is not available on this sign-in page right now. Ask your administrator how to sign in."

The link works once and expires 24 hours after your administrator generated it. If it has expired or was already used, the page says so: ask your administrator for a new link.

If your administrator set the link for a specific email address, sign in to your identity provider with that address. If you sign in with a different address, the page says "This SSO link is for a different account at your identity provider."

If the page says "This SSO identity is already linked to different credentials.", your account at your identity provider is already used for another set of credentials: ask your administrator.

### Every time after that

1. Open your organization's portal login link.
2. Click **Single sign-on**. You don't need to enter your username: your account at your identity provider tells SFTP To Go which credentials are yours. If SSO is the only way to sign in to your organization's web portal, the page doesn't ask for a username at all.

   ![The web portal sign-in page with a Username field and the Continue button and, under Or sign in with, the Single sign-on button](../../static/img/sso-credentials-portal-sign-in.png)
3. Sign in with your identity provider. The web portal opens, signed in.

If your organization's web portal uses a [custom domain](../how-to-customize-my-service/custom-web-portal.md), your browser passes through SFTP To Go's default web portal address on the way to your identity provider, and returns to your custom domain.

If the page says "This identity is not linked to any credentials. Ask an administrator to set up SSO for your credentials.", you signed in with an identity that isn't linked yet. Use the SSO link your administrator sent you, or ask for one.

If the sign-in page doesn't offer **Single sign-on**, your organization can't use SSO for credentials right now: ask your administrator how to sign in. If it shows only "Sign-in is not available on this page right now. Ask your administrator how to sign in.", no way of signing in is available there.

A sign-in, or a one-time link, can be refused for the email address you use at your identity provider. The page then says so: ask your administrator for help. A link refused this way isn't used up, and still works afterwards.

## Short-lived passwords

SFTP and FTPS clients can't sign in with SSO. When you sign in to the web portal with SSO, the web portal shows what your client needs: the host, the port and your username, and a short-lived password you generate there. A short-lived password doesn't work for signing in to the web portal.

### Connecting an SFTP or FTPS client {#connect-with-sftp-or-ftps}

1. In the web portal, click your avatar at the top-right corner of the screen and select **Connect with SFTP or FTPS**. If your organization allows only one of the two, the item names only that one, such as **Connect with SFTP**. The **Connect** dialog opens.

   ![The web portal's avatar menu with the username, Settings, and Connect with SFTP or FTPS](../../static/img/sso-credentials-connect-menu.png)

2. Select the tab for your protocol: **SFTP** or **FTPS**. There is one tab for each protocol your organization allows, SFTP first.
3. Copy the **Host**, the **Port** and the **Username** into your client, with the copy button next to each. Apps that take a single address can use the **Address** line instead. On the **SFTP** tab, if port 22 is blocked on your network, use 2222 or 22000 instead. On the **FTPS** tab, use explicit TLS (FTP over TLS), in passive mode.
4. Under **Password**, click **Generate password**. If you are at your organization's limit, the dialog first warns which password generating will revoke, by when it was created: click **Generate** to go ahead.
5. The new password is shown masked. Copy it with the copy button (or see it with the show button), and paste it into your client. Copy it now: you can't see it again after you close the dialog. Then click **Done**.

   ![The Connect dialog on its SFTP tab, with an example host, the port, the username, a newly generated password shown masked and the address, each with a copy button](../../static/img/sso-credentials-connect-dialog.png)

For step-by-step help, open **Set up your app** on the tab and choose your app: **FileZilla**, **WinSCP**, **Cyberduck** or **Command line**. The steps use the app's own labels and your port; the **Command line** steps also include your host and username. Every short-lived password expires, so the steps set up your app once and have it ask for the password each time you connect, instead of storing it. They end with how to [connect again next time](#connecting-again-next-time).

To send the details to someone, or keep them, click **Copy instructions**. It copies the host, port, username and the steps for the app you chose (FileZilla, unless you chose another), including how to connect next time, as text. It never includes a password.

**Connect with SFTP or FTPS** appears only when you sign in to the web portal with SSO, and your organization allows short-lived passwords.

### Connecting again next time

Your app keeps what you set up; only the password changes. To connect again:

1. Generate a new password in the web portal: click your avatar, select **Connect with SFTP or FTPS** and click **Generate password** on your protocol's tab, or click **Settings**, go to **Short-lived passwords** in **Security** and click **Generate password**. Copy the password.
2. Open the site you saved: your site in FileZilla's **Site Manager**, your site in WinSCP's **Login** dialog, or your Cyberduck bookmark. On the command line, run the same command.
3. Paste the new password when your app asks for it.

### Managing your short-lived passwords

To see your short-lived passwords, click your avatar at the top-right corner of the screen, click **Settings**, and go to **Short-lived passwords** in **Security**. The list shows, for each password, when it was created, the protocols it works for, when it was last used and when it expires. **Generate password** there works the same way as in the dialog, and **See how to connect** opens the dialog.

![A new short-lived password, shown masked with show and copy buttons, the note to copy it now, and its expiry](../../static/img/sso-credentials-password-shown-once.png)

![The Short-lived passwords list with three passwords for SFTP and FTPS, with Created, Last used and Expires columns and a Revoke button for each, the Generate password button and the limit note](../../static/img/sso-credentials-short-lived-list.png)

Your organization sets how long they last and how many you can have active at once; the web portal shows that number. When you are at the limit, a new password replaces your oldest one.

If your organization doesn't allow short-lived passwords, **Generate password** isn't offered, and the web portal says "Your organization does not allow these credentials to generate short-lived passwords right now. Ask your administrator if you need one." Passwords still listed may already have stopped working.

To stop a password before it expires, click **Revoke** next to it, then **Revoke**. Clients can no longer connect with it. A connection that is already open isn't closed.

When a password expires, sign in to the web portal with SSO, generate a new one and paste it when your app asks for it. Refer to [Connecting again next time](#connecting-again-next-time).

## Organizing files and folders

### Navigation

The web portal offers various tools for easy and intuitive navigation. The navigation bar, also known as breadcrumbs, displays your current location in the folder hierarchy and enables quick navigation to higher levels. Clicking on a folder will open it, allowing you to view its contents. Remember, each user has a designated home directory, which appears as the root directory in their navigation and is marked by the home icon.

### Creating folders and uploading files

To create a new folder, select the "+" button beside the current folder, then choose "New folder". Name the new folder.

To upload files or folders, select the "+" button beside the current folder and choose "Upload files". Drag and drop files or folders into the designated area, or select "browse files" to open a file browser and choose files for upload. The portal supports uploading a maximum of 1,000 files at once.

### The items list

The item list displays files and folders in the current directory, providing details like file name, modification date, file type, and size for files, and folder name and creation date for folders. For lengthy lists, the web portal paginates, showing 100 items per page.

Each item includes a menu button (...) for actions such as:

* Download file
* Open file in browser
* Print file
* Rename file
* Duplicate file (create a copy within same folder)
* Copy or move file to another folder
* Copy file path to clipboard.

**Print** is available for files the browser can display: PDFs, images, plain text and code, CSV and TSV spreadsheets, and Markdown. When previewing one of these files you can also press `Cmd`+`P` (or `Ctrl`+`P`) to print it. Some browsers cannot print PDFs directly — in that case the file opens in a new tab so you can print it from there.

### Searching, sorting and filtering

When your organization turns on [advanced search](../getting-started/organization-settings#advanced-search), the file browser adds a search box, filters and sortable columns. Advanced search is currently in **Beta**.

#### Searching

1. Click the **Search files by name...** box, or press `/` or `Cmd`+`K` (`Ctrl`+`K` on Windows and Linux).
2. Type part of a file or folder name and press `Enter`.

The search covers the folder you are in and all of its subfolders, and the folder breadcrumbs change to **Search results**. Every word you type must appear in the name, in any order and regardless of case, so "annual report" finds `2026_Annual-Report.pdf`. When nothing matches exactly, the web portal shows close matches instead, so a small typo still finds the file. Close matches are listed by how closely they match, not by the column you sort by.

Each result shows the folder it is **in**. Click a result to open it, or click its folder to go to that folder. To go to a result's folder from its menu button (...), select **Go to parent folder**.

To change where the search looks, use the **In:** control beside the search box:

* **Anywhere**: every folder you can access.
* **_folder_ and subfolders**: the current folder and everything under it (the default).
* **_folder_ only**: the current folder, without its subfolders.

To leave the search, clear the search box. Opening another folder also leaves the search; your browser's back button returns you to the results.

#### Filtering

Use the filters beside the search box to narrow the list. With a search, they narrow the search results; without one, they narrow the current folder only.

* **Type**: select one or more types, such as **Folders**, **Documents**, **PDFs**, **Pictures**, **Spreadsheets** or **Other**.
* **Modified**: select a quick range, from **Past 5 minutes** to **Past year**, or set a custom range with **On or after** and **On or before**, then click **Apply**.
* **Size**: select a preset, from **Tiny** (under 100 KB) to **Massive** (over 1 GB), or set a custom range with **Greater than** and **Less than**, then click **Apply**.

The **Modified** and **Size** filters return files only, not folders.

To clear a filter, click the × beside it.

If nothing matches, click **Search anywhere** to apply the same search and filters to every folder you can access (offered unless they already cover them), or **Clear search and filters** to go back to the folder.

#### Sorting

Click the **Name**, **Type**, **Size** or **Modified** column header to sort by it. Click the same header again to reverse the order, and a third time to return to the default order, by name. Folders are always listed before files.

Search, filters and sorting also work in shared folder links, limited to the shared folder.

On small screens, the filters appear only while one of them is active, and only the **Name** column is shown.

:::note
Search results, filtered lists and sorted lists pick up new, changed and deleted files shortly after the change.
:::

:::info
This feature is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

### Bulk operations

Selecting all or some files/folders in the items list displays the count of selected items above the list, along with a menu button (...). This allows bulk operations on the selected items:

* Copy selected files to another folder
* Move selected files to another folder
* Delete selected items

## User Settings

Click the avatar at the top-right corner of the screen in order to change user settings such as Multi-factor authentication.

## Limitations

File and folder names can include any Unicode character. However, for compatibility with SFTP and S3 clients, they must not contain the following characters:

* 'Pound' character ("#")
* Percent character ("%")
* Caret ("^")
* Asterisk ("\*")
* Left square bracket ("`[`")
* Right square bracket ("`]`")
* Left curly brace ("`{`")
* Right curly brace ("`}`")
* Grave accent / back tick ("`")
* Quotation marks (",')
* 'Greater Than' symbol ("`>`")
* 'Less Than' symbol ("`<`")
* Forward slash ("/")

Additionally, avoid using file or folder names longer than 255 characters.

:::note
File upload through the web portal does not support resuming interrupted uploads.
:::