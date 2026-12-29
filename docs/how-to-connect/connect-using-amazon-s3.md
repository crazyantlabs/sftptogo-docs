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

1. In the dashboard, click **Credentials** in the menu, then click the username of your default credentials, marked **Default**.
2. On the credentials details page, click **Connect** in the header.
3. In the **Connect** dialog, select the **Amazon S3** tab.
4. Copy each value into your Amazon S3 client with the copy button next to it:
   - **Bucket** and **Region**: where your storage is.
   - **Access key ID**.
   - **Secret access key**: hidden. The copy button copies it without showing it; the show button shows it.
   - **Endpoint**: the standard Amazon S3 endpoint of your bucket's region, such as `https://s3.eu-central-1.amazonaws.com`, for tools that ask for one.
5. Optional: under **Client instructions**, click **CLI**. It shows an **AWS CLI** command that lists your files, such as `aws s3 ls s3://bucket/ --region region`, with its own copy button. Run `aws configure` with the keys first.

   ![The Connect dialog on its Amazon S3 tab, with an example bucket, region and access key ID, the hidden secret access key, the endpoint, and Client instructions with CLI open on the AWS CLI command](../../static/img/connect-dialog-amazon-s3.png)

6. Click **Done**.

If your plan doesn't include Amazon S3, the **Amazon S3** tab is dimmed and offers an upgrade instead of the keys.

The same keys are in the **Amazon S3 Access** part of the **Connection** card on the credentials details page, where **Rotate credentials for Amazon S3** replaces them with new ones. Refer to [Credentials details](../getting-started/creating-and-modifying-users.md#credentials-details).

## Sending the details to someone else

Click **Copy instructions** at the bottom of the dialog. It copies the bucket, the region, the access key ID, the AWS CLI commands and a link to this page. It never includes the secret access key: send that separately.

## When the Amazon S3 tab shows no key that works

An orange warning triangle on the **Amazon S3** tab means there is no key to connect with right now:

- **These credentials have no Amazon S3 keys.**
- **This key is inactive, so it can't be used.** Rotate the keys to get an active one: on the credentials details page, click **Rotate credentials for Amazon S3** on the **Connection** card.

If the credentials have more than one key, the tab shows the one in use; **Amazon S3 Access**, on the **Connection** card of the credentials details page, lists them all.

Deactivating the credentials doesn't stop their Amazon S3 keys: they still work, and the tab says so.

:::tip
We recommend rotating the Amazon S3 credentials every 90 days at the minimum.
:::

## More examples

Find more examples in the [SFTP To Go guides](https://sftptogo.com/blog/guides/).
