---
sidebar_label: 'Connect using Amazon S3'
title: 'Connect using Amazon S3'
sidebar_position: 3
---
Developers and tools that use the Amazon S3 API, such as the AWS CLI, reach your SFTP To Go storage with Amazon S3 access keys. Only your organization's default credentials have them. The **Amazon S3** tab of their **Connect** dialog gives you the bucket, region and keys.

:::info
Amazon S3 APIs are only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing).
:::

## Getting the access details

1. In the dashboard, click **Credentials** in the menu.
2. On the row of your default credentials, marked **(default)**, open the **...** menu and select **Connect**. Or expand the credentials and click **Connect** next to **SFTP / FTPS / Web portal Access**.
3. In the **Connect** dialog, select the **Amazon S3** tab.
4. Copy each value into your Amazon S3 client with the copy button next to it:
   - **Bucket** and **Region**: where your storage is.
   - **Access key ID**.
   - **Secret access key**: hidden until you click the show button.
   - **AWS CLI**: a command that lists your files, such as `aws s3 ls s3://bucket/ --region region`. Run `aws configure` with the keys first.

   ![The Connect dialog on its Amazon S3 tab, with an example bucket, region and access key ID, the secret access key shown masked, the AWS CLI command and the Code snippets link](../../static/img/connect-dialog-amazon-s3.png)

5. Click **Done**.

**Code snippets**, under the AWS CLI line, opens code examples that use these credentials.

If your plan doesn't include Amazon S3, the **Amazon S3** tab is dimmed and offers an upgrade instead of the keys.

## Sending the details to someone else

Click **Copy instructions** at the bottom of the dialog. It copies the bucket, the region, the access key ID, the AWS CLI commands and a link to this page. It never includes the secret access key: send that separately.

## When the Amazon S3 tab shows no key that works

An orange warning triangle on the **Amazon S3** tab means there is no key to connect with right now:

- **These credentials have no Amazon S3 keys.**
- **This key is inactive, so it can't be used.** Rotate the keys in the credentials' **Amazon S3 Access** section to get an active one.

If the credentials have more than one key, the tab shows the one in use; the **Amazon S3 Access** section of the credentials lists them all.

Deactivating the credentials doesn't stop their Amazon S3 keys: they still work, and the tab says so.

:::tip
We recommend rotating the Amazon S3 credentials every 90 days at the minimum.
:::

## More examples

Find more examples in the [SFTP To Go guides](https://sftptogo.com/blog/guides/).
