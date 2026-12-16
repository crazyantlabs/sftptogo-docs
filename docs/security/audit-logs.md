---
sidebar_label: 'Audit Logs'
title: 'Audit Logs'
sidebar_position: 40
---

SFTP To Go's audit logs keep track of all the activities happening in your storage. Every time a user logs in, uploads, downloads or deletes a file, or logs out (or fails to do any of these actions), an event is added to the audit log to take note of who did what, and when. Since there are multiple protocols and methods to connect to your SFTP To Go storage (SFTP, FTPS, web portal), the events may contain slightly different information for each protocol used. The audit logs can help you understand what happened to a certain file or what a certain user was up to.

:::info
Logs are retained for a certain period, depending on your organization's subscription plan.
:::

To inspect your audit logs, open **Settings** in the dashboard menu and go to [**Audit logs**](../getting-started/organization-settings#audit-logs). The section lists the entries, latest first, in your timezone. Use the filters above the table (**Username**, **Principal ID**, **Session ID**, **IP address**, **Type** and **Timestamp**) to narrow them down. Click an entry to expand its details.

![The Audit logs section of organization settings, with the filters above the table of audit log entries](../../static/img/organization-settings-audit-logs.png)

To see the audit logs of one set of credentials or one share link, open the **...** menu on its row in **Credentials** or **Share links** and select **View audit logs**. The **Audit logs** section opens filtered to it.

:::tip
In an expanded entry, click the **Username**, **Principal ID** or **Session ID** value to filter the list by it.
:::

## Exporting Audit Logs {#export}

To export audit logs to your SFTP To Go storage, open **Settings** in the dashboard menu, go to [**Audit logs**](../getting-started/organization-settings#audit-logs), and find **Export audit logs** below the table. Choose the time range you want and click Export to CSV to generate the files. Note that the time range is based on your local time.

The audit data will be saved as CSV files under the /audit-logs folder in your storage, where you can access, download, or process them as needed. You will get an email notification when the process is complete. 

To automate exports and processing, use SFTP To Go’s APIs to trigger audit log exports programmatically. You can also set up an [automation](../automation/automations.md) to notify your system whenever a new file is uploaded to the /audit-logs/ folder, allowing you to kick off downstream processing or archiving workflows.

CSV file structure:

| Property	| Description|
|--|--|
|Id|	ID of the event|
|Timestamp (UTC) |	Time and date at which the event took place  (UTC)|
|Type|	Name of the specific event — see [Event types](#event-types) below|
|Principal ID|	ID of the principal responsible for the event|
|Principal Type|	Type of the principal responsible for the event. e.g. `user`, `share-link`, `admin`, `automation` (an automation of yours, identified by its id), `system` (SFTP To Go itself), `iam` (a direct S3 request made with IAM credentials)|
|Username|	Username of the principal responsible for the event|
|Session ID|	ID of the event session|
|IP Address|	IP address of the event actor|
|Location	| Details about the country and city of the event actor|
|Client |	Details about the application, operating system, vendor, and/or browser version of the event actor|
|Data	| JSON object of the event data|


If you need to inspect S3 access logs (for direct S3 access), please reach out to our support and we'll provide you with the logs you need. Note that automations and webhooks trigger for activities performed by direct S3 requests as well.

## Event types {#event-types}

Every event carries a principal type identifying who or what caused it. Activity on your storage is recorded with the `user` or `share-link` principal of whoever performed it. Actions performed by organization admins in the dashboard are recorded with the `admin` principal — the Username column shows the admin's email, and the event's `Data` includes an `Actor` object with the admin's ID, name, and email, so the actor is identified even in exported or streamed events. Work an automation performs carries the `automation` principal, and events recorded by the platform itself (e.g., a delivery failure) use the `system` principal.

| Area | Types |
|--|--|
| File activity | `file.created`, `file.deleted`, `file.downloaded`, `file.access-denied` |
| User access | `user.login`, `user.login-failed`, `user.logout`, `user.access-denied`, `user.access-expired`, `user.password-updated`, `user.password-reset-email-sent`, `user.issued-password-created` and `user.issued-password-revoked` (a short-lived password generated, or revoked on the web portal or replaced by a newer one at the organization's limit; refer to [short-lived passwords](sso-for-credentials.md#short-lived-passwords)). `user.sso-linked` (a person completed an SSO link for credentials). A `user.login` from an SSO sign-in has `Method` `sso` in its `Data`. A `user.login` over SFTP or FTPS made with a short-lived password is recorded as a password sign-in |
| Share link access | `share-link.access`, `share-link.access-failed`, `share-link.access-expired`, `share-link.access-limit-reached`, `share-link.reported` |
| Organization | `organization.updated` |
| Team members | `organization.member.invited`, `organization.member.joined` (invitation accepted), `organization.member.role.updated`, `organization.member.removed`, `organization.member.left`. Member events include the affected member's name and email |
| Credential management | `user.created`, `user.updated`, `user.deleted`, `user.activated`, `user.deactivated`, `user.password.updated` (rotated by an admin — recorded alongside the credentials' own `user.password-updated`), `user.aws-credentials.rotated`, `user.ssh-public-key.added`, `user.ssh-public-key.removed`, `user.mfa-factor.added`, `user.mfa-factor.updated`, `user.mfa-factor.removed`, `user.sso.added` (an SSO link generated with **Set up SSO** or **Regenerate SSO link**; the link itself is never recorded), `user.sso.removed`, `credentials-sso.setup` (the identity provider setup started or updated), `credentials-sso.disabled` (SSO for credentials disabled). Short-lived passwords ended by removing SSO, deleting credentials or turning SSO off aren't recorded one by one: `user.sso.removed` lists the short-lived passwords it ended, and `credentials-sso.disabled` counts the credentials unlinked and the short-lived passwords ended. Passwords that expire aren't recorded: each one's expiry is in its `user.issued-password-created` event. A password itself is never recorded |
| Share links and web portal | `share-link.created`, `share-link.updated`, `share-link.deleted`, `organization.portal-link.activated` and `organization.portal-link.deactivated` (web portal turned on or off) |
| Webhooks | `webhook.created`, `webhook.updated`, `webhook.deleted`, `webhook.paused` (by an admin, or automatically after consecutive delivery failures), `webhook.resumed`, `webhook.tested`, `webhook.secret.rotated`, `webhook.delivery.resent`, `webhook.delivery.failed`, `webhook.migrated` (a webhook was [migrated to an automation](../automation/using-webhook-notifications-to-trigger-processes.md#migrating-a-webhook-to-an-automation); one event covers both the new automation and the paused webhook, with no separate `automation.created` or `webhook.paused`) |
| Domains | `domain.created`, `domain.updated`, `domain.deleted` |
| Audit logs | `audit-logs.export-requested` (the `Data` includes the requested `StartDate` and `EndDate`), `audit-logs.export-uploaded`, `audit-logs.streaming-destination.created`, `audit-logs.streaming-destination.updated`, `audit-logs.streaming-destination.deleted`, `audit-logs.streaming-destination.failed` |
| Connections | `connection.created`, `connection.updated`, `connection.deleted`, `connection.tested` (every test, whether or not it passed; the `Data` records the type, the server, bucket or container, the outcome and, for SFTP, the host key fingerprint, never the folder listing). The created, updated and deleted events also record, for an SFTP connection that signs in with a key, the fingerprint of that key as `KeyFingerprint`. `connection.disabled` is recorded when a connection is taken out of service after ten failed uses in a row or a changed host key; it names the automation that hit the failure, and its `Data` includes the `Reason` and the number of consecutive failures. Passwords, keys, SAS URLs and secrets are never included |
| Automations | See [Automation events](#automations) below |

### Change tracking on update events

Events that modify an existing object — `organization.updated`, `user.updated`, `share-link.updated`, `webhook.updated`, `connection.updated`, `organization.member.role.updated`, and `audit-logs.streaming-destination.updated` — record a `Changes` object in their `Data`, listing each property that actually changed with its previous (`From`) and new (`To`) values:

```json
{
  "Changes": {
    "Alias": { "From": "old-alias", "To": "new-alias" },
    "Settings.Network.InboundRules": { "From": [], "To": [{ "Cidr": "10.0.0.0/8" }] }
  }
}
```

:::note
Secret values are never stored in audit logs. When a secret-bearing property changes — a share link password, a webhook signing secret, or an authorization header — the change is recorded with `[REDACTED]` in place of the value.
:::

## Automation events {#automations}

[Automations](../automation/automations) record both the changes admins make to them and the work they perform on your files.

Administrative events are attributed to the admin who made the change:

| Type | Description |
|--|--|
|`automation.created`| An automation was created |
|`automation.updated`| An automation was updated |
|`automation.deleted`| An automation was deleted |
|`automation.resumed`| An automation was resumed |
|`automation.paused`| An automation was paused by an admin. The same type is also recorded when SFTP To Go pauses one automatically — see [Automatic pauses](#automatic-pause) below, which carry the `system` principal instead |
|`automation.execution.rerun`| An admin re-ran a past execution. The `Data` object's `Id` is the source execution and `NewExecutionId` is the execution the rerun created |
|`automation.execution.manual-run`| An admin ran an automation on demand against a file they chose. The `Data` object's `AutomationId` is the automation and `NewExecutionId` is the execution it created |
|`automation.secret.rotated`| An admin rotated the automation's webhook signing secret. The `Data` object's `Id` is the automation |

The remaining events aren't recorded by an admin. Those an automation causes carry the principal type `automation`, with the automation's id as the principal id — not the admin who created it. That is deliberately distinct from `system`, which is SFTP To Go's own work, so you can filter your automations apart from the platform:

| Type | Description |
|--|--|
|`automation.action.executed`| An automation action ran — any action, including the notification ones. The `Data` object's `Id` is the execution, plus the `AutomationId`, `ActionId` and `ActionType`, and for actions that act on a file the `SourcePath` and `DestinationPath` involved. A PGP action also records the key it used as `PgpKeyName` and `PgpKeyKeyId` (its OpenPGP key id), plus the internal `PgpKeyId` |
|`automation.action.failed`| An automation action failed. Recorded even when the automation is set to continue past the failure, in which case the execution itself may still succeed. The `Data` object carries the execution `Id`, `AutomationId`, `ActionId`, `ActionType`, the `Error`, any `SourcePath` / `DestinationPath` involved, and for a PGP action the key it used (`PgpKeyName`, `PgpKeyKeyId`, `PgpKeyId`) |
|`automation.execution.failed`| An automation execution failed. The `Data` object's `Id` is the execution, plus the `AutomationId`, the `TriggerType` that started it (`event`, `schedule`, `manual` or `rerun`), and the `Error` reported by the failing action. `Path` is present only when the execution was started by a file event, and names that file — a scheduled execution has no triggering file, so the field is absent. Treat it as optional |

:::note
Automations act on your files using SFTP To Go's own credentials, so the resulting `file.created` and `file.deleted` events are attributed to the `system` principal — **not** `automation`, even though the automation's own events are. The file event can't tell which automation wrote the file, or that an automation wrote it at all. Every automation action does record an `automation.action.executed` event, though — use it to trace a file back to the automation and execution responsible for it, and to see that a notification step ran.
:::

### Automatic pauses {#automatic-pause}

SFTP To Go pauses an automation that fails repeatedly, so a misconfigured one doesn't keep failing on every file. That records the same `automation.paused` type as an admin pausing it by hand, but with the `system` principal rather than `admin` — nobody performed it.

The two are told apart by the principal, and by the `Data` object: an automatic pause carries a `Reason` of `consecutive-execution-failures` and a `ConsecutiveFailuresCount`, neither of which is present when an admin pauses one.

| Paused by | Principal Type | Principal ID | `Data.Reason` |
|--|--|--|--|
| An admin | `admin` | The admin's account | absent |
| SFTP To Go | `system` | The service | `consecutive-execution-failures` |

## Streaming audit logs {#stream}

:::info
Streaming audit logs is only available with certain plans. Read more about our different plans [here](https://sftptogo.com/pricing).
:::

In addition to inspecting audit logs in the dashboard or exporting them to your storage, you can stream events in near real-time to a SIEM (Security Information and Event Management) or observability platform of your choice. This lets you correlate SFTP To Go activity with the rest of your security telemetry, set up alerts, and meet compliance requirements that mandate centralized log retention.

Each streamed event mirrors the structure of the [CSV export](#export) above and is delivered as it happens, so you can react to suspicious activity (e.g., failed logins, access from unexpected locations, mass downloads) without waiting for a scheduled export.

:::note
Unlike the CSV export — where `Data` is stringified to fit a CSV cell — the streaming payload keeps `Data` as a nested JSON object so your SIEM can index and search its fields directly.
:::

### Supported destinations

| Destination | Description |
|--|--|
| **Amazon EventBridge** | Stream events to an EventBridge event bus in your AWS account. From there you can fan out to Lambda, Kinesis Data Firehose, S3, CloudWatch, or any other EventBridge target. |
| **CrowdStrike Falcon Next-Gen SIEM** _(Beta)_ | Stream events to a CrowdStrike Falcon Next-Gen SIEM HEC / HTTP Event Connector. |
| **Datadog** | Stream events to Datadog Logs via the HTTP intake. Choose your Datadog site (US1, US3, US5, EU, GovCloud, AP1) when you configure the destination. |
| **Microsoft Sentinel** _(Beta)_ | Stream events to a Log Analytics workspace via the [Azure Monitor Logs Ingestion API](https://learn.microsoft.com/azure/azure-monitor/logs/logs-ingestion-api-overview). Azure public cloud only. |
| **Splunk Cloud** _(Beta)_ | Stream events to a Splunk HTTP Event Collector (HEC) endpoint. |
| **Sumo Logic** | Stream events to a Sumo Logic HTTP Logs source using the **Auth Header** flow. |
| **Webhook** | Stream events to a custom HTTPS endpoint as JSON. Useful for sending events to your own service, internal SIEM, or any platform that accepts authenticated webhook deliveries. |

### Add a streaming destination

1. Open **Settings** in the dashboard menu, go to [**Audit logs**](../getting-started/organization-settings#audit-logs), and find **Stream audit logs** below the table.
2. Click **Add destination**.
3. Pick a destination type and click **Next**.
4. Enter a **Destination name** (used to identify the destination in the dashboard) and the provider-specific configuration:
   - **Amazon EventBridge** — provide the **AWS account ID** that owns the event bus, the **Region**, and the **Event bus name**. After you save the destination, SFTP To Go shows the **resource policy** you need to attach to your event bus's **Permissions** tab. See [Amazon EventBridge destination](#amazon-eventbridge-destination) below for details.
   - **CrowdStrike Falcon Next-Gen SIEM** — provide the **API URL** and the **API key** of your HEC / HTTP Event Connector. We send a test event to the connector to confirm the key is accepted before we save the destination. See [CrowdStrike Falcon Next-Gen SIEM destination](#crowdstrike-falcon-next-gen-siem-destination) below for setup details.
   - **Datadog** — pick your **Datadog site** and paste a Datadog **API key**. We probe the [Datadog validate endpoint](https://docs.datadoghq.com/api/latest/authentication/) to confirm the key is valid before we save the destination.
   - **Microsoft Sentinel** — provide your **Data collection endpoint URL**, **DCR immutable ID**, **Stream name**, **Tenant ID**, **Client ID**, and **Client secret**. We acquire an Azure AD access token and POST a validation event to the data collection rule to confirm everything is wired correctly before saving. See [Microsoft Sentinel destination](#microsoft-sentinel-destination) below for setup details.
   - **Splunk Cloud** — provide your **HEC endpoint** (must start with `https://`) and a **HEC token**. We probe the collector to confirm the token is accepted before we save the destination. See [Splunk Cloud destination](#splunk-cloud-destination) below for details.
   - **Sumo Logic** — provide your **HTTP source URL** (the unique URL Sumo Logic generates for the source) and the **Authentication token** from the source's **Auth Header** option. We probe the source to confirm the token is accepted before we save the destination. See [Sumo Logic destination](#sumo-logic-destination) below for details.
   - **Webhook** — provide an HTTPS **Endpoint** and the **Authorization header name** + **value** to authenticate the requests. See [Webhook destination](#webhook-destination) below for details.
5. Click **Add destination** to save.

If the credentials don't validate, the destination won't be saved and you'll see an error explaining what went wrong. The destination starts in the **Active** state, and you can pause or resume it any time from the actions menu.

### Manage destinations

You can configure multiple destinations and stream the same events to all of them. From the destinations table's actions menu (the **⋯** button on each row) you can:

- **Edit destination** — change the name, rotate credentials, or switch the state between **Active** and **Paused**.
- **Pause destination** — stop delivering new events to this destination without removing it. The action is only shown when the destination is **Active**.
- **Resume destination** — resume deliveries to a paused destination. The action is only shown when the destination is **Paused**.
- **Delete destination** — stop streaming and remove all related resources.

:::note
Pausing a destination stops the flow of new events but keeps the configuration around so you can resume it later without re-entering credentials.
:::

### Delivery health and failure alerts

Every destination is monitored for delivery failures. If new audit log events stop being accepted by the receiving endpoint — invalid credentials, a 4xx/5xx from the receiver, a missing EventBridge resource policy, etc. — SFTP To Go retries with exponential backoff up to a 24-hour window. If the retries are exhausted, the destination is marked as **Delivery failing**.

When a destination flips from healthy to failing:

- A **Delivery failing** badge appears next to the destination in the table. Hover the badge to see the error code, sanitized error message, and the time of the last failure.
- An **email alert is sent to all organization owners** who have **Security notifications** turned on in their [account settings](../getting-started/account-settings#notifications). Only owners receive it, and individual owners can opt out if they prefer to monitor the dashboard instead.
- An **audit log entry of type `audit-logs.streaming-destination.failed`** is recorded with the system principal. The event's data includes the destination ID, destination name, provider, error code, and error message — useful for compliance review or post-mortem.

The alert fires only once per healthy-to-failing transition, not on every retry, so a steady-state failure doesn't spam owners. To clear the alert, fix the underlying issue on the receiving side; once a delivery succeeds the badge stops updating, and a future transition will fire a fresh notification.

### Amazon EventBridge destination

An Amazon EventBridge destination delivers events to an event bus in your AWS account. SFTP To Go uses a shared service IAM role on our side, and authorization is granted by a **resource-based policy** that you attach to your event bus — no IAM role creation or trust policies needed on your end.

**Setup**

1. Pick or create the EventBridge bus that should receive events in your AWS account.
2. In SFTP To Go, start adding a destination of type **Amazon EventBridge** with your AWS **account ID**, the bus **region**, and the **event bus name** (leave blank for the `default` bus). As you fill the form, SFTP To Go renders a ready-to-paste **resource policy** prefilled with our service role ARN, your account ID, your region, and your bus name.
3. In the AWS console, open your event bus → **Permissions** tab → paste the policy.
4. Save the destination in SFTP To Go.

**What the policy grants**

The policy lets SFTP To Go's service role call `events:PutEvents` on your specific event bus, only when the call originates from our AWS account (`aws:SourceAccount` condition guards against confused-deputy attacks). It does not grant any other permissions.

**Event shape**

Each delivered event carries `detail-type: "Audit Log"`, and its `source` is `sftptogo`. The event detail mirrors the structure of the [CSV export](#export) above.

A delivered event looks like this on the bus:

```json
{
  "version": "0",
  "id": "9a1c8fcf-7a01-4c4d-b8aa-1bc8b3d2c3d1",
  "detail-type": "Audit Log",
  "source": "sftptogo",
  "account": "123456789012",
  "time": "2026-06-25T10:30:00Z",
  "region": "us-east-1",
  "resources": [],
  "detail": {
    "Id": "00000000-0000-0000-0000-000000000000",
    "Type": "user.login",
    "PrincipalId": "alice",
    "PrincipalType": "user",
    "UserName": "alice",
    "SessionId": "session-id",
    "OriginalIpAddress": "203.0.113.42",
    "Geo": "San Francisco, California, US",
    "UserAgent": "Chrome - macOS 14.5.0",
    "Timestamp": 1782556800000,
    "Data": { /* event-specific fields */ }
  }
}
```

**Writing EventBridge rules**

To target SFTP To Go audit log events, write a rule with this event pattern:

```json
{
  "source": ["sftptogo"],
  "detail-type": ["Audit Log"]
}
```

To narrow further by event type — for example, only failed logins and explicit access-denied events — match nested fields in `detail`:

```json
{
  "source": ["sftptogo"],
  "detail-type": ["Audit Log"],
  "detail": {
    "Type": ["user.login-failed", "user.access-denied"]
  }
}
```

Any field in the [delivered event detail](#amazon-eventbridge-destination) can be used in the event pattern. See [Amazon EventBridge event patterns](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-patterns.html) for the full filter syntax (prefix, anything-but, numeric matching, etc.).

**Validation**

We don't probe the event bus before saving the destination — there's no cross-account API to test the resource policy against. If the policy is missing or wrong, the destination's row in the dashboard shows a **Delivery failing** badge once the first event fails to deliver, with the underlying error code and message in the tooltip. The signal is updated as new failures occur, so once the policy is fixed and events start flowing again you can verify that the badge stops updating.

### Datadog destination

A Datadog destination delivers events to your Datadog org via the [Datadog Logs HTTP intake](https://docs.datadoghq.com/api/latest/logs/), authenticated with a Datadog **API key**. We probe the [Datadog validate endpoint](https://docs.datadoghq.com/api/latest/authentication/) with the key before we save the destination.

**Request shape**

`POST https://http-intake.logs.<your-site>/api/v2/logs`

```
Content-Type: application/json
DD-API-KEY: <your-API-key>
```

Each request body is one event wrapped in the Datadog ingest envelope:

```json
{
  "message": { /* the audit log event */ },
  "ddsource": "sftptogo",
  "service": "audit-logs",
  "ddtags": "org:<your-organization-id>"
}
```

In Datadog Logs Explorer you can filter on `source:sftptogo`, `service:audit-logs`, or `org:<id>`. The `message` field carries the audit log object whose shape mirrors the [CSV export](#export) above.

### Splunk Cloud destination

:::info
This destination is currently in **Beta**. The integration is functional but hasn't been validated end-to-end against a customer environment yet — please report any issues to support.
:::

A Splunk Cloud destination delivers events to a [Splunk HTTP Event Collector (HEC)](https://help.splunk.com/en/splunk-enterprise/leverage-rest-apis/rest-api-reference/10.4/input-endpoints/input-endpoint-descriptions) endpoint, authenticated with a HEC token.

**Request shape**

`POST <your-HEC-endpoint>/services/collector/event`

```
Content-Type: application/json
Authorization: Splunk <your-HEC-token>
```

Each request body is one event wrapped in the Splunk HEC envelope:

```json
{
  "event": { /* the audit log event */ },
  "source": "sftptogo",
  "time": 1716897600.5
}
```

The `time` field is the event's timestamp in Unix-seconds-with-fractional-milliseconds (`<sec>.<ms>`) — the default format Splunk HEC expects. Splunk indexes each event at this time, preserving sub-second precision.

### Sumo Logic destination

A Sumo Logic destination delivers events to a [Sumo Logic HTTP Logs source](https://www.sumologic.com/help/docs/send-data/hosted-collectors/http-source/logs-metrics/) using the **Auth Header** flow — the URL identifies the source, and the authentication token is sent as a separate header on every request. We probe the source with the token before we save the destination.

**Setup**

1. In Sumo Logic, create an **HTTP Logs and Metrics** source on a hosted collector.
2. Enable the **Auth Header** option on the source. Sumo Logic generates an authentication token; copy it.
3. Copy the source's **URL**.
4. In SFTP To Go, paste the **HTTP source URL** and the **Authentication token** into the Sumo Logic destination form.

**Request shape**

`POST <your-source-URL>`

```
Content-Type: application/json
X-Sumo-Token: <your-Auth-Header-token>
```

Each request body is one event wrapped in:

```json
{
  "message": { /* the audit log event */ },
  "source": "sftptogo",
  "service": "audit-logs",
  "host": "<your-organization-id>"
}
```

### Microsoft Sentinel destination

:::info
This destination is currently in **Beta**. The integration is functional but hasn't been validated end-to-end against a customer environment yet — please report any issues to support.
:::

A Microsoft Sentinel destination delivers events to a [Log Analytics workspace](https://learn.microsoft.com/azure/azure-monitor/logs/log-analytics-workspace-overview) via the [Azure Monitor Logs Ingestion API](https://learn.microsoft.com/azure/azure-monitor/logs/logs-ingestion-api-overview), authenticated with an OAuth 2.0 client credentials flow against Microsoft Entra ID. The events land in a [custom table](https://learn.microsoft.com/azure/azure-monitor/logs/create-custom-table) that you create in your workspace, where they're available to Microsoft Sentinel for queries, analytics rules, and workbooks.

:::info
SFTP To Go supports Azure public cloud only. Microsoft Azure operated by 21Vianet and Azure US Government clouds are not supported.
:::

**Setup**

You need to provision a few Azure resources before adding the destination in SFTP To Go. The steps below describe the minimum setup.

1. **Create a custom table in your Log Analytics workspace.** Open your workspace → **Tables** → **Create** → **New custom log (DCR-based)**. Use a table name ending in `_CL` (e.g., `SftptogoAuditLog_CL`). The Azure portal flow will guide you through creating a data collection rule (DCR) and a data collection endpoint (DCE) at the same time. When asked for sample data, paste a single event like:

   ```json
   [
     {
       "TimeGenerated": "2026-06-24T10:30:00.000Z",
       "Source": "sftptogo",
       "Service": "audit-logs",
       "EventType": "user.login",
       "OrganizationId": "00000000-0000-0000-0000-000000000000",
       "Data": {
         "Id": "00000000-0000-0000-0000-000000000000",
         "Type": "user.login",
         "PrincipalId": "user-id",
         "PrincipalType": "user",
         "Username": "alice",
         "SessionId": "session-id",
         "IpAddress": "203.0.113.42",
         "Timestamp": 1782556800000,
         "Data": {}
       }
     }
   ]
   ```

   This tells Sentinel the incoming stream has six columns: `TimeGenerated` (datetime), `Source` (string), `Service` (string), `EventType` (string), `OrganizationId` (string), and `Data` (dynamic). The first five are hoisted top-level so you can write KQL filters like `EventType == "user.login"` without descending into `Data`.

2. **Register a Microsoft Entra application.** In the Azure portal, go to **Microsoft Entra ID** → **App registrations** → **New registration**. Note down the **Application (client) ID** and the **Directory (tenant) ID** from the app's Overview page.

3. **Create a client secret.** On the app, open **Certificates & secrets** → **New client secret**. Copy the secret **Value** (not the Secret ID) — it's only shown once.

4. **Grant the app the `Monitoring Metrics Publisher` role on the DCR.** Open **Monitor** → **Data collection rules** → your DCR → **Access control (IAM)** → **Add role assignment** → **Monitoring Metrics Publisher** → assign to the Entra application from step 2.

5. **Collect the ingestion endpoint and DCR immutable ID.** Open your DCR → **JSON view** (set API version to the latest). Copy:
   - `properties.endpoints.logsIngestion` — this is the **Data collection endpoint URL** (looks like `https://<name>.<region>.ingest.monitor.azure.com`).
   - `properties.immutableId` — this is the **DCR immutable ID** (looks like `dcr-` followed by a 32-character hex string).

6. **Note the stream name.** On the DCR, open **Data sources** → look for the stream declaration (e.g., `Custom-SFTPToGoAuditLog`). This is the **Stream name**.

7. **In SFTP To Go**, paste all six values into the Microsoft Sentinel destination form.

**Request shape**

`POST {Data collection endpoint URL}/dataCollectionRules/{DCR immutable ID}/streams/{Stream name}?api-version=2023-01-01`

```
Content-Type: application/json
Authorization: Bearer <Azure AD access token>
```

Each request body is a single-element JSON array:

```json
[
  {
    "TimeGenerated": "2026-06-24T10:30:00.000Z",
    "Source": "sftptogo",
    "Service": "audit-logs",
    "EventType": "user.login",
    "OrganizationId": "<your-organization-id>",
    "Data": { /* the audit log event */ }
  }
]
```

The audit log object whose shape mirrors the [CSV export](#export) above is delivered under the `Data` column. `TimeGenerated` is the canonical timestamp column Sentinel uses for time-range filtering, while `Source`, `Service`, `EventType`, and `OrganizationId` are hoisted top-level so common KQL queries (e.g., `EventType == "user.login-failed"`) don't need to descend into the nested payload.

**Authentication**

SFTP To Go uses the OAuth 2.0 client credentials flow against Microsoft Entra ID:

`POST https://login.microsoftonline.com/{Tenant ID}/oauth2/v2.0/token`

```
Content-Type: application/x-www-form-urlencoded
```

```
grant_type=client_credentials
&client_id=<Client ID>
&client_secret=<Client secret>
&scope=https://monitor.azure.com/.default
```

Tokens are cached and refreshed automatically. The **Client secret** is stored in AWS Secrets Manager and never returned through the API or UI after it's saved.

**Validation**

Before saving the destination, we exchange your credentials for an access token and POST a single validation event to the DCR ingestion endpoint. If anything is misconfigured — Entra app credentials rejected, missing role assignment, wrong DCR ID, wrong stream name, or stream schema mismatch — the save is rejected with an error explaining what went wrong.

### CrowdStrike Falcon Next-Gen SIEM destination {#crowdstrike-falcon-next-gen-siem-destination}

:::info
This destination is currently in **Beta**. The integration is functional but hasn't been validated end-to-end against a customer environment yet — please report any issues to support.
:::

A CrowdStrike Falcon Next-Gen SIEM destination delivers events to a [HEC / HTTP Event Connector](https://developer.crowdstrike.com/ngsiem/data-ingestion/) in your Falcon console, authenticated with the connector's API key.

**Setup**

1. In the Falcon console, go to **Next-Gen SIEM** > **Data ingestion** > **Data connectors**. Menu names vary between console versions (some show **Data onboarding** instead of **Data ingestion**).
2. Click **Add data connector**, select **HEC / HTTP Event Connector**, and click **Configure**.
3. Enter a name for the connector and select a parser. We recommend creating a custom parser for SFTP To Go events. See the sample parser below.
4. Save the connector. On the connector's page, copy the **API key** right away (the Falcon console shows it only once; if you missed it, generate a new one) and the **API URL**.
5. In SFTP To Go, paste the **API URL** and the **API key** into the CrowdStrike Falcon Next-Gen SIEM destination form. Paste the API URL as the console shows it, with or without the trailing `/raw`.
6. Save the destination, then search Next-Gen SIEM for the test event (`Type="audit-logs-streaming.validation"`). Check that its fields, such as `Type`, are extracted and that its time matches when you saved the destination. If they aren't, adjust the connector's parser.
7. Make sure the destination is **Active**, upload a test file to your storage, and search Next-Gen SIEM for its `file.created` event. Check that `Data.Path` shows the file's path and that the event's time matches the upload.

:::note
Saving the destination sends one test event to the connector, so it appears in Next-Gen SIEM. Its `Type` is `audit-logs-streaming.validation`, so you can filter it out of your searches.
:::

**Request shape**

`POST <your-API-URL>`

SFTP To Go removes a trailing `/raw` from the API URL, since it sends structured events, and drops any trailing slash, query string or fragment. If the API URL has no path, events are sent to `/services/collector`.

```
Content-Type: application/json
Authorization: Bearer <your-API-key>
```

Each request body is one event wrapped in the HEC envelope:

```json
{
  "event": { /* the audit log event */ },
  "time": 1716897600.5,
  "source": "sftptogo"
}
```

The `event` field carries the audit log object whose shape mirrors the [CSV export](#export) above, with `Data` as a nested JSON object, plus a `TimestampSeconds` field. Its `Timestamp` is an ISO 8601 string in UTC (for example, `2024-05-28T12:00:00.500Z`). The `time` field and `TimestampSeconds` are the same moment in Unix seconds with fractional milliseconds.

**Sample parser**

The following parser is a starting point you can adapt, for example to map fields to your own schema. It reads the audit log event's JSON fields and sets `@timestamp` from its `Timestamp`:

```
parseJson()
| parseTimestamp(field=Timestamp)
```

- [`parseJson()`](https://library.humio.com/crowdstrike-query-language/functions-parsejson.html) parses the event into fields such as `Type`, `UserName`, `OriginalIpAddress` and `Data.Path`.
- [`parseTimestamp()`](https://library.humio.com/crowdstrike-query-language/functions-parsetimestamp.html) reads `Timestamp` in its default ISO 8601 format and sets `@timestamp`.

**Troubleshooting**

- **Unable to validate credentials** (or **Unable to validate destination credentials** when you edit a destination) — the connector rejected the test event. Check that you copied the whole API key, and that it belongs to the connector whose API URL you entered: each API key works only with its own connector. Also check that you copied the whole API URL, since a wrong path is rejected the same way. If you lost the key, generate a new one for the connector.
- **API URL must be a valid CrowdStrike URL** — the API URL must start with `https://` and be on `crowdstrike.com`. Copy it from the connector's page in the Falcon console.
- **API key can't be longer than 505 characters** — the API key can only contain printable ASCII characters other than colons. Copy the key again, without spaces or line breaks around it.
- **Changing the API URL** — when you edit the destination to point it at a different connector, enter that connector's API key too. You can keep the stored key when you only change the destination name or state.

### Webhook destination

A Webhook destination sends events as authenticated HTTPS `POST` requests to an endpoint you control.

**Request shape**

`POST <your-endpoint>`

```
Content-Type: application/json
<your-Authorization-header-name>: <your-Authorization-header-value>
```

Each request body is one event wrapped in:

```json
{
  "Event": { /* the audit log event */ },
  "Source": "sftptogo",
  "Service": "audit-logs"
}
```

:::warning
Your endpoint must return a response within **5 seconds**. Requests that take longer are treated as failures and retried. Make sure your handler returns `2xx` immediately and processes the event asynchronously if needed.
:::

**Authentication**

You provide a header name and value that we attach to every request. The most common combinations:

- `Authorization` + `Bearer <token>` for OAuth/JWT-style bearer tokens
- `Authorization` + `Basic <base64>` for HTTP Basic auth
- `X-API-Key` + `<key>` for endpoints that expect an API-key header

The header value is stored in AWS Secrets Manager and never returned through the API or UI after it's saved.

**Validating the endpoint**

Before saving the destination, we send a ping `POST` to the endpoint using the configured authentication. The endpoint must respond with a `2xx` status code for the destination to be saved.

