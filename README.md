# Phatak

**A budget barrier for your UPI payments.** Built for the Sarvam Year-End Hackathon, Save More Money track.

Try it: https://phatak-theta.vercel.app (tap "Try it with a demo shop"; no sign-up, no real money)

A phatak is the barrier at an Indian railway crossing. Most budget apps tell you what you spent after it is gone. Phatak stands in front of the payment:

1. Say your salary and budgets once, in any of 11 languages: English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi or Odia.
2. Scan a UPI code in Phatak. It picks the budget from the payee's name. If that is wrong, change it once and it remembers.
3. If there is money left, the barrier lifts and your own UPI app opens to pay.
4. If the budget has run out, the barrier stays down and you have to **convince it out loud**. It answers back, then shows which other budget the money would come from. You decide.

Paid in cash or in another app? Say "200 on an auto", or add a photo of the bill, and Phatak counts that too.

## Where Sarvam is used

| Sarvam model | Job |
|---|---|
| Sarvam 105B | Turns spoken budgets and spending into amounts, and writes the reply when you argue |
| Token Factory (Gemma 4) | Takes over when 105B is busy, and takes a second look when it finds no amounts |
| Prism | Sorts a payee into a budget, spots real emergencies, and checks that replies are kind |
| Saaras v4 | Turns speech into text |
| Document AI | Reads the shop and total off a photo of a bill |
| Sarvam Translate | Puts the reply into nine of the languages, after it is checked for kindness |
| Bulbul v4 Flash | Speaks the replies |

Rupee amounts in replies and every budget sum come from ordinary code, never from a model. If Sarvam is unreachable, you can still set budgets and pay.

## Privacy and limits

- Budgets and payments are stored in your browser. There are no accounts and no database.
- Sarvam receives your voice or typed words, any bill photo you add, the payee's name, and the category and amounts needed for a reply. It never receives a UPI ID or PIN.
- Phatak never moves money. It hands your payment app a QR picture, and you approve the payment there.
- A web page cannot see whether a payment worked, so Phatak asks you.
- It is a promise you make to yourself. You can still pay outside Phatak.

## Run it

You need Node 24, pnpm and a [Sarvam API key](https://dashboard.sarvam.ai).

```bash
pnpm install
cp .env.example .env.local   # then put your key in it
pnpm dev
```

## Checks

```bash
pnpm test && pnpm lint && pnpm build
pnpm start -p 3101 &
pnpm evals budget            # also: sort, spend, convince, voice, languages, bill. Leave a minute between them.
```

## History

A small Android test of the payment hand-off was made on 24 December, before kickoff. This web app was started on 25 December.
