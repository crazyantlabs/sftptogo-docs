---
sidebar_label: 'Connections'
title: 'Connecting to remote servers and storage'
sidebar_position: 2
---

Connections are the servers and storage your [automations](./automations) copy files to, such as a partner's SFTP server or your own cloud storage. Set one up once under **Settings → Connections & keys**, test it there, and reference it from automation actions by name. The credentials are entered once and never have to be put into an automation.

:::info
Connections are only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing)
:::

How many connections you can have is set by your plan. The **Connections** section shows how many you have used out of that allowance.

## Supported types

* [**SFTP**](#sftp): SSH File Transfer Protocol.
* [**FTP with TLS/SSL**](#ftps) (FTPS): File Transfer Protocol secured with TLS.
* [**Amazon S3**](#amazon-s3): object storage on Amazon Web Services, with an access key.
* [**Amazon S3 with IAM role**](#amazon-s3-with-iam-role): object storage on Amazon Web Services, through a role in your account.
* [**S3-compatible storage**](#s3-compatible-storage): object storage with an S3 API, such as Wasabi, Backblaze B2 or Cloudflare R2.
* [**Azure Blob Storage**](#azure-blob): object storage on Microsoft Azure, with an account key or a SAS URL.
* [**WebDAV**](#webdav): file sharing protocol over HTTPS, used by Nextcloud, ownCloud and others.
* [**Box**](#box): cloud content management and storage platform.

## Adding a connection

Under **Settings → Connections & keys**, click **Add connection**, choose the type and click **Next**, then provide:

* `Name`: a label to recognize the connection by, such as the partner or system it reaches.
* `Type`: the type chosen on the first step. It can't be changed once the connection is saved, because every automation using the connection would silently start pointing somewhere else; add a new connection instead. The exception is the three Amazon S3 and S3-compatible types, which are one kind of connection and can be switched between when editing.
* The server or storage details and credentials for that type, described below.
* `Remote path` (optional): a path on the remote that this connection is limited to. Everything an automation does through the connection stays under it, so a connection scoped to `/incoming` can't reach `/` even if an action asks to. Leave it blank to allow the whole account, bucket or container.

Click **Test and add**. The connection is tested first and saved only if the test passes. See [Testing a connection](#testing-a-connection).

Instead of entering credentials, you authorize SFTP To Go to access a Box account. See [Box](#box).

### SFTP {#sftp}

* `Host` and `Port`: the server's address, and its port if it isn't the standard `22`.
* `Username`: the account to sign in as.
* `Authentication`: **Password**, authentication based on a username and a password, or **Private key**, authentication based on a username and an SSH key pair. The matching public key must be in the account's authorized keys on the server.

For a private key, either:

* **Paste an existing key**: the private key, usually the file named `id_ed25519` or `id_rsa` in `~/.ssh`, in OpenSSH format, which is what `ssh-keygen` produces, or in PEM format. RSA, ECDSA and Ed25519 keys are accepted. A PuTTY (`.ppk`), SSH2 or PKCS#8 key has to be converted to OpenSSH format first, with PuTTYgen (**Conversions → Export OpenSSH key**) or `ssh-keygen -p`. If the key is protected by a passphrase, enter it in `Passphrase`; a key that needs one is refused until it is given.
* **Generate a key for this connection**: a key pair is created for you. Its private half is stored with the connection when you save; its public half is shown, with its fingerprint, for you to add to the server's authorized keys before testing. Choose **Ed25519 (recommended)**, or **RSA 4096** for a server that does not accept Ed25519, and click **Generate key**.

Either way, when you edit the connection later it shows the stored key's fingerprint, the same `SHA256:` value `ssh-keygen -l` prints for the key, and offers its public key to copy, so you can tell which key it holds and install the public key on another server.

When the test succeeds, the server's host key is shown and pinned with the connection. See [Host keys](#host-keys) for what happens if it changes.

### FTP with TLS/SSL {#ftps}

* `Host` and `Port`: the server's address, and its port if it isn't the standard `21`.
* `Username` and `Password`.
* `TLS`: **Explicit (AUTH TLS)**, the default and the common one, where the connection is upgraded after connecting, or **Implicit**, where it is TLS from the first byte, usually on port `990`.

The server's certificate is always verified. A server with a self-signed or expired certificate can't be connected to. Plain FTP, without TLS, is not supported.

### Amazon S3 {#amazon-s3}

A bucket in your AWS account, reached with an access key.

* `Bucket`: the bucket name.
* `Region` (optional): the bucket's region, such as `eu-west-1`. The field offers the AWS regions to pick from. Leave it blank and a successful test finds it and fills it in before you save; that lookup needs no permission of its own.
* `Access key ID` and `Secret access key`: a key for an IAM user allowed to list, read and write the bucket. The secret is stored encrypted and never shown again.

:::caution Encrypted with your own KMS key?
Then the key's policy must allow the user the key belongs to as well. A bucket policy alone isn't enough, and this is the most common cause of an "access denied" result on a bucket that is otherwise set up correctly.
:::

If you would rather not hand out a key, use [Amazon S3 with IAM role](#amazon-s3-with-iam-role) instead. The three S3 types are one kind of connection with a different starting point, so a saved Amazon S3 connection can be moved to a role, or to S3-compatible storage, when editing it.

### Amazon S3 with IAM role {#amazon-s3-with-iam-role}

A bucket in your AWS account, reached through a role you create there. Nothing secret is stored: the role trusts SFTP To Go, and you can revoke that trust at any time from your account. Access appears in your own CloudTrail under the role. This is the option to prefer for Amazon S3.

* `Bucket`: the bucket name. Enter it first, so the permissions policy below is filled in for it.
* `Region` (optional): as for Amazon S3.
* `Role ARN`: the ARN of the role, once created as follows.

1. Two policies appear below the fields, filled in for your organization: a **trust policy** and a **permissions policy**.
2. In the AWS console, create an IAM role. Choose **AWS account** as the trusted entity, then **Another AWS account**, and enter the account ID shown in the trust policy. Tick **Require external ID** and enter the external ID from the trust policy exactly. It is specific to your organization and never changes. Name the role starting with `SftpToGoConnection`, for example `SftpToGoConnectionAcme`; SFTP To Go can only use roles named this way.
3. Attach the **permissions policy** shown to the role. It is scoped to the bucket you entered, and covers listing, reading, writing and deleting objects, finding the bucket's region, and the multipart actions a large upload needs.
4. Paste the role's ARN into `Role ARN`, and click **Test and add**.

:::caution Encrypted with your own KMS key?
Then the key's policy must allow the role as well. A bucket policy alone isn't enough, and this is the most common cause of an "access denied" result from a role that is otherwise set up correctly. The same holds for an access key: the account it belongs to must be allowed in the key's policy.
:::

Role-based access is available for Amazon S3 only; other S3-compatible providers don't support it.

### S3-compatible storage {#s3-compatible-storage}

Any other service that speaks the S3 API: MinIO, Wasabi, Backblaze B2, Cloudflare R2, DigitalOcean Spaces and others.

* `Bucket`: the bucket name.
* `Endpoint URL`: the provider's service URL, such as `https://s3.wasabisys.com` or `https://s3.us-west-004.backblazeb2.com`, including the port if it isn't 443, for example `https://minio.example.com:9000` for a MinIO server. It must be an `https://` address.
* `Region` (optional): whatever your provider specifies. Many use AWS-style names, which the field suggests as you type; Cloudflare R2 uses `auto`, and Backblaze B2 uses names like `us-west-004`.
* `Access key ID` and `Secret access key`: a key for an account allowed to list, read and write the bucket. The secret is stored encrypted and never shown again.

:::note Google Cloud Storage
A Google Cloud Storage bucket can be connected this way through its S3 interoperability. In the Google Cloud console, under **Cloud Storage → Settings → Interoperability**, create an HMAC key for a service account that can read and write the bucket, then use `https://storage.googleapis.com` as the `Endpoint URL`, the HMAC access key and secret as the key pair, and leave `Region` blank.
:::

<a id="azure-blob-storage"></a>

### Azure Blob Storage {#azure-blob}

A container in your Azure storage account. Accounts with a hierarchical namespace (Azure Data Lake Storage) use this type too. The storage account can be in Azure, Azure Government or Azure China (21Vianet).

Choose how SFTP To Go signs in under `Authentication`:

* **SAS URL**: a link you create in Azure (SAS stands for shared access signature). It can be limited to one container, to the permissions you select and to an end date. We recommend it when the connection needs only one container.
* **Account key**: one of the storage account's two access keys. It opens the whole storage account, with every container in it, and works until you rotate it in Azure. Choose it only when that much access is acceptable and you don't want an expiry date to keep track of.

Signing in with Microsoft Entra ID directly is not supported, but a SAS URL can be signed with it. See [When key access is turned off](#azure-blob-key-access).

#### Connecting with a SAS URL {#azure-blob-sas-url}

1. In the Azure portal, open your storage account's list of containers. On the container's row, open the **...** menu and select **Generate SAS**. Microsoft's article [Generate a shared access signature](https://learn.microsoft.com/en-us/azure/storage/blobs/blob-containers-portal#generate-a-shared-access-signature) shows each step.
2. Under **Permissions**, select what your automations need:

   | To | Permissions |
   | --- | --- |
   | Copy files from Azure | Read, List |
   | Move files from Azure | Read, List, Delete |
   | Copy or move files to Azure | Read, List, Write, Create |

3. Set the expiry date you want, as Azure fills in one that is only a short time away. Leave **Allowed IP addresses** blank. To limit addresses, use the [storage account's firewall](#azure-blob-firewall) instead.
4. Click **Generate SAS token and URL**, and copy the **Blob SAS URL**. Azure shows it only once.
5. In the SFTP To Go dashboard, go to **Settings → Connections & keys**, click **Add connection**, choose **Azure Blob Storage** and click **Next**.
6. Enter a `Name`, choose **SAS URL** and paste the whole URL into `SAS URL`. The storage account, cloud and container are read from it.

   ![The Add connection dialog for Azure Blob Storage with SAS URL chosen: the concealed SAS URL field, the permissions to select in Azure, and the optional Remote path field](../../static/img/connections-azure-blob-sas-url.png)

7. Click **Test and add**. The test checks that SFTP To Go can list the container. When the SAS URL is missing another permission, the automations that need it fail, and the run says so.

A SAS URL for the whole storage account works too, but it opens every container in the account. To create one, open the storage account in the Azure portal and select **Shared access signature** under **Security + networking**. Allow the **Blob** service, the **Container** and **Object** resource types, and the permissions in step 2, then copy the **Blob service SAS URL**. It names no container, so the dialog asks for one in `Container`.

A SAS URL for one file or folder, or on a custom domain, isn't accepted.

#### Connecting with an account key {#azure-blob-account-key}

* `Cloud`: **Azure**, **Azure Government** or **Azure China**.
* `Storage account name`: the account's name, without the rest of its address.
* `Container`: the container's name, without a path. To use one folder in it, enter the folder in `Remote path`.
* `Account key`: one of the two keys under **Access keys** in the Azure portal. Copy the key itself, not the connection string. Microsoft's article [View account access keys](https://learn.microsoft.com/en-us/azure/storage/common/storage-account-keys-manage#view-account-access-keys) shows where to find it.

![The Add connection dialog for Azure Blob Storage with Account key chosen: the Cloud, Storage account name, Container and Account key fields, and a warning that an account key opens the whole storage account](../../static/img/connections-azure-blob-account-key.png)

After you rotate a key in Azure, the connections that use it stop working, and so do those with a SAS URL signed with it. Edit each one and enter the new key or SAS URL.

#### When a SAS URL expires {#azure-blob-sas-expiry}

Transfers fail once the SAS URL expires. From 7 days before that, the connection shows a warning in the **Connections** list.

To replace the SAS URL, create a new one in Azure for the same container, edit the connection, paste it into `SAS URL` and click **Test and save**. Your automations need no change. If the old URL had already expired, check that the connection is [enabled](#enabling-disabling-and-deleting) and that its automations aren't [paused](./automations#when-an-automation-fails).

:::note
When a stored access policy in Azure sets the expiry date or the permissions, the SAS URL doesn't include them. The dashboard then can't show them, and can't warn you before an expiry date that the policy sets.
:::

#### When key access is turned off {#azure-blob-key-access}

A storage account can have key access turned off (**Allow storage account key access** in Azure). Azure then refuses its account keys, and SAS URLs signed with them.

Use a user delegation SAS instead, which is signed with Microsoft Entra ID: when you generate the SAS, choose **User delegation key** as the **Signing method**. The person who creates it needs an Azure role that gives access to the files, such as **Storage Blob Data Contributor** on the storage account, or **Storage Blob Data Reader** if you only copy files from Azure. The SAS URL never allows more than that person's own role does.

A user delegation SAS lasts 7 days at most, so replace it on the connection before each one expires. The connection shows the expiry warning all the time, because the warning starts 7 days before.

#### Allowing our IP addresses in Azure {#azure-blob-firewall}

When the storage account's firewall allows only selected networks, add every address of the region your SFTP To Go storage is in. [Allowing our IP addresses](./automations#allowing-our-ip-addresses) lists them by region.

In the Azure portal, open the storage account and select **Networking** under **Security + networking**. Under **Resource settings: Virtual networks, IP addresses, and exceptions**, select **View**, enter each address on its own, without `/32`, and click **Save**. Microsoft's article [Create an IP network rule for Azure Storage](https://learn.microsoft.com/en-us/azure/storage/common/storage-network-security-ip-address-range) shows the steps.

SFTP To Go connects over the internet from outside Azure, so these IP address rules are what lets it in. Virtual network rules and the exception for trusted Azure services don't apply to it. A storage account with public network access disabled can't be connected to.

#### Limits for Azure Blob Storage

* The [transfer limits](./automations#copy-or-move-to-a-connection) of automations apply.
* A file in the Archive tier can't be copied, moved or overwritten until you [rehydrate it](https://learn.microsoft.com/en-us/azure/storage/blobs/archive-rehydrate-overview) to another tier in Azure, which can take hours.
* A file protected by a retention policy or a legal hold can be copied from Azure, but not overwritten or deleted there. A **Move file or folder** action copies it, then fails because it can't delete the original. The file is then in both places, and the run says so.
* Unless the storage account has a hierarchical namespace, a folder in Azure exists only while there are files in it. After a move takes out the last file, the folder is gone, and an action that collects files from it fails until new files arrive.
* The `$web`, `$root` and `$logs` containers aren't supported.

### WebDAV {#webdav}

* `URL`: the WebDAV address, for example `https://cloud.example.com/remote.php/dav/files/you` for Nextcloud. It must be an `https://` address.
* `Server`: **Nextcloud**, **ownCloud**, or **Other** for any other WebDAV server.
* `Username` and `Password`.

:::note
A Nextcloud or ownCloud account with two-factor authentication needs an **app password** here, created under the account's security settings, rather than the account password.
:::

SharePoint is not supported through WebDAV.

### Box {#box}

Connect a Box account to send files to its folders, including folders shared with it, and collect files from them with [automations](./automations). You set it up by authorizing SFTP To Go to access the Box account.

Before you start, you need an SFTP To Go organization on a plan that includes connections ([plans and pricing](https://sftptogo.com/pricing)), and the Box account to connect.

1. In the SFTP To Go dashboard, go to **Settings → Connections & keys** and click **Add connection**.
2. Choose **Box** and click **Next**.
3. Enter a `Name` to recognize the connection by, such as `Finance Box`.
4. Click **Connect with Box**. Box opens in a new window.

   ![The Add connection dialog with Box chosen: a Name field holding Finance Box, a note saying that Box opens in a new window where you sign in and allow SFTP To Go to read and write files in your Box account, and the Connect with Box button](../../static/img/connections-box-add-dialog.png)

5. Sign in to Box with the account to connect, and allow SFTP To Go to read and write files in that Box account.
6. The Box window closes, and the connection is saved and tested. When the test passes, the dialog closes and the connection appears in the list named `Box ·` followed by the Box account's email address, such as `Box · jane.doe@example.com`.

If the test fails, the connection is still saved, and the dialog says what went wrong. If you decline at Box, or close the Box window before finishing, nothing is saved.

You can also add a Box connection from an automation action, the same as other types: choose **+ New connection…** in its connection list, then follow the steps from step 2. When the test passes, the dialog closes and the new connection is selected in the action. If the test fails, the connection is still saved and selected, and the dialog says what went wrong.

If your browser blocks the Box window, the dialog says so. Allow pop-ups for the dashboard and click **Try again**. Under **Settings → Connections & keys**, the dialog also offers **Continue in this tab**, to sign in to Box in the current tab and come back to the dashboard when you're done. It isn't offered from an automation, because it would leave the automation you're editing. While the Box window is open, **Open the window again** brings it to the front.

#### Paths and access

* In automation actions, the leading `/` of a path on a Box connection is the Box account's **All Files**. `/Finance/Inbound/` is the `Inbound` folder inside the `Finance` folder at the top of **All Files**. Folders shared with the account are found where they appear in its **All Files**.
* A Box connection has no remote path: it reaches everything its Box account can reach.

:::tip Connect with a dedicated Box user
Because a connection can reach everything its Box account can, connect with a Box user created for the purpose, such as `sftptogo@example.com`, rather than a person's own account. Share with that user only the folders your automations need, with the access they need: moving a file out of Box needs permission to delete it there.
:::

When your company's Box admin restricts third-party apps, Box says SFTP To Go is disabled by your Box administrator when you sign in. Ask your Box admin to make SFTP To Go available in the Box Admin Console, under **Integrations**. Box's article [Disabled by Administrator: Cannot Use Application](https://support.box.com/hc/en-us/articles/360044195053-Disabled-by-Administrator-Cannot-Use-Application) shows how.

#### Reconnecting to Box

Box can stop accepting a connection: for example, when SFTP To Go's access is removed from the Box account, or when the Box user is deactivated because they left the company. Automation runs that use the connection then fail and the connection is marked **Failing**, saying that Box rejected the connection's authorization or no longer accepts it.

To fix it, authorize SFTP To Go again from any of these:

* **Reconnect to Box** in the menu next to the connection. It is always there.
* **Reconnect** under **Box account** when you edit the connection.
* **Reconnect** next to the **Failing** badge, shown once Box no longer accepts the connection's authorization.

Sign in to Box in the window that opens and allow SFTP To Go access again. The same connection is updated and tested, so the automations that use it need no change. If you sign in as a different Box account, the connection uses that account from then on, so check that the folders your automations use are there. A disabled connection stays disabled after reconnecting; enable it to use it again.

Editing a Box connection changes its name only; its account changes by reconnecting. Its details show the Box account it uses, such as `Jane Doe (jane.doe@example.com)`.

Deleting a Box connection also removes SFTP To Go's access to the Box account.

#### How Box handles files

* Names in Box are not case-sensitive: `Report.csv` and `report.csv` are the same name, so two files whose names differ only in case can't be in the same Box folder.
* A file that a **Move file or folder** action takes out of Box goes to the Box trash, or is removed, as the Box account's settings say.
* The largest file Box accepts depends on the Box plan of the folder's owner. See Box's [maximum file size](https://support.box.com/hc/en-us/articles/360043697314-Understand-the-Maximum-File-Size-You-Can-Upload-to-Box). The [transfer limits](./automations#copy-or-move-to-a-connection) of automations apply as well.
* When Box limits how fast the account can make requests, the transfer is retried automatically.

## Testing a connection

Saving a connection tests it first: **Test and add**, or **Test and save** for an edit, connects to the server or storage, signs in with the details in the form, and lists the folder. If that passes, the connection is saved. If not, nothing is saved and it says what went wrong: the credentials were rejected, the host couldn't be reached, the certificate couldn't be verified, the bucket, container or folder doesn't exist, or the role couldn't be assumed.

An edit that changes only the name is saved without a test. When editing anything else, the test uses the stored credentials for anything you haven't retyped, so you don't have to re-enter a password to change the remote path.

If the server can't be reached yet, because it isn't set up or hasn't allowed our addresses, **Save anyway** saves the connection untested. An SFTP connection saved this way has no pinned host key until it is next tested, and until then any action that uses it fails, so test and save it once the server is reachable.

A test gives up after about 20 seconds, and each step of it (looking up the host, connecting, listing) after 10. A server that takes longer than that to answer is reported as unreachable.

For S3, "not allowed to list the bucket" after signing in successfully means the permissions policy, or the key policy for an encrypted bucket, is missing something. The message says which to check.

## Host keys

An SFTP server identifies itself with a host key. When a test of a new connection succeeds, the server's host key fingerprint is shown, and it is pinned when you save: from then on the connection only talks to a server presenting that key.

If the key ever changes, a test fails and shows both fingerprints: the one pinned, and the one the server now presents. A changed host key is what a server that has been rebuilt looks like, but it is also what someone intercepting the connection looks like, so check with whoever runs the server that the key really changed before trusting it. When you're sure, click **Trust the new host key**, then **Test and save**. That exact fingerprint is pinned, not whatever the server presents next, and the connection is enabled again if it had been disabled.

## Enabling, disabling and deleting

Use the menu next to a connection to:

* **Edit**: change its details or credentials. Credentials left blank keep what is stored. Opening a saved connection and clicking **Test connection** checks it again without saving anything.
* **Test**: check the connection as saved, without opening it. The result appears as a notification. A changed host key can't be trusted from here; open the connection to review it.
* **Disable**: take the connection out of service without deleting it. Any automation action that uses it fails until it is enabled again.
* **Delete**: remove the connection. Any automation action that references it will fail when it next runs, so update those actions first.

When automations use a connection, the list also shows what the last use found: **Failing**, with the reason, when the credentials were rejected, access was refused, the host couldn't be reached, its certificate couldn't be verified, the host key changed, or the storage account or container wasn't found. Fix the cause, test, and enable the connection again if it was disabled. Then check the automations that use it: one that failed ten times in a row was [paused](./automations#when-an-automation-fails) as well, and stays paused until you click **Resume**. The warning clears the next time an automation uses the connection successfully, or when a test of the connection as saved passes.

## Security

* Credentials are stored securely in a dedicated secrets store, **encrypted at rest** and **separately from your automations**.
* A password, private key, access key, account key or SAS URL is **never shown again** after it is saved, and never included in any API response. Only whether one is stored is reported.
* A connection that uses a role in your AWS account stores nothing secret at all.
* Connections can only reach public addresses. A server or endpoint on a private network can't be connected to.
* Connections always reach your servers from a fixed set of IP addresses: those of the region your storage is in. If a server only accepts connections from known addresses, add every one of [our addresses](./automations#allowing-our-ip-addresses) to its allowlist, or **all** of your storage region's addresses, never just one.
* Files sent to or fetched from a connection are transferred from the region your storage is in, directly to or from the server, without passing through any of our other regions.
* Adding, editing, deleting and testing a connection are recorded in your [audit logs](../security/audit-logs). Passwords, keys, SAS URLs and secrets are never logged.
