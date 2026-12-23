# 🦥 Not Eligible ($NOT)

> All humans are eligible.

Open-source code for [noteligible.vip](https://noteligible.vip), the website of the $NOT meme coin on Base. $NOT carries no promise of value, and nothing here is financial advice.

## Features
- Wallet connection: EIP-6963, injected wallets and WalletConnect.
- Verification signature (no gas and no permissions over your funds).
- $NOT claim from the Airdrop contract: you pay a fixed amount of ETH plus gas.
- Referral system and reward collection. A referrer other than your own wallet is required.
- Stats, recent activity and address lookup, all read from the blockchain.
- Shareable card for X, 3D coin, responsive menu and visual effects.

## Contracts (Base, Chain ID 8453)
| Contract | Address |
|---|---|
| $NOT token | `0xd4cfd1fe8a5504d71f1ec283502f1b558c11b44d` |
| Airdrop | `0x5eec75060130ff46905b69a0d6dea83fcc389ecc` |

This repository contains the website only. The contract code can be viewed on BaseScan.

## Structure
```
index.html          Page and metadata
css/styles.css      Styles
js/polyfills.js     WalletConnect compatibility
js/app.js           Wallet, contracts, card, activity and links
js/effects.js       Animations
js/menu.js          Mobile menu
assets/             Logo and coin
favicon.png, apple-touch-icon.png, og-image.png
CNAME               GitHub Pages domain
```

## Run locally
There is no build step and there are no dependencies to install:
```bash
python3 -m http.server 8080
```
Open http://localhost:8080. Do not open it as `file://`.

## Deploy
GitHub Pages: **Settings → Pages → Deploy from a branch → main / (root)**. Turn on **Enforce HTTPS**.

## Configuration
`CFG`, at the top of `js/app.js`, sets the network, contracts, RPC endpoints and WalletConnect projectId. The projectId is public: if you fork the project, use your own, and restrict the official one to `noteligible.vip` in the Reown dashboard.

## External services
ethers 6.13.4 and WalletConnect 2.17.0 (jsDelivr, with esm.sh as a WalletConnect fallback), Google Fonts, public Base RPCs, Multicall3 and Blockscout.

## Security
- We will never ask for your seed phrase or private key.
- Review every transaction in your wallet before signing.
- The owner of the Airdrop contract can withdraw the accumulated ETH and transfer or renounce ownership.
- To report a bug, contact [@Noteligiblevip](https://x.com/Noteligiblevip). Do not include sensitive data in public issues.

## License
[MIT](LICENSE). If you fork the project, do not impersonate the official one or use its domain or social accounts.
