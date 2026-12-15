---
sidebar_label: 'Email notifications'
title: 'Setting up email notification'
sidebar_position: 4
---
:::warning
Email notifications on this page are sent by webhooks, which are deprecated. To get an email when files are uploaded, downloaded or deleted, [create an automation](./automations.md#creating-an-automation) with a [Send email](./automations.md#send-email) action. Existing email webhooks keep working, and you can [migrate one to an automation](./using-webhook-notifications-to-trigger-processes.md#migrating-a-webhook-to-an-automation).
:::


SFTP To Go's email notifications alert you when files are uploaded, downloaded or deleted. You can choose to receive notifications for all activities across your entire storage, or customize them to focus on specific files, paths, types, or even based on who performed the action.

**Webhooks** appears in the dashboard menu only for organizations that already have a webhook. To add an email webhook, click **Webhooks** from the menu, and then click the `Add webhook` button.

In the dialog that opens, fill out the following:

* Nickname (optional) - a descriptive name for this notification.
* Endpoint  
  * Type - select <b>email</b>.  
  * Enter a single email address.
* Topics - select the types of notifications you want to be informed about. You must include at least one topic.
* Filter (optional) - apply filtering rules to trigger notifications that meet the specified criteria, i.e. have (or don't have) certain properties.

Finish by clicking `Add webhook`.

### Filtering Email notifications

With filters, you can specify conditions that must be met for SFTP To Go to trigger events. This allows you to create customized rules for triggering email notifications, based on specific criteria.

Filters use the AND operator to combine filtering rules. This means that all specified conditions must be met in order for the webhook to be triggered. Each rule consists of three elements: field, operator, and value.

#### Fields

The following fields can be used in a filter:

* **Path**: The path to the file that triggered the event.
* **Actor ID**: The identifier of the actor - the user that initiated the action that triggered the event. This can be the user ID in case of an SFTP/FTPS operation or the IAM access key in case of an S3 operation.
* **Actor Type**: The type of the actor - "User" for SFTP/FTPS operations or "IAM" for S3 operations.

#### Operators

The following operators can be used in a filter:

* **Is**: Checks if the field and value match exactly (e.g. Actor Type Is User).
* **Is not**: Checks if the field and value don't match (e.g. Actor Type Is not IAM).
* **Contains**: Checks if the field contains the value (e.g. Path Contains user).
* **Doesn't contain**: Checks if the field does not contain the value (e.g. Path Doesn't contain user).
* **Starts with**: Checks if the field starts with the value (e.g. Path Starts with /user).
* **Ends with**: Checks if the field ends with the value (e.g. Path Ends with mary).
* **Matches**: Checks if the field matches the regular expression in the value (e.g. Path Matches (mila|mary|greg)).

By using filters, you can create powerful rules for triggering email notifications based on specific criteria.
