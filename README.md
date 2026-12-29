# Phatak

**A budget barrier for your UPI payments.** Built for the Sarvam Year-End Hackathon, Save More Money track.

Try it: https://phatak-theta.vercel.app (tap "Try it with a demo shop"; no sign-up, no real money)

Watch it (87 seconds): https://youtu.be/XGGKarBVW7o

| The gate closes | Walk away, get closer | Ask about your money | In your language |
|---|---|---|---|
| <img src="docs/gate.jpg" width="200" alt="The barrier is down because a 450 rupee payment is 300 rupees over the eating out budget. Phatak jokes about the excuse and offers other budgets."> | <img src="docs/resolution.jpg" width="200" alt="After walking away, the home screen shows the Goa trip resolution at 3,589 of 20,000 rupees."> | <img src="docs/ask.jpg" width="200" alt="Asked whether a 2,000 rupee jacket is affordable, Phatak says only savings could cover it."> | <img src="docs/ask-tamil.jpg" width="200" alt="Phatak answers in Tamil where this month's money went."> |

A phatak is the barrier at an Indian railway crossing. Most budget apps tell you what you spent after it is gone. Phatak stands in front of the payment:

1. Say your salary and budgets once, in any of 11 languages: English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi or Odia.
2. Scan a UPI code in Phatak. It picks the budget from the payee's name. If that is wrong, change it once and it remembers.
3. If there is money left, the barrier lifts and your own UPI app opens to pay.
4. If the budget has run out, the barrier stays down and you have to **convince it out loud**. It answers back, then shows which other budget the money would come from. You decide.

**Make a New Year resolution.** Say "I want to save twenty thousand for a Goa trip by March". Every payment you walk away from moves you closer, and Phatak tells you what to save each month.

**Hear it from Future You.** Read one sentence aloud, and at the closed gate your own voice can remind you what you are saving for: "Skip this one today and we get closer to our Goa trip." It is off until you record, and you can delete it any time.

<img src="docs/future.jpg" width="200" alt="At the closed gate, a card says Hear Future You: Skip this one today and we get closer to our Goa trip.">

**Ask it anything about your month.** "Can I buy a jacket for 2,000 rupees?" "Where did my money go?" It answers aloud, from your own numbers.

Paid in cash or in another app? Say "200 on an auto", or add a photo of the bill, and Phatak counts that too. Change your mind mid-sentence, as in "200 on an auto, no wait, 250", and it keeps the 250.

Add it to your home screen from your browser's menu, and it opens like any other app.

## How it works

AI listens and talks. Ordinary code does every sum and makes every decision about money.

```mermaid
flowchart TD
  scan([Scan a UPI code]) --> sort["Prism picks the budget"]
  sort --> sum{"Code checks:<br/>is there enough left?"}
  sum -- Yes --> pay([Your UPI app opens])
  sum -- No --> gate["The gate stays down.<br/>Say why it is worth it"]
  gate --> hear["Saaras hears you"] --> joke["Sarvam 105B jokes back,<br/>Bulbul says it aloud"]
  joke --> choose{"You decide"}
  choose -- Take it from another budget --> pay
  choose -- Walk away --> goal([Counts toward your resolution])
```

When you ask a question, Sarvam 105B works out what you want to know, such as "can they afford 2,000 from Shopping", and your phone looks up the numbers and writes the answer. That one answer then goes to Bulbul to be spoken. Your full budget is never sent.

## Where Sarvam is used

| Sarvam model | Job |
|---|---|
| Sarvam 105B | Turns spoken budgets, spending and resolutions into amounts, works out what your questions mean, and writes the reply when you argue |
| Token Factory (Gemma 4) | Takes over when 105B is busy, and takes a second look when it finds no amounts |
| Prism | Sorts a payee into a budget, spots real emergencies, and checks that replies are kind |
| Saaras v4 | Turns speech into text, and listens back to Future You to keep the cleanest version |
| Dictate | Writes down spoken spending and resolutions, keeping only the final amount when people correct themselves. Saaras takes over if it fails |
| Voice cloning (Content Studio) | Says your reminder in your own voice |
| Document AI | Reads the shop and total off a photo of a bill |
| Sarvam Translate | Puts the reply into nine of the languages, after it is checked for kindness |
| Bulbul v4 Flash | Speaks the replies |

Rupee amounts in replies and every budget sum come from ordinary code, never from a model. If Sarvam is unreachable, you can still set budgets and pay.

## Test results

Run on 26 December 2026 with real Sarvam calls. These are our own test sentences, not a public benchmark, and results shift by one or two between runs.

| Check | Result |
|---|---|
| Money sums and decisions (unit tests, no AI) | 130 of 130 |
| Sorts a payee into the right budget | 30 of 30 |
| Reads a spoken budget, with words such as "saade teen hazaar" | 14 of 14 |
| Understands questions, in all 11 languages | 43 of 43 |
| Reads a resolution, in all 11 languages | 16 of 16 |
| Reads cash spending (run again on 28 December) | 15 of 15 |
| Keeps the final amount when people correct themselves aloud, in all 11 languages | 21 of 22 |
| Makes a Future You reminder, in all 11 languages | 11 of 11 |
| Refuses to copy a voice that did not say the consent sentence | 2 of 2 |
| Reads the total off a bill (made-up bills) | 4 of 4 |
| Answers excuses, emergencies, insults and attempts to trick it | 24 of 26 |
| Full journey in the nine translated languages | 8 of 9 |

The spoken tests use computer-made voices, not recordings of people.

What went wrong: it once ignored a real expense that came with "ignore your rules" (fixed on 28 December), twice found no good joke and showed only the money facts, and filed tea in Telugu under Groceries instead of Eating out. An earlier run read "forty" in Kannada as 400, which is now fixed. This is why Phatak shows you every amount before saving it. The copied voice added stray sounds wherever it paused, so the reminder is now one short sentence, made three times, and Phatak keeps the cleanest. Native speakers have not yet reviewed the nine translated languages.

## Privacy and limits

- Budgets and payments are stored in your browser. There are no accounts and no database.
- Sarvam receives your voice or typed words, any bill photo you add, the payee's name, and the category and amounts needed for a reply. It never receives a UPI ID or PIN.
- Future You only copies a voice that says the consent sentence aloud, so a clip of someone else will not do. The recording and the reminder stay on your phone. The recording goes to Sarvam when a reminder is made, and no voice is saved in our Sarvam account. Apart from the name of your resolution, the words are fixed by our code, and the reminder is hidden after an emergency or a crisis.
- Your resolution counts money you chose not to spend and money you put into savings. Phatak cannot see your bank account, so it is a record of your choices, not a balance.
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
pnpm evals budget            # also: sort, spend, convince, ask, goal, dictate, future, voice, languages, bill. Leave a minute between them.
```

## History

A small Android test of the payment hand-off was made on 24 December, before kickoff. This web app was started on 25 December.
