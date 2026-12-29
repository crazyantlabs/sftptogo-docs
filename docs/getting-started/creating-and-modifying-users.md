---
sidebar_label: 'Creating and Modifying Users'
title: 'Creating and Modifying Users'
sidebar_position: 20
---
## Credentials and permissions

To create more credentials to use and access your storage:

1. Click **+ Add credentials**.
2. Select a username. The username must be unique service-wide and at least 10 characters long. We recommend to leave it blank and have SFTP To Go generate a unique name for the user. If the user is human, you may use the person's email address as the username. Remember to also associate the credentials with the same email address (see below).
3. This is an optional step: Select a home directory for the credentials. By default, each set of credentials only has access to its own home directory (`/home/<username>`). You can change the credentials' home directory to have multiple credentials access the same directory. The users are chrooted to this directory, meaning that this directory acts as an isolated storage for them. They will not have access to any parent or sibling directories. If you need the credentials to reach several unrelated locations under friendly names, choose **Use virtual folders** instead of a single home directory. See [setting up virtual folders](../security/setting-up-virtual-folders.md) for the full guide.
4. Select the level of permissions accessible for the new user. By default, the user has read-only access to their home directory. For more information on the different permissions, see the table below. When the credentials use virtual folders, permissions are set on each folder instead, so there is no credentials-level permission to choose here.
5. Set an optional access expiration date for the credentials. If left blank, credentials access will never expire.
6. Optionally, associate the credentials with an email address. This allows the user to reset their password on their own or authenticate using a Magic Code (One Time Passwords sent over email). When you associate the credentials with an email address, an email is sent to this address with a verification code. Request the verification code from the recipient in order to continue and associate the email address with the credentials.
7. Choose a nickname for the credentials (optional). This shows up in the UI solely as a friendly user name.
8. Click **Add credentials**. The user will then be assigned a random password according to your organization's password policy (and username, if left empty). 


|  Permissions  |                                                                                            |
|------------|----------------------------------------------------------------------------------------------------------|
| Full access| List files and directories<br/>Create directories<br/>Remove files and directories<br/>Put files<br/>Get files<br/>Create share links                                                               |
| Read-only  | List files and directories<br/>Get files                                                                 |
| Read and Write | List files and directories<br/>Create directories<br/>Remove files and directories<br/>Put files<br/>Get files         |
| Read and Write without delete | List files and directories<br/>Create directories<br/>Put files<br/>Get files         |
| Write-only | List files and directories<br/>Create directories<br/>Put files (no overwrite) |
| None       | Connect  |

### Credentials details {#credentials-details}

Each set of credentials has a page of its own. To open it, click **Credentials** in the dashboard menu, then click the credentials' username in the list. The breadcrumb at the top, **Credentials**, takes you back to the list as you left it, with its search and filters.

![The credentials details page of acme-reports: the Connect button and the ... menu in the header, the Summary, and the Connection card with its Set password and Edit buttons](../../static/img/credentials-details-page.png)

The header shows the username, the nickname and the credentials' ID, with **Default** beside the username of your organization's default credentials. It has two controls:

- **Connect** opens the **Connect** dialog, with what an app needs to connect with these credentials. Refer to [Connect using SFTP](../how-to-connect/connect-using-sftp.md).
- The **...** menu has the actions on the credentials: **Edit ...**, **Set password**, **Import SSH key**, **Set up SSO** and **Remove SSO** (refer to [SSO for credentials](../security/sso-for-credentials.md)), **Open web portal →**, **View audit logs**, **Deactivate** or **Activate**, and **Delete**. An action that doesn't apply is greyed out, and says why.

Under the header, the **Summary** shows the credentials' status, permissions, home directory (or number of virtual folders), expiry, MFA and when they were created. It also shows their password age while your organization allows password sign-in, their SSO status where your organization uses SSO for credentials, and their last login and number of sign-ins on plans with audit logs. Click a label to go to the card that shows it. The cards are read-only, and each has its own buttons:

| Card | What it shows | Buttons |
| --- | --- | --- |
| **Connection** | The host, the username, the password (hidden) with its age under it, and the `sftp://` URI, each with a copy button. On the default credentials, the **Amazon S3 Access** keys too. | **Set password**, **Rotate credentials for Amazon S3** (default credentials), **Edit** |
| **SSH keys** | The public keys the credentials sign in with. | **Import SSH key** |
| **Access** | The permissions and home directory, or the virtual folders with each folder's permissions. | **Edit access** (not on the default credentials) |
| **Sign-in** | The authentication methods these credentials can use, and their **Single Sign-On (SSO)** status. | **Authentication methods settings**, **Set up SSO** or **Regenerate SSO link**, **Remove SSO** |
| **Security** | The email address, the expiry and the multi-factor authentication factors. | **Resend verification email** (while the email address isn't verified), **Edit** |
| **Inbound rules** | The rules that apply to these credentials only. | **Add inbound rule**, **Test an IP address** |
| **Activity** | When the credentials were created and updated and, on plans with audit logs, their last login and number of sign-ins. | **View audit logs** (on plans with audit logs) |

**Delete credentials**, at the bottom of the page, deletes them. Refer to [Deleting credentials](#deleting-credentials).

The password and the Amazon S3 secret access key stay hidden: click the hidden value to reveal it, or click the copy button beside it to copy it without showing it on screen.

### Editing user credentials

Edit one card at a time from the credentials details page. Each **Edit** button opens a dialog with only that card's fields:

1. Click **Credentials** in the dashboard menu and click the credentials' username.
2. On the card you want to change, click its edit button:
   - **Connection** card, **Edit**: the **Edit connection** dialog, with **Username** and **Nickname**.
   - **Access** card, **Edit access**: the **Edit access** dialog, with **Home directory** and **Permissions**, or the credentials' virtual folders. In it, **Use virtual folders** and **Use a single home directory** switch between the two; the switch takes effect only when you save. Refer to [Setting up virtual folders](../security/setting-up-virtual-folders.md).
   - **Security** card, **Edit**: the **Edit security** dialog, with **Access expiration date** and **Email address**.
3. Make your changes and click **Update credentials**.

   ![The Edit access dialog for credentials with a single home directory, with the Home directory field, the Use virtual folders link, the Permissions dropdown set to Read-only, and the Update credentials button](../../static/img/credentials-edit-access-dialog.png)

The default credentials' home directory and permissions can't be changed, so their **Access** card has no edit button.

To change everything in one dialog, open the **...** menu in the page's header and select **Edit ...**. The **Edit credentials** dialog has all the fields of the three cards, and an **Active** switch.

### Setting user passwords

To set credentials' passwords, open the credentials details page and click **Set password** on the **Connection** card, or select **Set password** in the **...** menu. Select **Random password** to generate one according to your organization's password policy, or **Custom password** to enter one that meets it. Then click **Set password**.

The **Connection** card shows how long ago the password was set, under the password. **Set password** appears there only while your organization allows password sign-in.

:::note
To change your organization's password policy, open **Settings** in the dashboard menu and go to **Security**. Refer to [Password policy](../getting-started/organization-settings#password-policy).
:::

### Expiration

Credentials access expiration allows you to set a date and time when the credentials will become inactive, and the user will no longer be able to connect to your cloud storage (via either SFTP, FTPS, or Web Portal).

This is useful for temporary access or for rotating credentials for security reasons.

To set or change it, click **Edit** on the **Security** card of the credentials details page and choose an **Access expiration date**.

When credentials access expires, the credentials automatically become inactive and its expiration date is reset to `Never`. To reactivate them, open the credentials details page, open the **...** menu and select **Activate**.

For security reasons, the access expiration date can only be set to a date in the future and no more than 1 year from now.

:::note
Expiring credentials will not affect open sessions or any of the user's files (i.e. they will be kept intact within your storage). 

The expiration date timezone is **UTC** and it may take up to 5 minutes for the expiration to take effect.
:::

### Deactivating and reactivating users

To stop credentials from connecting for a while, deactivate them: open the credentials details page, open the **...** menu and select **Deactivate**.

:::note
This will not affect open sessions or any of the user's files (i.e. they will be kept intact within your storage).
:::

To reactivate them, open the **...** menu of the deactivated credentials and select **Activate**. In the credentials list, deactivated credentials have a striped background and the status **Inactive**.

To deactivate or activate several credentials at once, select them in the credentials list. Refer to [Acting on several credentials at once](dashboard.md#bulk-actions).

### Adding and removing public SSH keys

Credentials can sign in with an SSH key instead of a password. To add a public key:

1. Open the credentials details page and click **Import SSH key** on the **SSH keys** card.
2. Generate a new key pair, or copy an existing public key (usually ending with `.pub`). To generate one, run `ssh-keygen` on Linux or macOS, or use PuTTYgen or OpenSSH on Windows.
3. Paste the public key. It must begin with `ssh-rsa`, `ecdsa-sha2-nistp256`, `ecdsa-sha2-nistp384`, `ecdsa-sha2-nistp521` or `ssh-ed25519`.
4. Click **Import SSH key**.

To remove an SSH key, open the **...** menu on the key's row in the **SSH keys** card, select **Delete** and confirm. Refer to [Using SSH key authentication](../security/using-ssh-key-authentication.md).

### Editing inbound network rules for users

Inbound network rules specify which IP addresses can connect to your storage. These rules can be set for the entire organization (applies to all users) or for individual users, at the credentials level. When a user attempts to connect, the system checks a combined list of both the organization-wide and credentials-specific rules. If the IP address is on either list, the connection is allowed.

By default, the organization inbound network rules contain a single rule allowing access from any IP address to any endpoint or protocol (SFTP, FTPS or Web Portal). To restrict access, you will have to remove this rule or edit it to use a restrictive CIDR (Classless Inter-Domain Routing - an IP address range).

:::note
Editing inbound network rules is only available within certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

To add an inbound rule for one set of credentials:

1. Open the credentials details page and click **Add inbound rule** on the **Inbound rules** card.
2. Select the protocols to which you want to allow access to.
3. Enter the CIDR or IP range you want to allow access from.
4. Optionally add a description to help you identify the rules later.
5. Click **Add inbound rule**.

To edit, disable, or delete a rule, open the **...** menu on the rule's row and select **Edit ...**, **Disable** (or **Enable**) or **Delete**. To check whether an IP address can connect with these credentials, click **Test an IP address** on the card.


### <a name="email">Associating credentials with email addresses</a>

When creating or editing credentials, you have the option to associate the credentials with an email address. This allows web portal users to:

1. Initiate the "Forgot password" process to reset their password.
2. If enabled at the organization level, use the Magic Code authentication method (only available with the web portal).
3. If enabled at the organization level, enable email based multi-factor authentication for the credentials.

:::tip
The username and the email address are not required to be the same. In fact, the same email address can be associated with multiple credentials. 
:::

To add or change the email address of existing credentials, click **Edit** on the **Security** card of the credentials details page.

When adding or changing the associated email address, an email is sent to the address with a verification link. In order to complete the association process, the email recipient must click the link. To send the email again, click **Resend verification email** on the **Security** card.

:::tip
If the username matches the email address, and web portal access is enabled, you only need to provide the portal URL. No secrets need to be shared since password reset flows go to that email.
:::

### Deleting credentials {#deleting-credentials}

To delete credentials, open the credentials details page and click **Delete credentials** at the bottom of the page, or select **Delete** in the **...** menu, then confirm. Deleting is permanent: the credentials' SSH keys and inbound rules are deleted with them, and their files stay in your storage. Open sessions aren't affected. The default credentials can't be deleted.

To delete several credentials at once, select them in the credentials list. Refer to [Acting on several credentials at once](dashboard.md#bulk-actions).
