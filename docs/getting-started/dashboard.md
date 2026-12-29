---
sidebar_label: 'Credentials'
title: 'Credentials Management'
sidebar_position: 10
---
Use the **Credentials** page to:

1. Access your SFTP server information (host, usernames, and passwords). 
2. Add, edit, search or remove credentials.
3. Manage access options for credentials (home directories, permissions, public keys, inbound network rules, passwords and email associations).

:::tip
We recommend rotating passwords every 90 days. The credentials list can show the password age of each set of credentials: turn on its **Password age** column, or filter by **Password age**.
:::

When you first sign in to your dashboard, a single default **root** credentials appears, allowing you to connect and manage files in your storage. This user can't be deleted and its permissions (full access) can't be changed. You can add public SSH keys to it in order to use public key authentication, as well as rotate its password. 

Read more about managing credentials [here](creating-and-modifying-users.md).

## The credentials list {#credentials-list}

The **Credentials** page lists your organization's credentials, with how many your plan allows next to the title. Click a username to open the credentials' page, where you connect, edit and manage them. Refer to [Credentials details](creating-and-modifying-users.md#credentials-details).

![The credentials list with the search box, the Add filter button with the suggested filters MFA: Disabled, Expiry: Within 30 days and Last login: Never, the table settings and export buttons, and six demo credentials with their usernames, nicknames, status, expiry, SSO, MFA and last login](../../static/img/credentials-list.png)

Usernames show in full. Where the table has no room for a long one, it is cut short with an ellipsis: hover over it to see all of it. The nickname shows under the username, in grey.

### Searching and filtering

- **Search** matches the username, nickname, email address, host and ID. A match in a value the table doesn't show appears under the username.
- **Add filter** narrows the list. Click it, choose a filter, then a value. Each filter you add shows as a button: click it to change its value or to clear it. Before you add one, the toolbar suggests common ones, such as credentials without MFA or expiring soon.

| Filter | Values |
| --- | --- |
| **Status** | **Active**, **Inactive** |
| **Permissions** | Each permission, and **Per folder**. A permission also matches credentials with a virtual folder that has it. |
| **MFA** | **Enabled**, **Disabled** |
| **SSO** | **Set up**, **Link not used yet**, **Not set up**. Shown when your organization uses [SSO for credentials](../security/sso-for-credentials.md). |
| **Expiry** | **Within 30 days**, **Expired**, **Never expires** |
| **Last login** | **Never**, **Over 90 days ago**. Shown on plans with audit logs. |
| **Password age** | **Older than 90 days**. Shown while your organization allows password sign-in. |

The search, the filters, the sort and the page are part of the page's address, so you can bookmark a view or send it to a teammate.

### Choosing columns

Click the table settings button (**Table settings**) next to the search box to choose the columns. **Username**, **Status**, **Expires**, **MFA**, **SSO** (when your organization uses SSO for credentials) and **Last login** (on plans with audit logs) show by default. You can also turn on **ID**, which comes first, **Nickname**, **Email**, **Permissions**, **Password age** and **Created**. Click a column's header to sort by it; every column but **ID** sorts, **Nickname** included.

The **SSO** column shows **Set up** when the credentials are linked to a person's identity, **Link not used yet** while their SSO link waits to be used, and **–** otherwise. **Last login** also shows how many times the credentials signed in.

### Exporting the list

Click the export button next to the table settings to download the list as a CSV file. The **Export credentials** dialog lets you choose the columns, and exports the selected credentials, the credentials that match your search and filters, or all of them. Click **Yes, export to CSV**. Passwords are never included.

### Acting on several credentials at once {#bulk-actions}

Select credentials with the checkboxes at the start of their rows, or select all the matching credentials from the bar that appears. Then click **Activate**, **Deactivate** or **Delete** in that bar and confirm. The default credentials are skipped by **Delete**.

## Finding your way around the dashboard {#navigation}

The dashboard menu takes you to your organization's pages, such as **Credentials**, **File browser** and **Settings**. By default it's a sidebar on the left, with **Support** and your profile at the bottom:

- On a large screen, click the button at the top of the sidebar to collapse it to icons and give the page more room. Click it again to expand it.
- On a small screen, such as a phone, tap the menu button beside your organization's name to open the sidebar.
- The bar at the top of the page shows your organization's name. If you belong to more than one organization, click the name to switch to another: the list shows each one's region and plan, and marks the current one.
- When you open **Settings** or your account settings, the settings menu takes the place of the dashboard's pages in the sidebar. To go back to the page you came from, click **Back**, with the left arrow, at the top of that menu.
- Click your profile to open your account settings (click your name and email), switch organization, change the theme or layout, or sign out. The menu also shows the current organization's name, its plan (click it to open **Billing**), its region and, for an organization billed through Heroku, the Heroku app it's billed through.

### Switching between the sidebar and tabs {#layout}

You can show the menu as a row of tabs at the top of the page instead:

1. Open your profile menu: click your profile at the bottom of the sidebar or, with tabs, your avatar in the header. On a small screen, tap the menu button at the top of the page first.
2. Next to **Layout**, select **Tabs** or **Sidebar**.

The layout changes right away. Your browser remembers it, so choose it again in each browser you use.
