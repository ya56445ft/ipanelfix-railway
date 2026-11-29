# Xray iOS Panel — Starter

A JavaScript/Express dashboard starter with a responsive iOS-inspired UI, PostgreSQL connectivity, and a protocol inventory.

## Included
- Express API and static dashboard
- PostgreSQL connection check
- Protocol catalog: VLESS, VMess, Trojan, Shadowsocks, SOCKS5, HTTP, WS, XHTTP, HTTPUpgrade, gRPC
- Example port labels (not active listeners)
- Dockerfile and Railway configuration
- Initial SQL schema

## Run locally
1. Install Node.js 20+.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to a PostgreSQL connection string.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000`.

## Railway deployment
1. Push this folder to a Git repository.
2. Create a Railway project and deploy the repository.
3. Add a PostgreSQL service.
4. Add the PostgreSQL `DATABASE_URL` reference to the web service.
5. Deploy and open the generated public domain.

The health endpoint is `/api/health`.

## Important scope and networking notes
This ZIP is the **dashboard/API starter**, not a production Xray proxy server. The protocol cards and ports are an inventory only; they do not create active Xray listeners or generate client configurations yet. `xray/config.example.json` is a harmless empty template.

Railway's normal public HTTP domain does not automatically expose ten independent TCP ports. Before implementing live inbound listeners, confirm the platform's current TCP Proxy capabilities, port mapping, and service networking constraints. A separate network node may be required for the Xray data plane.

Before production use, add administrator authentication, CSRF protection where applicable, rate limiting, audit logs, secrets management, database migrations, and strict validation. Do not expose an unauthenticated admin panel to the public internet.
