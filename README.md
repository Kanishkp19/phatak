# Phatak

A budget barrier for your UPI payments, being built for the Sarvam Year-End Hackathon (Save More Money track).

Phatak checks your budget before you pay. If there is money left, the barrier lifts. If a category has run out, it will ask you to make your case aloud, in English or Hindi, using Sarvam AI.

**Working today:** scan a UPI QR code, set an amount, and send it to a payment app as a QR picture.
**Not built yet:** budgets, voice and all Sarvam AI features.

## Run it
You need Node 24 and pnpm.

```bash
pnpm install
pnpm dev
```

## Checks
```bash
pnpm test && pnpm lint && pnpm build
```

## Good to know
- Phatak never sees your UPI PIN and does not move money. Your payment app does that.
- QR codes are read on your device and are not uploaded.
- A web page cannot confirm that a payment succeeded.
- A small Android payment test was made on 24 December, before kickoff. This web app was started on 25 December.
