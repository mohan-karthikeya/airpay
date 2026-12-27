# AirPay

Pay from an Android phone with no internet. The payment travels over Bluetooth to
a nearby phone that is online, which submits it to the blockchain.

> **Built on [NONET](https://github.com/team-somehow/nonet) by [team-somehow](https://github.com/team-somehow).**
> The original idea, the app's design and much of the wallet code are theirs.
> AirPay is a modified fork by [Mohan Karthikeya](https://github.com/mohan-karthikeya)
> ([all changes](https://github.com/team-somehow/nonet/compare/main...mohan-karthikeya:main)).

**It works:** a Samsung A35 in airplane mode paid through a Redmi Note 14 5G, and
the payment was on Flow testnet about 22 seconds after signing.
[View the transaction](https://evm-testnet.flowscan.io/tx/0x71e7c191d4297af0e656dce0ffccdb279f42e55184f3bf1308f3cf0398ae632b).

This is a test project. Its token has no real value, so never use real money with it.

## How it works

1. The paying phone signs a payment while offline.
2. It broadcasts the payment over Bluetooth in 13 small packets.
3. Nearby phones check the signature and pass the payment on.
4. A phone with internet submits it and pays the network fee from its own wallet.
5. A receipt travels back over Bluetooth. It could be faked, so the paying phone
   shows **Reported, not verified**.
6. Once online, the paying phone finds the payment on the blockchain itself and
   shows **Confirmed**.

## What is different from NONET

| | NONET | AirPay |
|---|---|---|
| Bluetooth packets for one payment | 93 | 13 |
| Payment status | Trusts the receipt, and invents a transaction hash if none comes back | Confirmed only after checking the blockchain |
| Network fees | A shared key built into the app | The online phone's own wallet |
| Copied payment codes | A stranger can block a payment by using its nonce first | Nonces are tracked per sender |
| Relaying | Messages never expire | Expiry, hop limit and memory limits |

Design and measurements: [mesh protocol](nonet-app-node/lib/mesh/README.md) and
[test token](token/README.md).

## Known limits

- One earlier payment reached the online phone but was never submitted. The cause
  is not known. The MESH tab now shows the reason when this happens.
- Relaying through three or more phones has been simulated, not tested on phones.
- Wallet keys are stored unencrypted on the phone.
- Payments are signed, not encrypted, so nearby phones can read them.
- Closing the app loses a payment's status.
- Android only, because iPhones cannot broadcast this kind of Bluetooth data.

## Try it

You need two Android phones. Download `airpay-apk` from the latest green run in the
**Actions** tab (sign in to GitHub first), install it on both, and allow the
permissions. To make payments that are confirmed, set up your own test token by
following [token/README.md](token/README.md).

## Development

Needs Node 24.2 or newer. Building the app yourself also needs Android Studio.
Expo Go will not work, because the app uses its own Bluetooth code.

```bash
cd nonet-app-node
npm ci
npm test                  # protocol and payment tests
npm run bench:mesh        # compare with the original encoding
npx expo run:android      # build and run on a connected phone
```

In `token/`, `npm ci && npm test` runs full payments on a local blockchain.

| Folder | Contents |
|---|---|
| `nonet-app-node/lib/mesh` | Bluetooth mesh protocol |
| `nonet-app-node/lib/payments` | Signing, submitting and checking payments |
| `nonet-app-node/app` | App screens |
| `contracts` | Token contracts: AirPay's `MeshTestToken.sol` and the originals |
| `token` | Test token setup and full payment tests |
| `scripts`, `WHITEPAPER.md` and the other white papers | From the original project |

Some folders, and the app's internal ID, keep the NONET name so that updates install
over earlier versions without losing wallets.

## License

The original repository shows an MIT badge but has no license file. Ask team-somehow
before reusing their code.
