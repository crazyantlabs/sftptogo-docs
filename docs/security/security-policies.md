---
sidebar_label: 'Security policies'
title: 'Security policies'
description: 'The SSH algorithms and TLS cipher suites each SFTP To Go server accepts, the TLS versions for HTTPS, and how to check what your client negotiates.'
sidebar_position: 13
---
SFTP To Go servers accept a fixed set of SSH algorithms for SFTP and, where a server accepts FTPS, a fixed set of TLS cipher suites. Use this page to check whether your client can connect to a server, and whether its SFTP connection uses post-quantum key exchange. For the web portal, the dashboard, and the API, refer to [HTTPS](#https).

Each server runs one security policy, named by its date: 2025-03 or 2018-11. The policy fixes the algorithms the server accepts. The dashboard shows the security policy version on each server's row.

| | [Security policy 2025-03](#security-policy-2025-03) | [Security policy 2018-11](#security-policy-2018-11) |
| --- | --- | --- |
| Post-quantum key exchange (ML-KEM) for SFTP | Yes | No |
| ECDH and Diffie-Hellman key exchange for SFTP | Yes, with SHA-2 | Yes, with SHA-2 and SHA-1 |
| SHA-1 for key exchange, host keys and MACs (`diffie-hellman-group14-sha1`, `ssh-rsa` host key signatures, `hmac-sha1`) | Not accepted | Accepted |
| SHA-1 signatures from users' RSA keys (`ssh-rsa`) | Accepted | Accepted |
| ChaCha20-Poly1305 and UMAC | Not accepted | Accepted |
| FTPS: TLS version and cipher suites | TLS 1.2, ECDHE with RSA | TLS 1.2, ECDHE with RSA (the same suites) |
| Post-quantum key exchange for FTPS | No: it needs TLS 1.3, which the FTPS servers don't offer | No: it needs TLS 1.3, which the FTPS servers don't offer |

## Finding which server you connect to {#finding-your-server}

1. In the dashboard, click **Settings** and open **Network**.
2. In the **Servers** list, find the row with the hostname your client connects to. Your credentials show the same hostname as **Host** on the **Connection** card of their details page. Refer to [Credentials details](../getting-started/creating-and-modifying-users.md#credentials-details).
3. Read the row's **Security policy**. It shows the server's security policy version, which links to that version's section of this page. A **Post-quantum SFTP** tag marks the servers that offer post-quantum key exchange for SFTP.

   ![The Servers list in the Network section of organization settings, with two servers, their server IDs, hostnames, protocols, static IPs, and security policy versions 2018-11 and 2025-03, and the 2025-03 server's row expanded to show its details, SSH host keys, and security policy summary](../../static/img/organization-settings-network-servers.png)

4. Optional: click the row to expand the server's details, including a summary of its security policy. Refer to [Servers](../getting-started/organization-settings.md#servers).

## How a connection chooses its algorithms {#how-a-connection-chooses-its-algorithms}

SFTP runs over SSH. For each kind of algorithm, SSH uses the first one in your client's list that the server also accepts. The tables on this page list each algorithm in the server's order, but your client's order decides which one a connection uses.

On the SFTP and FTPS servers, post-quantum key exchange applies to SFTP only, on the servers with [security policy 2025-03](#security-policy-2025-03):

- A client that supports one of the ML-KEM hybrid algorithms, and prefers it, gets post-quantum key exchange.
- A client without ML-KEM support still connects, with ECDH or Diffie-Hellman, if it supports the SHA-2 algorithms the server lists.
- FTPS uses TLS, not SSH. Post-quantum key exchange in TLS needs TLS 1.3, and the FTPS servers use TLS 1.2 only, so an FTPS session never gets it.

## Security policy 2025-03 {#security-policy-2025-03}

Servers with this security policy offer three ML-KEM hybrid key exchange algorithms for SFTP. Each combines ML-KEM with an elliptic curve key exchange. They accept no SHA-1 algorithm for key exchange, the server's host key or message authentication. A user's RSA key can still sign in with SHA-1 (`ssh-rsa`).

### SSH algorithms for SFTP {#security-policy-2025-03-ssh}

| Key exchange | Type |
| --- | --- |
| `mlkem768x25519-sha256` | Post-quantum hybrid (ML-KEM-768 with X25519) |
| `mlkem768nistp256-sha256` | Post-quantum hybrid (ML-KEM-768 with NIST P-256) |
| `mlkem1024nistp384-sha384` | Post-quantum hybrid (ML-KEM-1024 with NIST P-384) |
| `ecdh-sha2-nistp256` | ECDH |
| `ecdh-sha2-nistp384` | ECDH |
| `ecdh-sha2-nistp521` | ECDH |
| `curve25519-sha256` | ECDH |
| `curve25519-sha256@libssh.org` | ECDH |
| `diffie-hellman-group18-sha512` | Diffie-Hellman |
| `diffie-hellman-group16-sha512` | Diffie-Hellman |
| `diffie-hellman-group-exchange-sha256` | Diffie-Hellman |

| Host key algorithm | Offered by |
| --- | --- |
| `rsa-sha2-512` | Every server |
| `rsa-sha2-256` | Every server |
| `ssh-ed25519` | Servers that have an Ed25519 host key |

To check the fingerprint of the host key your client receives, refer to [How to get my host key and fingerprint](../questions-and-answers/host-public-key-and-fingerprints.md).

| Cipher |
| --- |
| `aes128-gcm@openssh.com` |
| `aes256-gcm@openssh.com` |
| `aes128-ctr` |
| `aes256-ctr` |
| `aes192-ctr` |

| MAC |
| --- |
| `hmac-sha2-256-etm@openssh.com` |
| `hmac-sha2-512-etm@openssh.com` |

A client that offers only `ssh-rsa` host key signatures, only SHA-1 MACs, only `diffie-hellman-group14` key exchange, or only the ChaCha20-Poly1305 cipher can't connect to a server with this security policy.

### TLS cipher suites for FTPS {#security-policy-2025-03-tls}

Every server accepts FTPS. Refer to [Connect using FTPS](../how-to-connect/connect-using-ftps.md). For FTPS, the servers:

- Use TLS 1.2 only. They refuse TLS 1.1 and TLS 1.3.
- Present an RSA certificate, so a connection uses an ECDHE key exchange with RSA authentication.
- Accept the same cipher suites under security policies 2025-03 and 2018-11.

| Cipher suite |
| --- |
| `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` |
| `TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256` |
| `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` |
| `TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384` |

## Security policy 2018-11 {#security-policy-2018-11}

Servers with this security policy offer ECDH and Diffie-Hellman key exchange for SFTP, and no post-quantum key exchange. They also accept SHA-1 algorithms, ChaCha20-Poly1305, and UMAC, which some older clients need.

### SSH algorithms for SFTP {#security-policy-2018-11-ssh}

| Key exchange | Type |
| --- | --- |
| `curve25519-sha256` | ECDH |
| `curve25519-sha256@libssh.org` | ECDH |
| `ecdh-sha2-nistp256` | ECDH |
| `ecdh-sha2-nistp384` | ECDH |
| `ecdh-sha2-nistp521` | ECDH |
| `diffie-hellman-group-exchange-sha256` | Diffie-Hellman |
| `diffie-hellman-group16-sha512` | Diffie-Hellman |
| `diffie-hellman-group18-sha512` | Diffie-Hellman |
| `diffie-hellman-group14-sha256` | Diffie-Hellman |
| `diffie-hellman-group14-sha1` | Diffie-Hellman, with SHA-1 |

| Host key algorithm | Offered by |
| --- | --- |
| `rsa-sha2-512` | Every server |
| `rsa-sha2-256` | Every server |
| `ssh-rsa` | Every server (RSA signatures with SHA-1) |
| `ssh-ed25519` | Servers that have an Ed25519 host key |

To check the fingerprint of the host key your client receives, refer to [How to get my host key and fingerprint](../questions-and-answers/host-public-key-and-fingerprints.md).

| Cipher |
| --- |
| `chacha20-poly1305@openssh.com` |
| `aes128-ctr` |
| `aes192-ctr` |
| `aes256-ctr` |
| `aes128-gcm@openssh.com` |
| `aes256-gcm@openssh.com` |

| MAC |
| --- |
| `umac-64-etm@openssh.com` |
| `umac-128-etm@openssh.com` |
| `hmac-sha2-256-etm@openssh.com` |
| `hmac-sha2-512-etm@openssh.com` |
| `hmac-sha1-etm@openssh.com` |
| `umac-64@openssh.com` |
| `umac-128@openssh.com` |
| `hmac-sha2-256` |
| `hmac-sha2-512` |
| `hmac-sha1` |

### TLS cipher suites for FTPS {#security-policy-2018-11-tls}

Every server accepts FTPS. Refer to [Connect using FTPS](../how-to-connect/connect-using-ftps.md). For FTPS, the servers:

- Use TLS 1.2 only. They refuse TLS 1.1 and TLS 1.3.
- Present an RSA certificate, so a connection uses an ECDHE key exchange with RSA authentication.
- Accept the same cipher suites under security policies 2025-03 and 2018-11.

| Cipher suite |
| --- |
| `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` |
| `TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256` |
| `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` |
| `TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA384` |

## HTTPS: web portal, dashboard, and API {#https}

Clients connect to the [web portal](../how-to-connect/connect-web-portal.md), the dashboard, and the SFTP To Go API with TLS 1.3 or TLS 1.2. All three refuse TLS 1.1. The security policies on this page apply to SFTP and FTPS only.

| Endpoint | Hostname | TLS versions | Post-quantum key exchange |
| --- | --- | --- | --- |
| Web portal | `portal.sftptogo.com` | TLS 1.3, TLS 1.2 | Yes, with TLS 1.3 (`X25519MLKEM768`) |
| Dashboard | `sftptogo.com` | TLS 1.3, TLS 1.2 | Yes, with TLS 1.3 (`X25519MLKEM768`) |
| API | `api.sftptogo.com` | TLS 1.3, TLS 1.2 | Yes, with TLS 1.3 (`X25519MLKEM768`) |

- A browser or client that supports the `X25519MLKEM768` hybrid key exchange gets post-quantum key exchange with the web portal, the dashboard, and the API over TLS 1.3. A client without it connects with X25519 key exchange.
- Your [web portal domain](../getting-started/organization-settings.md#domains) is served the same way as `portal.sftptogo.com`.
- Files you upload or download in the web portal travel directly between your browser and Amazon S3 over HTTPS. Amazon S3 accepts TLS 1.3 with `X25519MLKEM768`, so a browser that supports it gets post-quantum key exchange for these transfers too.

## Checking what your client negotiates {#checking-what-your-client-negotiates}

With the OpenSSH client, print the algorithms a connection to your server uses. The client prints them before it authenticates, so the command needs no credentials.

1. Run this command, replacing `[hostname]` with your server's hostname. `BatchMode=yes` keeps the client from prompting for a password.

   ```shell
   ssh -vv -o BatchMode=yes [hostname] 2>&1 | grep "kex: "
   ```

2. Read the `kex: algorithm` line. It names the key exchange algorithm the connection uses:

   ```text
   debug1: kex: algorithm: curve25519-sha256
   debug1: kex: host key algorithm: rsa-sha2-512
   debug1: kex: server->client cipher: aes128-ctr MAC: hmac-sha2-256-etm@openssh.com compression: none
   debug1: kex: client->server cipher: aes128-ctr MAC: hmac-sha2-256-etm@openssh.com compression: none
   ```

   The connection uses post-quantum key exchange when the algorithm's name starts with `mlkem`. In this example, the client has no ML-KEM support, so the connection uses ECDH.

3. If the output is `kex: algorithm: (no match)`, your client and the server share no key exchange algorithm. Run the command without `| grep "kex: "` to read the full error. It lists the algorithms the server offers, for example `no matching key exchange method found. Their offer: ...`. The same error names the host key type, cipher, or MAC when that is the algorithm with no match.

To list the key exchange algorithms your OpenSSH client supports, run `ssh -Q kex`.

Other clients show the negotiated algorithms in their connection or debug log. Refer to your client's documentation.

## Client support for post-quantum key exchange {#client-support}

Your client must support at least one of the three ML-KEM hybrid algorithms to get post-quantum key exchange:

- **OpenSSH**: version 9.9 adds `mlkem768x25519-sha256`, and from version 10.0 the client uses it by default. Refer to the [OpenSSH 9.9](https://www.openssh.com/txt/release-9.9) and [OpenSSH 10.0](https://www.openssh.com/txt/release-10.0) release notes.
- **PuTTY**: version 0.83 adds support for ML-KEM. Refer to the [PuTTY change log](https://www.chiark.greenend.org.uk/~sgtatham/putty/changes.html).

For any other client or library, check its release notes for the algorithm names in the [security policy 2025-03 key exchange table](#security-policy-2025-03-ssh).
