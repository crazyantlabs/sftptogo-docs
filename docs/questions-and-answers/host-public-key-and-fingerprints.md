---
sidebar_label: 'How to get my host key and fingerprint'
title: 'How to get my host key and fingerprint'
sidebar_position: 6
---
An SSH host key identifies the SFTP To Go server your SFTP client connects to. Get your server's host key fingerprints from the dashboard, and compare them with the fingerprint your client shows before you trust the server.

Host keys are for SFTP. FTPS presents a TLS certificate, not a host key.

## Getting the fingerprints from the dashboard {#dashboard}

1. In the dashboard, click **Settings** and open **Network**.
2. In the [**Servers**](../getting-started/organization-settings.md#servers) list, find the row with the hostname your client connects to, and click the row to expand its details.

   ![The Servers list in the Network section of organization settings, with two servers, their server IDs, hostnames, protocols, static IPs, and security policy versions 2018-11 and 2025-03, the second tagged Post-quantum SFTP](../../static/img/organization-settings-network-servers.png)

3. In the server's details, read **SSH host keys**. It lists each host key's type, for example RSA or ED25519, and its SHA256 fingerprint. Click a fingerprint to copy it.

   ![A server's expanded details with its server ID, hostname, protocols, static IP addresses, SSH host keys with their RSA and ED25519 fingerprints, and its security policy 2025-03 with the Post-quantum SFTP tag and a summary](../../static/img/organization-settings-network-server-details.png)

To open the same details from a set of credentials, expand the credentials in the **Credentials** list and click **view server details** next to the host. The **Server details** dialog that opens shows the host's IP addresses and the server's SSH host keys.

Host keys belong to a server, so two servers can have different fingerprints. A custom domain presents the host keys of the server it points to.

## Comparing with what your client shows {#comparing}

The first time an SFTP client connects to a hostname, it shows the server's host key fingerprint and asks whether to trust it. The OpenSSH client asks like this:

```text
The authenticity of host '[hostname]' can't be established.
RSA key fingerprint is SHA256:[fingerprint].
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

1. Compare the fingerprint your client shows with the fingerprint of the same key type in the dashboard.
2. If they match, accept the key. Your client stores it and checks it on every later connection.
3. If they don't match, don't accept the key and don't enter your password.

A server can have more than one host key, and your client shows one of them. Which one depends on the host key algorithms your client prefers. Refer to [Security policies](../security/security-policies.md) for the host key algorithms each server offers.

### What a mismatch means {#mismatch}

A fingerprint that matches none of the server's host keys means your client reached a different server than the one you looked up. Check these first:

- The hostname in your client is the hostname of the row you opened in the **Servers** list.
- If you connect through a custom domain, you compared with the server the domain points to. A domain that now points to another server presents that server's host keys, and a client that stored the earlier key warns that the host key changed.

If the hostname and server are correct and the fingerprints still differ, the connection is possibly being intercepted on the way to the server. Don't connect, and contact SFTP To Go support.

## Cross-checking with `ssh-keyscan` {#ssh-keyscan}

`ssh-keyscan` reads the host keys from the server itself, over your network. Use it as a second, independent check against the dashboard, not as the only source: it reports whatever server your network reaches.

To get your server's host public keys, replace `[hostname]` with your hostname and run this command:

```shell
ssh-keyscan [hostname]
```

To get their fingerprints, replace `[hostname]` with your hostname and run this command:

```shell
ssh-keyscan [hostname] | ssh-keygen -lf -
```

The output has one line for each host key, with its size, SHA256 fingerprint, hostname, and type:

```text
3072 SHA256:[fingerprint] [hostname] (RSA)
```

Each fingerprint matches the fingerprint of the same type in the dashboard.
