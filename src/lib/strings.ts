import type { Language } from "./categories";

const en = {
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
  privacy: "Your budgets stay on this phone. To answer you, Sarvam gets your words, the shop's name and the amounts, never your UPI ID or PIN.",
};

export type Strings = typeof en;

const hi: Strings = {
  tagline: "हद आप तय कीजिए, फाटक मैं संभालूँगा।",
  setupHelp: "बताइए, महीने की कमाई कितनी है और कहाँ-कहाँ जाती है।",
  setupExample: "\"सैलरी चालीस हज़ार। किराया बारह हज़ार, राशन छह हज़ार, बाहर का खाना पाँच हज़ार और गोवा के लिए तीन हज़ार।\"",
  speak: "बोलिए", stop: "बोल दिया", listening: "सुन रहा हूँ। {n} सेकंड बाकी", hearing: "आपकी बात लिख रहा हूँ", thinking: "सोच रहा हूँ",
  typeInstead: "लिखकर बताएँ", typeHere: "यहाँ लिखिए", send: "भेजें", fillMyself: "खुद भरें", tryDemo: "डेमो दुकान के साथ आज़माएँ",
  micBlocked: "माइक नहीं खुला। इस साइट को माइक की इजाज़त दीजिए, या लिखकर बताइए।",
  notHeard: "ठीक से सुनाई नहीं दिया। फिर बोलिए, या लिखकर बताइए।",
  aiDown: "Sarvam से बात नहीं हो पाई। इंटरनेट देखकर फिर कोशिश कीजिए।",
  noAmounts: "कोई रकम नहीं मिली। फिर बताइए, या खुद भर दीजिए।",
  confirmTitle: "क्या यह सही है?", confirmHelp: "कुछ ग़लत हो तो ठीक कर दीजिए। जो नहीं चाहिए, उसे खाली छोड़ दीजिए।",
  income: "महीने की कमाई", unassigned: "{n} किसी बजट में नहीं है", overIncome: "बजट आपकी कमाई से {n} ज़्यादा है।",
  badAmount: "सिर्फ़ संख्या लिखिए, जैसे 5000।", needOne: "कम से कम एक बजट भरिए।", save: "बजट सेव करें", back: "वापस",
  leftThisMonth: "इस महीने बाकी", daysLeft: "{n} दिन बाकी", lastDay: "महीने का आख़िरी दिन",
  scanToPay: "स्कैन करके पैसे दें", editBudget: "बजट बदलें", history: "यह महीना", rowLeft: "{limit} में से {left} बाकी", rowOver: "{over} ज़्यादा",
  rowNone: "बजट तय नहीं", waiting: "क्या {payee} को {amount} पहुँच गए?",
  demoBanner: "यह डेमो है। पैसे असली नहीं हैं।", leaveDemo: "डेमो बंद करें", demoPick: "डेमो दुकान चुनिए", demoShare: "असल में यहाँ आपका पेमेंट ऐप खुलता है।",
  scan: "QR कोड स्कैन करें", stopCamera: "कैमरा बंद करें", pickPicture: "QR की तस्वीर चुनें", cameraLabel: "कैमरा। इसे QR कोड की ओर रखिए।",
  cameraBlocked: "कैमरा नहीं खुला। इस साइट को इजाज़त दीजिए, या QR की तस्वीर चुनिए।",
  noCode: "इस तस्वीर में QR कोड नहीं मिला। कोड के पास से काटकर फिर चुनिए।", badPicture: "यह तस्वीर नहीं खुली। स्क्रीनशॉट आज़माइए।",
  notUpi: "यह UPI पेमेंट का कोड नहीं है। वह कोड स्कैन कीजिए जिससे दुकान या दोस्त पैसे लेते हैं।",
  paying: "किसे", noName: "नाम नहीं दिया गया", amount: "कितने रुपये", whichBudget: "किस बजट से?", sorting: "सही बजट ढूँढ रहा हूँ", pickedByAi: "नाम देखकर AI ने चुना", sameAsLast: "पिछली बार वाला", pickedByYou: "आपने चुना", change: "बदलें", pickMyself: "खुद चुनें", pickRight: "सही बजट चुनिए। अगली बार याद रखूँगा।",
  pickOne: "नाम से पता नहीं चला। बजट चुनिए, मैं याद रखूँगा।", check: "बजट देखें", signed: "यह साइन किया हुआ कोड है, इसलिए पेमेंट ऐप जोड़ी गई रकम को मना कर सकता है।",
  goTitle: "रास्ता साफ़ है", goLeft: "{name} में {left} बचेंगे।", goMoved: "{amount} \"{name}\" से आ रहे हैं।", goOver: "{name} का बजट {over} ज़्यादा हो जाएगा। कुछ चीज़ें बजट से बड़ी होती हैं।",
  payNow: "UPI ऐप से पैसे दें", payHelp: "Google Pay या कोई और UPI ऐप चुनिए। PIN डालने से पहले वहाँ नाम और रकम देख लीजिए।",
  noShare: "यह ब्राउज़र तस्वीर नहीं भेज सकता। फ़ोन के Chrome में फाटक खोलिए, या तस्वीर सेव कीजिए।", shareFailed: "पेमेंट ऐप नहीं खुला। तस्वीर सेव करके ऐप के अंदर चुनिए।",
  copyId: "UPI ID कॉपी करें", copied: "UPI ID कॉपी हो गई।", savePicture: "तस्वीर सेव करें", iPaid: "पैसे दूसरे तरीके से दिए",
  closedTitle: "{over} ज़्यादा", closedHelp: "{name} में {left} बचे हैं और यह {amount} का है।", convince: "मुझे मनाइए",
  convinceHelp: "बताइए, यह खर्च क्यों ज़रूरी है।", you: "आप", guard: "फाटक", replay: "फिर से सुनें", takeFrom: "\"{name}\" से {over} लें", takeLeft: "वहाँ {left} बाकी हैं",
  tryAgain: "एक बार और मनाएँ", dontPay: "पैसे नहीं देने", letThrough: "जाने दीजिए", payOver: "फिर भी दें, बजट से ज़्यादा", nothingCovers: "किसी और बजट में {over} नहीं बचे हैं।",
  outcomeTitle: "क्या पैसे पहुँच गए?", outcomeHelp: "मैं आपके पेमेंट ऐप के अंदर नहीं देख सकता, इसलिए आप बताइए।", yes: "हाँ, पहुँच गए", no: "नहीं, रुक गया", notSure: "अभी पक्का नहीं",
  saved: "लिख लिया।", savedUnsure: "जब तक आप नहीं बताते, इसे खर्च मानूँगा।", undone: "इसे खर्च में नहीं गिना।", resisted: "फाटक बंद रहा। {amount} अब भी आपके हैं।",
  monthTitle: "यह महीना", kept: "आपने {n} खर्च नहीं करने का फ़ैसला किया।", noPayments: "अभी कोई पेमेंट नहीं। शुरू करने के लिए कोड स्कैन कीजिए।", from: "\"{name}\" से",
  status: { paid: "दिए", unsure: "पक्का नहीं", cancelled: "नहीं हुआ", avoided: "खर्च नहीं किया" },
  addSpending: "नकद या दूसरा खर्च जोड़ें", spendTitle: "कितना खर्च हुआ?", spendHelp: "नकद दिया हो या फाटक के बिना पेमेंट किया हो, तो बताइए।",
  spendExample: "\"ऑटो में दो सौ, चाय के चालीस और सब्ज़ी के साढ़े तीन सौ।\"", noSpending: "कोई खर्च नहीं मिला। क्या लिया और कितने का, यह बताइए।",
  what: "किस पर?", takeOut: "हटाएँ", addAnother: "एक और जोड़ें", saveSpending: "{amount} जोड़ें", needCategory: "हर खर्च का बजट चुनिए।",
  added: "{amount} जोड़ दिए।", nowOver: "{name} का बजट अब {over} ज़्यादा है।", byHand: "आपने जोड़ा",
  reset: "इस फ़ोन से सब मिटाएँ", resetAsk: "इस फ़ोन से बजट और पेमेंट मिटा दें? इसे वापस नहीं लाया जा सकता।", keep: "रहने दें", remove: "मिटाएँ",
  privacy: "आपका बजट इसी फ़ोन में रहता है। जवाब देने के लिए Sarvam को आपकी बात, दुकान का नाम और रकम जाती है, UPI ID या PIN कभी नहीं।",
};

export const STRINGS: Record<Language, Strings> = { en, hi };

/**
 * Fills the gaps in a phrase.
 * @param phrase text with gaps such as "{n} days"
 * @param values what goes in each gap
 */
export function fill(phrase: string, values: Record<string, string | number>): string {
  return phrase.replace(/\{(\w+)\}/g, (gap, name: string) => String(values[name] ?? gap));
}
