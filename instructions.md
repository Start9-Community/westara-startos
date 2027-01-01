# Westara

## Documentation

- [Configuration reference](https://github.com/westara/westara/blob/main/docs/configuration.md) — what each optional feature does and which services it contacts.

## What you get on StartOS

The **Web Interface** is where you keep your books: accounts, budgets, holdings and reports. There is no sign-up page. You create every login with an action in StartOS, and Westara sends no email.

## Getting set up

1. Start Westara and wait for **Web Interface** to turn green. The first start takes a little longer while the database is prepared.
2. Run **Create Admin Account**. Enter your email, currency and time zone, and save the password it shows.
3. Open the **Web Interface** and sign in. You can change your password in Westara's settings, and turn on two-factor authentication there.
4. Add your first account, or import a file from your bank or broker.

## Using Westara

### Sharing with your household

Run **Add Household Member** for each person, up to six in a household including you. Give them the password it shows. Members can edit, admins can also manage the household, and viewers can only look.

**Create Admin Account** always starts a separate household. Use it again only for someone whose finances you don't share.

### Managing logins

- **List Accounts** shows every login, whether it is disabled, and whether it uses two-factor authentication.
- **Reset Account Password** gives an account a new password when it is forgotten. It can also turn off two-factor authentication for someone who lost their authenticator app and recovery codes.
- **Disable or Enable Account** stops a login without deleting its data, and brings it back later. Keep at least one owner or admin enabled in each household.

### Choosing an address

Westara opens at any of the server's `https://` addresses. **Set Primary URL** picks the one it uses in links it creates, such as a TradingView webhook. If an `http://` address, such as a `.onion` one, sends you back to the login page after sign-in, select that address with **Set Primary URL**.

### What leaves your server

Westara stores your books on your server. When a feature contacts an outside service, that service can see the request and your server's outbound IP address:

- **New passwords:** when you set or change a password, Westara checks it against Have I Been Pwned. Only the first 5 characters of the password's SHA-1 hash are sent. The check can be turned off with `HIBP_BREACH_CHECK=off`, which the package does not set.
- **Prices and exchange rates:** Yahoo Finance, CoinGecko and the European Central Bank see the securities, coins and currencies you track. OpenFIGI sees securities you add by ISIN or WKN.
- **Bitcoin (BTC) wallets you watch:** mempool.space sees every address it looks up, or blockstream.info or mempool.emzy.de when it doesn't answer. For an extended public key, Westara sends the addresses it scans, including unused ones, not the key itself. You can enter another explorer when you add the wallet, including one on your own network; that explorer is then used alone.
- **Bitcoin XBT wallets you watch:** xbt.westara.io, run by Westara's developers, sees the addresses, or mempool.guide or mempool.kilombino.com when it doesn't answer. Prices come from xbt.live.
- **Built-in AI:** this self-hosted install has no built-in AI.

If you publish Westara through a tunnel to keep your home IP private, send its outbound traffic through that tunnel too. If you use the tunnel for another reason, there is nothing to change.

## Limitations

Direct connections to eToro and Interactive Brokers, and the connector for outside AI apps, are not available on StartOS. Import your broker's files instead.
