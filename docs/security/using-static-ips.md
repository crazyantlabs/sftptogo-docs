---
sidebar_label: 'Using Static IPs'
title: 'Using Static IPs'
sidebar_position: 12
---
SFTP To Go's hostnames are mapped to static IPs to allow customers the option to add outbound network rules to their local infrastructure. Keep in mind that some legacy systems require an IP address (instead of a hostname) to connect to an SFTP server.

To find your host's underlying IP addresses, open the credentials details page of any set of credentials and click **Connect**. On the **SFTP** or **FTPS** tab, click **View server details**. The **Server details** dialog lists the host's IP addresses. Your organization's servers and their static IPs are also listed in **Settings**, under **Network**. Refer to [Servers](../getting-started/organization-settings.md#servers).