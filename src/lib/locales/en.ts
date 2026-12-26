/** English is the source. scripts/translate.mjs turns it into the .json files here. */
export const en = {
  /** What the screens say. */
  strings: {
    tagline: "Set your limits. I'll hold the gate.",
    setupHelp: "Say your salary and where it goes each month.",
    setupExample: "\"Salary 40,000. Rent 12,000, groceries 6,000, eating out 5,000 and 3,000 for a Goa trip.\"",
    speak: "Speak", stop: "Done speaking", listening: "Listening. {n} seconds left", hearing: "Writing down what you said", thinking: "Thinking",
    typeInstead: "Type instead", typeHere: "Type it here", send: "Send", fillMyself: "Fill it in myself", tryDemo: "Try it with a demo shop",
    micBlocked: "The microphone did not open. Allow it for this site, or type instead.",
    notHeard: "I did not catch that. Try again, or type instead.",
    aiDown: "I could not reach Sarvam. Check your internet and try again.",
    noAmounts: "I did not find any amounts. Try again, or fill it in yourself.",
    confirmTitle: "Is this right?", confirmHelp: "Fix anything that looks wrong. Leave a box empty to skip it.",
    income: "Monthly income", unassigned: "{n} not given to any budget", overIncome: "Your budgets add up to {n} more than your income.",
    badAmount: "Enter a number such as 5000.", needOne: "Set at least one budget.", save: "Save my budget", back: "Back",
    leftThisMonth: "left this month", daysLeft: "{n} days to go", lastDay: "Last day of the month",
    scanToPay: "Scan to pay", editBudget: "Edit budget", history: "This month", rowLeft: "{left} left of {limit}", rowOver: "{over} over",
    rowNone: "No budget set", waiting: "Did {amount} to {payee} go through?",
    demoBanner: "Demo. Nothing here is real money.", leaveDemo: "Leave demo", demoPick: "Pick a demo shop", demoShare: "In real use, your payment app opens here.",
    scan: "Scan QR code", stopCamera: "Stop camera", pickPicture: "Choose a QR picture", cameraLabel: "Camera view. Point it at the QR code.",
    cameraBlocked: "The camera did not open. Allow it for this site, or choose a QR picture.",
    noCode: "I could not find a QR code in that picture. Crop it closer to the code.", badPicture: "I could not open that picture. Try a screenshot.",
    notUpi: "That is not a UPI payment code. Scan the code a shop or friend uses to receive money.",
    paying: "Paying", noName: "Name not given", amount: "Amount in rupees", whichBudget: "Which budget?", sorting: "Working out the budget", pickedByAi: "Picked by AI from the name", sameAsLast: "Same as last time", pickedByYou: "You picked this", change: "Change", pickMyself: "Pick it myself", pickRight: "Pick the right one. I'll remember it for next time.",
    pickOne: "The name does not say what this is. Pick a budget and I'll remember it.", check: "Check my budget", signed: "This code is signed, so your payment app may refuse an added amount.",
    goTitle: "Go ahead", goLeft: "{left} will be left in {name}.", goMoved: "{amount} is coming from {name}.", goOver: "{name} will be {over} over. Some things matter more.",
    payNow: "Pay with your UPI app", payHelp: "Choose Google Pay or another UPI app. Check the name and amount there before entering your PIN.",
    noShare: "This browser cannot share pictures. Open Phatak in Chrome on your phone, or save the picture.", shareFailed: "The payment app did not open. Save the picture and pick it inside the app.",
    copyId: "Copy UPI ID", copied: "UPI ID copied.", savePicture: "Save picture", iPaid: "I paid another way",
    closedTitle: "{over} over", closedHelp: "{name} has {left} left and this is {amount}.", convince: "Convince me",
    convinceHelp: "Say why this is worth it.", you: "You", guard: "Phatak", replay: "Hear it again", takeFrom: "Take {over} from {name}", takeLeft: "{left} left there",
    tryAgain: "Try once more", dontPay: "Don't pay", letThrough: "Let it through", payOver: "Pay anyway and go over", nothingCovers: "No other budget has {over} left.",
    outcomeTitle: "Did it go through?", outcomeHelp: "I can't see inside your payment app, so tell me.", yes: "Yes, it's paid", no: "No, it failed", notSure: "Not sure yet",
    saved: "Saved.", savedUnsure: "I'll count it as spent until you tell me.", undone: "Not counted as spent.", resisted: "Gate stays down. {amount} still yours.",
    monthTitle: "This month", kept: "You decided not to spend {n}.", noPayments: "No payments yet. Scan a code to start.", from: "from {name}",
    status: { paid: "Paid", unsure: "Not confirmed", cancelled: "Didn't go through", avoided: "Not spent" },
    addSpending: "Add cash or other spending", spendTitle: "What did you spend?", spendHelp: "Tell me about cash, or payments you made without Phatak.",
    spendExample: "\"200 on an auto, 40 for chai and 350 for vegetables.\"", noSpending: "I did not find anything you spent. Say what it was and how much.",
    what: "What for?", takeOut: "Remove", addAnother: "Add another", saveSpending: "Add {amount}", needCategory: "Pick a budget for each one.",
    added: "Added {amount}.", nowOver: "{name} is now {over} over.", byHand: "Added by you",
    reset: "Delete everything on this phone", resetAsk: "Delete your budgets and payments from this phone? This cannot be undone.", keep: "Keep them", remove: "Delete",
    language: "Language",
    privacy: "Your budgets stay on this phone. To answer you, Sarvam gets your words, the shop's name and the amounts, never your UPI ID or PIN.",
  },
  /** What each budget is called. */
  names: {
    rent: "Rent and home", groceries: "Groceries", eatingOut: "Eating out", travel: "Travel", bills: "Bills and recharge",
    health: "Health", shopping: "Shopping", fun: "Fun", people: "Family and friends", savings: "Savings and goals",
  },
  /** What the guard says, besides the AI's own line. */
  replies: {
    help: "That matters more than a budget. Go ahead, and take care.",
    cost: "This takes {over} out of \"{name}\". Worth it?",
    costNothing: "This is {over} over, and no other budget has that much left.",
    noOrders: "Nice try. This gate takes reasons, not orders.",
    gentle: "Please go easy on yourself. This is only a budget.",
    /** Tele-MANAS is the Government of India's free, 24-hour mental health line. */
    crisis: "I am sorry it feels this heavy. Please talk to someone now. Tele-MANAS is free, day and night, on 14416.",
  },
};

export type Locale = typeof en;
