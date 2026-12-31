const screens = {
  parent: [
    ["P0", "Choose Guardian or Child"],
    ["P1", "Welcome, sign up and log in"],
    ["P2", "Add a child"],
    ["P3", "Guardian dashboard"],
    ["P4", "Add money"],
    ["P5", "Jars setup and allocation"],
    ["P6", "Create a task"],
    ["P7", "Approve tasks"],
    ["P8", "Settings and controls"],
    ["P9", "Approval inbox"],
    ["P10", "Identity and product overview"],
    ["P11", "Child overview"],
    ["P12", "Child verification and invitation"]
  ],
  child: [
    ["K1", "Child sign in"],
    ["K2", "Child home with jars"],
    ["K3", "My tasks"],
    ["K4", "Savings goal"],
    ["K5", "Give jar"],
    ["K6", "Money tips"],
    ["K7", "Jar detail and move money"],
    ["K8", "Request status"],
    ["K9", "Play"],
    ["K10", "Junior introduction"],
    ["K11", "Child activation choices"]
  ]
};

const avatars = {
  lion: {
    label: "Lion",
    src: "assets/characters/lion-avatar.webp",
    alt: "Friendly lion cub"
  },
  elephant: {
    label: "Elephant",
    src: "assets/characters/elephant-avatar.webp",
    alt: "Friendly young elephant"
  },
  giraffe: {
    label: "Giraffe",
    src: "assets/characters/giraffe-avatar.webp",
    alt: "Friendly young giraffe"
  }
};

function sampleBirthday(age) {
  const today = new Date();
  return `${today.getFullYear() - age}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function defaultJars(version, sample = false) {
  return {
    spend: sample ? 300 : 0,
    save: sample ? 400 : 0,
    give: sample ? 150 : 0,
    wishlist: version === "junior" ? 0 : sample ? 1000 : 0
  };
}

function defaultSplit(version) {
  return version === "junior"
    ? { spend: 40, save: 40, give: 20, wishlist: 0 }
    : { spend: 30, save: 40, give: 10, wishlist: 20 };
}

const demoRecipients = ["School canteen", "Text Book Centre"];
const demoGuardian = { contact: "demo@example.com", pin: "1234", recoveryCode: "DEMO-COINCUB" };
const demoStorageKey = "coincub-local-demo-v2";
const signupDraftKey = `${demoStorageKey}:signup`;

function guardianContact(value) {
  const contact = String(value || "").trim().toLowerCase();
  if (contact.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? contact : "";
  if (!/^[\d\s()+-]+$/.test(contact)) return "";
  const digits = contact.replace(/\D/g, "").replace(/^00/, "");
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  return /^\d{9,15}$/.test(digits) ? digits : "";
}

function guardianStorageKey(contact) {
  return `${demoStorageKey}:guardian:${encodeURIComponent(contact)}`;
}

function guardianMobileKey(mobile) {
  return `${demoStorageKey}:mobile:${mobile}`;
}

function newRecoveryCode() {
  return Array.from(crypto.getRandomValues(new Uint32Array(2)), (value) =>
    value.toString(16).padStart(8, "0").toUpperCase()).join("-");
}

function demoCode() {
  return String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
}

const initialChildren = () => [
  { name: "Amani", birthday: sampleBirthday(8), avatar: "lion", pin: "1111", jars: defaultJars("junior", true), split: defaultSplit("junior"), setupComplete: true,
    goal: { title: "Football", target: 600, saved: 380 },
    tasks: [{ id: "sample-tidy", icon: "🛏️", title: "Tidy your room", reward: 50, jar: "save", status: "Assigned" },
      { id: "sample-homework", icon: "✏️", title: "Finish your homework", reward: 0, jar: "save", status: "Assigned" }] },
  { name: "Baraka", birthday: sampleBirthday(11), avatar: "elephant", pin: "2222", jars: defaultJars("coincub", true), split: defaultSplit("coincub"), setupComplete: true, recipients: [...demoRecipients] },
  { name: "Nia", birthday: sampleBirthday(15), avatar: "giraffe", pin: "3333", jars: defaultJars("roar", true), split: defaultSplit("roar"), setupComplete: true, recipients: [...demoRecipients] }
];

const state = {
  current: "P0",
  previewMode: "parent",
  mobileMenuOpen: false,
  authMode: "login",
  guardianReturn: false,
  parentAccount: null,
  parentLoggedIn: false,
  childLoggedIn: false,
  firstChildWelcome: false,
  demoFamily: false,
  temporaryDemo: false,
  childTour: null,
  parentName: "Grace",
  authError: "",
  selectedChild: "Amani",
  loginChild: "",
  children: initialChildren(),
  childDraft: { name: "", birthday: "", avatar: "lion", pin: "", holdYounger: false },
  childError: "",
  childLoginError: "",
  pinResetMessage: "",
  pinResetError: false,
  openSelect: null,
  selections: {
    topupChild: "Amani",
    taskJar: "Save",
    taskChild: "Amani",
    taskRepeat: "Weekly",
    language: "English",
    moveFrom: "Save",
    moveTo: "Wishlist"
  },
  addMoneyAmount: 1000,
  paymentMethod: "M-Pesa",
  paymentState: "idle",
  payment: null,
  resetMessage: false,
  tipIndex: 2,
  tipAnswer: "",
  jars: {
    spend: 300,
    save: 400,
    give: 150,
    wishlist: 1000
  },
  split: {
    spend: 30,
    save: 40,
    give: 10,
    wishlist: 20
  }
};

function avatarForChild(name = state.selectedChild) {
  const animal = state.children.find((child) => child.name === name)?.avatar;
  return Object.hasOwn(avatars, animal) ? avatars[animal] : avatars.lion;
}

function ageFromBirthday(birthday, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return null;
  const [year, month, day] = birthday.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day || date > today) return null;
  return today.getFullYear() - year - (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day) ? 1 : 0);
}

function versionForBirthday(birthday) {
  const age = ageFromBirthday(birthday);
  return age === null || age < 6 || age > 17 ? null : age <= 8 ? "junior" : age <= 12 ? "coincub" : "roar";
}

function versionForChild(child) {
  const age = ageFromBirthday(child?.birthday);
  if (child?.holdYounger && age === 9) return "junior";
  if (child?.holdYounger && age === 13) return "coincub";
  return versionForBirthday(child?.birthday);
}

function selectedVersion() {
  return versionForChild(state.children.find((child) => child.name === state.selectedChild));
}

function activeChild() {
  return state.children.find((child) => child.name === state.selectedChild);
}

const standardJars = {
  spend: ["Spend", "🛍️", "Money to use now"],
  save: ["Save", "🌱", "Money to keep for later"],
  give: ["Give", "💜", "Money to share"],
  wishlist: ["Wishlist", "⭐", "Money for something special"]
};

const demoRules = { juniorTaskLimit: 3, jarLimit: 8, familyLimit: 4, largeRequest: { junior: 500, coincub: 500, roar: 1000 } };
const demoCauses = ["School library", "Place of worship", "Help a neighbour"];

function jarKeys(child) {
  return Object.keys(child?.jars || {}).filter((key) => key !== "wishlist" || versionForChild(child) !== "junior");
}

function jarName(child, key) {
  return standardJars[key]?.[0] || child.customJars?.[key]?.name || key;
}

function available(child, key, except) {
  const held = child.requests.filter((request) => request.status === "pending" && request.from === key && request !== except)
    .reduce((sum, request) => sum + request.amount, 0);
  return child.jars[key] - held;
}

function prepareChild(child) {
  child.requests ||= child.pendingMove ? [{
    id: `legacy-${child.name}`, type: "move", from: "save", to: child.pendingMove.to.toLowerCase(),
    amount: child.pendingMove.amount, status: "pending", time: Date.now()
  }] : [];
  delete child.pendingMove;
  child.history ||= [];
  child.tasks ||= [];
  child.badges ||= [];
  child.goal ||= { title: versionForChild(child) === "junior" ? "Football" : "New bicycle",
    target: versionForChild(child) === "junior" ? 600 : 2000, saved: 0 };
  child.goal.id ||= "main";
  child.extraGoals ||= [];
  child.customJars ||= {};
  child.recipients ||= [];
  child.largeAmount ??= demoRules.largeRequest[versionForChild(child)] ?? 500;
  child.allowance ||= { amount: 0, frequency: "Weekly", day: "Friday" };
  updateChildVersion(child);
  // Families that upgraded in an earlier preview did not track goal money left in Save.
  if (["coincub", "roar"].includes(child.version) && child.goal.savedInSave === undefined &&
      child.versionHistory?.some((entry) => entry.version === "junior")) {
    child.goal.savedInSave = Math.min(child.jars.save, Math.max(0, child.goal.saved - (child.jars.wishlist || 0)));
    for (const request of child.requests) {
      if (request.type === "goal" && request.status === "pending") request.to = "wishlist";
    }
  }
  return child;
}

function updateChildVersion(child) {
  const version = versionForChild(child);
  const before = child.version;
  if (before === version) return;
  if (before === "junior" && ["coincub", "roar"].includes(version)) {
    child.jars.wishlist ??= 0;
    child.split.wishlist ??= 0;
    // Keep existing goal savings in Save. New contributions go to Wishlist.
    child.goal.savedInSave = Math.min(child.goal.saved, child.jars.save);
    for (const request of child.requests) {
      if (request.type === "goal" && request.status === "pending") request.to = "wishlist";
    }
  } else if (version === "junior") {
    delete child.goal.savedInSave;
  }
  child.version = version;
  child.versionSetBy = child.holdYounger && version !== versionForBirthday(child.birthday) ? "guardian" : "auto";
  child.versionHistory ||= [];
  if (version) child.versionHistory.push({ version, setBy: child.versionSetBy, time: Date.now() });
  if (before && version && child.versionSetBy === "auto") {
    child.versionNotice = `${child.name} moved to ${versionLabel(version)}.`;
    child.childVersionNotice = version;
  } else if (before) {
    delete child.versionNotice;
    delete child.childVersionNotice;
  }
}

function record(child, key, amount, title, reference = `DEMO-${String(Date.now()).slice(-8)}`) {
  child.jars[key] += amount;
  if (amount < 0) {
    if (key === "save" && child.goal.savedInSave !== undefined) {
      const kept = Math.min(child.goal.savedInSave, child.jars.save);
      child.goal.saved -= child.goal.savedInSave - kept;
      child.goal.savedInSave = kept;
    } else if (key === (versionForChild(child) === "junior" ? "save" : "wishlist")) {
      child.goal.saved = Math.min(child.goal.saved, child.jars[key] + (child.goal.savedInSave || 0));
      let remaining = child.jars[key] - (child.goal.saved - (child.goal.savedInSave || 0));
      if (key === "wishlist") for (const goal of child.extraGoals) {
        goal.saved = Math.min(goal.saved, Math.max(0, remaining));
        remaining -= goal.saved;
      }
    }
  }
  child.history.unshift({ key, jarLabel: jarName(child, key), amount, title, reference, time: Date.now() });
  return reference;
}

function requestLabel(child, request) {
  if (request.type === "help") return "Ask your guardian for help";
  if (request.type === "add-recipient") return `Ask to allow ${request.to}`;
  if (request.type === "new-goal") return `Ask for a new goal: ${request.goal.title} (${formatMoney(request.goal.target)})`;
  const amount = formatMoney(request.amount);
  const from = jarName(child, request.from);
  if (request.type === "give") return `Give ${amount} to ${request.to} (offline)`;
  if (request.type === "payment") return `Pay ${amount} to ${request.to} from ${from}`;
  if (request.type === "sibling") return `Send ${amount} to ${request.to} from ${from}`;
  if (request.type === "goal") return `Add ${amount} to ${request.goalTitle || child.goal.title} from ${from}`;
  return `Move ${amount} from ${from} to ${jarName(child, request.to)}`;
}

function inbox() {
  return state.children.flatMap((child) => [
    ...child.requests.filter((item) => item.status === "pending").map((item) => ({ child, item, kind: "request" })),
    ...child.tasks.filter((item) => item.status === "Submitted").map((item) => ({ child, item, kind: "task" }))
  ]).sort((first, second) => first.item.time - second.item.time);
}

function submitRequest(child, request) {
  if (!state.childLoggedIn) return false;
  if (request.from && (!jarKeys(child).includes(request.from) ||
      !Number.isSafeInteger(request.amount) || request.amount < 1 ||
      request.amount > available(child, request.from))) return false;
  if (!request.from && child.requests.some((item) => item.status === "pending" && item.type === request.type)) return false;
  updateChildVersion(child);
  if (request.type === "goal") request.to = child.version === "junior" ? "save" : "wishlist";
  const time = Date.now();
  const id = `${time}-${child.requests.length}`;
  child.requests.push({ ...request, id, time, status: "pending" });
  state.requestId = id;
  state.requestDraft = null;
  navigate("K8");
  return true;
}

function selectChild(name) {
  const child = state.children.find((entry) => entry.name === name);
  if (!child) return;
  state.selectedChild = name;
  state.activeGoalId = child.goal?.id;
  state.budgetNotice = false;
  state.jars = child.jars;
  state.split = child.split;
  state.jarKey = "spend";
}

function versionLabel(version) {
  return { junior: "Junior", coincub: "CoinCub", roar: "Roar" }[version] || "Choose a birthday";
}

function versionCopy(version) {
  return {
    junior: { eyebrow: "Your cub is proud of you", greeting: "Ready for a money adventure?", task: "Small jobs, big proud moments.", goal: "Save a little at a time for something special.", tip: "One small idea for today." },
    coincub: { eyebrow: "Your money, your choices", greeting: "Let's make a money plan.", task: "Complete a challenge and build your savings.", goal: "Watch your savings grow, step by step.", tip: "Try a new way to think about money." },
    roar: { eyebrow: "Make your next move count", greeting: "Own your goals. Plan your next move.", task: "Track your progress and earn rewards.", goal: "Stay focused on what matters to you.", tip: "Build smart habits for your future." }
  }[version || "junior"];
}

const tips = [
  {
    icon: "🪙",
    title: "Save a little first",
    text: "Put some money away before choosing what to spend.",
    question: "Saving first helps you…",
    options: ["Reach a goal", "Spend faster"]
  },
  {
    icon: "🛍️",
    title: "Pause before buying",
    text: "A short pause can help you make a better choice.",
    question: "Should you pause first?",
    options: ["Yes", "No"]
  },
  {
    icon: "👟",
    title: "Needs vs wants",
    text: "A need is a must-have. A want is nice to have.",
    question: "School shoes are a…",
    options: ["Need", "Want"]
  },
  {
    icon: "🎯",
    title: "Small steps count",
    text: "A little saved often can grow into something big.",
    question: "Do small savings help?",
    options: ["They do", "Never"]
  },
  {
    icon: "💜",
    title: "Giving feels good",
    text: "Sharing a little can help your community.",
    question: "Giving can help…",
    options: ["Others", "Nobody"]
  }
];

const olderTips = {
  coincub: [
    { title: "Plan before spending", text: "Decide how much to save before buying something fun.", question: "What comes first?", options: ["Make a plan", "Buy right away"] },
    { title: "Compare your choices", text: "Two things can cost different amounts. Check before you choose.", question: "Should you compare prices?", options: ["Yes", "No"] },
    { title: "Give your goal a date", text: "A small amount saved each week can get you closer to a big goal.", question: "Can small steps add up?", options: ["Yes", "No"] }
  ],
  roar: [
    { title: "Set a realistic budget", text: "A budget helps you decide what to save, spend and give.", question: "What helps you plan ahead?", options: ["A budget", "Guessing"] },
    { title: "Watch for hidden costs", text: "The price on a tag is not always the full cost. Ask about fees and delivery.", question: "Should you check for fees?", options: ["Yes", "No"] },
    { title: "Build an emergency buffer", text: "Setting some money aside can help with unexpected needs later.", question: "An emergency buffer helps with…", options: ["Surprises", "Nothing"] }
  ]
};

const additionalTips = {
  junior: [
    ["Money buys things", "We use money to get things we need and things we want."],
    ["Know your coins", "Kenyan coins include KSh 1, 5, 10 and 20."],
    ["Know your notes", "Look for KSh 50, 100, 200, 500 and 1,000 notes."],
    ["Waiting can help", "Save now for something bigger later."],
    ["Count your change", "A snack costs KSh 15. If you pay KSh 20, check that you get KSh 5 back."],
    ["Money is earned", "People work to earn money. Some jobs at home earn money too."],
    ["Your PIN is secret", "Only your guardian may help you with your PIN."],
    ["Look before you buy", "The same thing can cost less at another shop."],
    ["Something wrong? Tell", "Tell your guardian if money goes missing."],
    ["Care for your things", "Look after things so they last longer."],
    ["Small adds up", "KSh 10 a day is KSh 70 in a week."],
    ["Picture your goal", "A picture reminds you what you’re saving for."],
    ["Phone money is real", "Outside this demo, M-Pesa money is real, just like coins."]
  ],
  coincub: [
    ["Save one in five", "Try to save KSh 20 out of KSh 100.", "How much do you save?", "KSh 20", "KSh 80"],
    ["Needs can include wants", "School shoes are a need. The fanciest brand is a want.", "Which is the need?", "School shoes", "The fanciest brand"],
    ["Check the unit price", "Three for KSh 100 costs about KSh 33 each.", "What should you compare?", "Price per item", "Pack colour"],
    ["Every choice has a cost", "KSh 200 spent on a game can’t also go towards a bike.", "Can the same KSh 200 do both?", "No", "Yes"],
    ["Profit is what’s left", "Sell juice for KSh 500 and spend KSh 300 on supplies.", "What’s the profit?", "KSh 200", "KSh 500"],
    ["Guard your PIN and codes", "Don’t share your PIN or one-time codes.", "Should you send your code to a caller?", "No", "Yes"],
    ["Spot a fake payment", "If a stranger says they sent money by mistake, tell your guardian and verify your balance.", "What comes first?", "Check with your guardian", "Send money back immediately"],
    ["Sending can cost money", "Check any fees before sending money.", "When do you check fees?", "Before sending", "After sending"],
    ["Understand interest", "Some savings earn interest and borrowing can cost interest.", "What should you check first?", "The terms and rate", "The app colour"],
    ["Prices can rise", "Inflation means prices rise over time.", "What can go up with inflation?", "Prices", "The number of coins you own"],
    ["Ads want your money", "Advertisements make products seem tempting.", "What helps?", "Pause before buying", "Buy immediately"],
    ["In-game buys can cost real money", "Check what coins or skins cost before buying.", "Who should you ask?", "Your guardian", "A stranger in the game"],
    ["Keep receipts", "A receipt helps show what you bought and paid.", "Keep it if there’s a problem?", "Yes", "No"],
    ["Keep a surprise fund", "Save a little for surprise costs like a lost bus fare.", "Where can you keep it?", "Save", "Spend it first"],
    ["Chamas save together", "Clear rules and good records help a savings group stay fair.", "What keeps it fair?", "Clear rules and records", "No records"]
  ],
  roar: [
    ["Try 50/30/20", "Use needs, wants and saving as starting budget categories.", "What could the 20% represent?", "Saving", "Fees"],
    ["Track each shilling", "Small costs on data, fares and snacks add up.", "What should a spending log include?", "Small purchases too", "Only large bills"],
    ["Compounding", "With a constant hypothetical 10% annual return, KSh 1,000 grows to about KSh 2,594 in ten years.", "Is this a promised return?", "No", "Yes"],
    ["Money market funds", "Returns change. Check the fund manager’s licence with the relevant regulator.", "Are returns guaranteed?", "No", "Yes"],
    ["Government securities", "Treasury bills and bonds are ways governments borrow.", "Who borrows when issuing these?", "The government", "The saver"],
    ["SACCOs are member-owned", "Check whether a deposit-taking SACCO is licensed before joining.", "What should you check?", "The licence", "Only the logo"],
    ["Compare mobile loan costs", "Short-term credit can charge fees per day or per loan.", "Compare which cost?", "Total repayment", "Loan size alone"],
    ["Credit records", "Missed repayments can affect your credit record.", "Can late repayment affect later borrowing?", "Yes", "No"],
    ["Guaranteed high returns?", "Quick, guaranteed profit is a warning sign.", "What’s a good response?", "Pause and verify", "Send money immediately"],
    ["SIM-swap warning signs", "Unexpected loss of phone service can be a warning. Contact your provider through official channels.", "Who should you contact?", "Your provider", "An unsolicited caller"],
    ["Don’t refund a stranger", "Check your actual balance and use the official reversal process.", "What should you avoid?", "Sending a separate refund", "Checking the balance"],
    ["Gross versus net", "Net pay is what remains after deductions.", "Which is take-home pay?", "Net pay", "Gross pay"],
    ["Know your tax responsibilities", "Check current registration and filing requirements with KRA before you start work.", "Where do you verify requirements?", "Official KRA guidance", "A forwarded message"],
    ["Student loans are loans", "Education funding can include loans you must repay after studying.", "What should you check?", "Repayment terms", "Only the amount offered"],
    ["Spread your risk", "Diversification means spreading money across different places or investments.", "What is diversification?", "Spreading exposure", "Putting everything in one place"]
  ]
};

function activeTips() {
  const version = selectedVersion() || "junior";
  const starterTips = (olderTips[version] || tips).map((tip) => ({ ...tip, correct: tip.options[0] }));
  return [...starterTips, ...additionalTips[version].map(([title, text, question, correct, incorrect], index) => ({
    title, text, question, correct, options: question ? (index % 2 ? [incorrect, correct] : [correct, incorrect]) : []
  }))];
}

function dailyTipIndex() {
  return Math.floor(Date.now() / 86400000) % activeTips().length;
}

const games = {
  junior: [
    ["Need or Want?", "Swipe left for Need or right for Want.", [["🥛 Milk", "Need", "Want"], ["🍭 Sweets", "Want", "Need"], ["💧 Water", "Need", "Want"], ["🧸 Toy", "Want", "Need"]], "Buy what you need first."],
    ["Jar Sorter", "Choose a jar for each coin.", [["🌱 Keep a coin for later", "Save", "Spend"], ["💜 Share a coin", "Give", "Save"], ["🛍️ Use a coin now", "Spend", "Give"]], "Each jar has a different job."]
  ],
  coincub: [
    ["Budget Boss", "Plan a week with KSh 300 of play money.", [["KSh 100 fare comes first. What do you set aside?", "KSh 100", "KSh 0"], ["You saved KSh 80. How much remains after fare and saving?", "KSh 120", "KSh 180"], ["A surprise costs KSh 50. What can you do?", "Use KSh 50 from the rest", "Spend it all first"]], "Leave space for surprises in your budget."],
    ["Price Detective", "Compare prices in play-money shops.", [["Three for KSh 100 or KSh 40 each?", "Three for KSh 100", "KSh 40 each"], ["Two for KSh 90 or KSh 40 each?", "KSh 40 each", "Two for KSh 90"], ["What helps you compare different pack sizes?", "Price per item", "Pack colour"]], "Compare the price for one item."]
  ],
  roar: [
    ["First Payslip", "Plan a month using simplified play-money figures.", [["Gross pay is KSh 20,000 and deductions total KSh 3,000. What is net pay?", "KSh 17,000", "KSh 23,000"], ["Which amount should you budget with?", "Net pay", "Gross pay"], ["After KSh 8,500 in needs, how much remains?", "KSh 8,500", "KSh 11,500"]], "Build your budget around what reaches your account."],
    ["Loan Lab", "Compare fictional borrowing offers.", [["Borrow KSh 2,000 with a KSh 200 fee. What is the total?", "KSh 2,200", "KSh 2,000"], ["A second offer costs KSh 2,350 total. Which costs less?", "KSh 2,200", "KSh 2,350"], ["The purchase can wait. What avoids borrowing fees?", "Save first", "Take both loans"]], "Compare the full amount due, including fees."]
  ]
};

function K9() {
  const child = activeChild();
  const list = games[selectedVersion()] || games.junior;
  const game = list[state.gameIndex];
  const round = game?.[2][state.gameRound];
  const swipeGame = game === games.junior[0];
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">${game ? game[0] : "Tips and games"}</h2>
    <span class="badge">Play money only · Badges, not money</span>
    ${game ? `<p id="game-instructions" class="${swipeGame ? "swipe-instructions" : ""}">${game[1]}</p>
      ${round ? swipeGame ? needOrWantCard(round, game[2].length) :
        `<div class="card stack"><span>Round ${state.gameRound + 1} of ${game[2].length}</span><strong>${round[0]}</strong>
      ${[1, 2].sort((a, b) => state.gameRound % 2 ? b - a : a - b).map((index) => `<button class="button ${index === 2 ? "outline" : ""}" data-game-answer="${index}">${round[index]}</button>`).join("")}
      ${state.gameFeedback ? `<p role="status">${state.gameFeedback}</p>` : ""}</div>` : `<div class="celebration"><strong>⭐ Badge earned!</strong><span>${game[3]}</span></div>`}
      <button class="button outline" data-action="leave-game">All games</button>` : `
      ${list.map(([title, description], index) => `<button class="card game-tile" data-game="${index}"><strong>${title} ${child.badges.includes(title) ? "⭐" : ""}</strong><span>${description}</span></button>`).join("")}
      <button class="button" data-action="daily-tip">Tip of the day</button>`}
  </section>`, childNav("play"), true);
}

function needOrWantCard(round, roundCount) {
  const [picture, ...words] = round[0].split(" ");
  const label = words.join(" ");
  return `<div class="swipe-game">
    <span class="swipe-round">Round ${state.gameRound + 1} of ${roundCount}</span>
    <div class="swipe-deck">
      <div class="swipe-card" data-swipe-card data-left="${round.indexOf("Need")}" data-right="${round.indexOf("Want")}" tabindex="0"
        role="group" aria-label="${label}" aria-describedby="game-instructions" aria-keyshortcuts="ArrowLeft ArrowRight">
        <span class="swipe-stamp swipe-stamp-need" aria-hidden="true">Need</span>
        <span class="swipe-stamp swipe-stamp-want" aria-hidden="true">Want</span>
        <span class="swipe-picture" aria-hidden="true">${picture}</span>
        <strong>${label}</strong>
      </div>
    </div>
    <div class="swipe-choices">
      <button class="button outline" type="button" data-swipe-direction="left">← Need</button>
      <button class="button outline" type="button" data-swipe-direction="right">Want →</button>
    </div>
    ${state.gameFeedback ? `<p class="status info" role="status">${state.gameFeedback}</p>` : ""}
  </div>`;
}

const app = document.querySelector("#app");

function formatMoney(value) {
  return `KSh ${Math.max(0, value).toLocaleString("en-KE")}`;
}

function totalBalance(jars = state.jars) {
  return Object.values(jars).reduce((sum, amount) => sum + amount, 0);
}

function screenName(code) {
  return [...screens.parent, ...screens.child].find(([id]) => id === code)?.[1] || "";
}

function isChildScreen(code) {
  return code.startsWith("K");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

const screenTrail = [];

function confirmChildSettingsExit(code) {
  return state.current !== "P5" || code === "P5" || !hasUnsavedChildSettings() ||
    window.confirm("Leave without saving these changes?");
}

function navigate(code, back = false, confirmed = false) {
  if (!confirmed && !confirmChildSettingsExit(code)) return false;
  if (state.childTour) {
    if (code === "K1" || !isChildScreen(code)) restoreChildTour();
    else {
      const step = childTourSteps.findIndex(({ code: screen }) => screen === code);
      if (step !== -1) state.childTour.step = step;
    }
  }
  stopReadAloud();
  if (state.childLoggedIn && code.startsWith("P") && !state.parentLoggedIn) state.guardianReturn = true;
  if (code.startsWith("K") && code !== "K1" && !state.childLoggedIn) code = "K1";
  if (code.startsWith("K") && code !== "K1" && state.childLoggedIn) {
    const child = activeChild();
    if (code !== "K11" && versionForChild(child) === "junior" && !child.activated) code = "K10";
    else if (code === "K10" && versionForChild(child) !== "junior") code = "K2";
  }
  if (code.startsWith("P") && code !== "P0" && code !== "P1" && !state.parentLoggedIn) code = "P1";
  if (code === "K1") {
    state.parentLoggedIn = false;
    state.childLoggedIn = false;
    state.childLoginError = "";
    state.loginChild = "";
    state.requestDraft = null;
    state.requestId = "";
    state.gameIndex = undefined;
    state.activationInvite = "";
    state.inviteError = "";
  }
  if (code === "P0") {
    state.parentLoggedIn = false;
    state.childLoggedIn = false;
  }
  if (code === "P1") {
    state.authMode = state.childLoggedIn ? "unlock" : "login";
    state.authError = "";
  }
  if (code === "P4") {
    const child = state.children.find((entry) => entry.name === state.selections.topupChild) || activeChild() || state.children[0];
    if (child) {
      state.selections.topupChild = child.name;
      selectChild(child.name);
    }
  }
  if (state.current === "P4" && code !== "P4" && state.paymentState !== "loading") {
    state.paymentState = "idle";
    state.payment = null;
  }
  if (code === "P5" && !activeChild() && state.children.length) selectChild(state.children[0].name);
  if (code === "P5") state.splitDraft = { ...state.split };
  if (["P0", "P1", "P3", "K1", "K2"].includes(code)) {
    screenTrail.length = 0;
  } else if (!back && code !== state.current && isChildScreen(code) === isChildScreen(state.current) &&
      !["P1", "K1"].includes(state.current)) {
    const previous = screenTrail.indexOf(code);
    if (previous === -1) screenTrail.push(state.current);
    else screenTrail.splice(previous);
  }
  if (code !== "K2") state.firstChildWelcome = false;
  if (code !== "P6") state.editTask = null;
  if (code !== "P7") state.taskListChild = "";
  if (code !== "K7") state.showRecipientHelp = false;
  if (code !== "P3") state.childSettingsNotice = "";
  if (code !== "P9") state.inboxNotice = "";
  if (code !== "P10") {
    state.onboardingPreview = "";
    state.identityPage = "";
  }
  state.current = code;
  state.previewMode = isChildScreen(code) ? "child" : "parent";
  state.openSelect = null;
  state.mobileMenuOpen = false;
  render();
  if (!confirmed) focusScreenHeading();
  return true;
}

function focusScreenHeading() {
  const tourStep = state.childTour && childTourSteps[state.childTour.step];
  const heading = app.querySelector(tourStep?.code === state.current ? ".child-tour-guide h2" : ".phone .screen-title");
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function goBack() {
  if (state.current === "P10" && state.identityPage) {
    state.identityPage = state.identityPage === "documents" ? "details" : "";
    render();
  } else if (state.current === "P10" && state.onboardingPreview) {
    state.onboardingPreview = "";
    render();
  } else if (state.current === "P4" && state.paymentState !== "idle" && state.paymentState !== "loading") {
    state.paymentState = "idle";
    state.payment = null;
    render();
  } else if (state.current === "P1") {
    const previousSignupStep = {
      "signup-mobile": "signup",
      "signup-change-mobile": "signup-mobile",
      "signup-email": "signup-mobile",
      "signup-pin": "signup-email"
    }[state.authMode];
    if (previousSignupStep) {
      showGuardianSignupStep(previousSignupStep);
      return;
    }
    if (state.authMode === "signup") clearSignupDraft();
    navigate(["signup", "recover"].includes(state.authMode) ? "P1" : state.authMode === "unlock" ? "K2" : "P0");
  } else if (state.current === "K11") {
    navigate("K1");
  } else if (state.current === "K1") {
    navigate("P0");
  } else if (state.current === "K10") {
    if (state.introStep > 0) {
      state.introStep -= 1;
      render();
    } else navigate("K1");
  } else {
    const previous = screenTrail.pop();
    if (!navigate(previous || (isChildScreen(state.current) ? "K2" : "P3"), true) && previous) screenTrail.push(previous);
  }
}

function mobileReviewNavigation() {
  const mode = isChildScreen(state.current) ? "child" : "parent";
  const list = screens[mode];
  const currentIndex = Math.max(
    0,
    list.findIndex(([code]) => code === state.current)
  );

  return `
    <nav class="mobile-review-bar" aria-label="Prototype screen navigation">
      <div class="mobile-mode-switch" aria-label="Choose experience">
         <button class="${mode === "parent" ? "active" : ""}" data-go="P1">Guardian</button>
         <button class="${mode === "child" ? "active" : ""}" data-go="K1">Child</button>
      </div>
      <div class="mobile-screen-switcher">
        <button
          class="mobile-step-button"
          data-action="mobile-prev"
          aria-label="Previous ${mode} screen"
          ${currentIndex === 0 ? "disabled" : ""}
        >
          <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 L2 10 L10 18"></path></svg>
        </button>
        <button
          class="mobile-screen-trigger"
          data-action="mobile-menu"
          aria-expanded="${state.mobileMenuOpen}"
        >
          <span><strong>${state.current}</strong> · ${screenName(state.current)}</span>
          <span class="mobile-menu-chevron" aria-hidden="true">⌄</span>
        </button>
        <button
          class="mobile-step-button"
          data-action="mobile-next"
          aria-label="Next ${mode} screen"
          ${currentIndex === list.length - 1 ? "disabled" : ""}
        >
          <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2 L10 10 L2 18"></path></svg>
        </button>
      </div>
      <div class="mobile-screen-menu ${state.mobileMenuOpen ? "open" : ""}" ${state.mobileMenuOpen ? "" : "inert"}>
        <div class="mobile-screen-menu-inner">
          ${list
            .map(
              ([code, name]) => `
                <button class="${state.current === code ? "active" : ""}" data-go="${code}">
                  <span>${code}</span><span>${name}</span>
                </button>`
            )
            .join("")}
        </div>
      </div>
    </nav>`;
}

function customSelect(id, options, label) {
  const normalizedOptions = options.map((option) =>
    typeof option === "string" ? { value: option, label: option, disabled: false } : option
  );
  const selected =
    normalizedOptions.find((option) => option.value === state.selections[id]) ||
    normalizedOptions.find((option) => !option.disabled);
  const isOpen = state.openSelect === id;

  return `
    <div class="custom-select ${isOpen ? "open" : ""}">
      <button
        class="select-trigger"
        type="button"
        data-action="toggle-select"
        data-select-id="${id}"
        aria-label="${label}"
        aria-haspopup="listbox"
        aria-expanded="${isOpen}"
      >
        <span>${selected.label}</span>
        <svg class="select-chevron" viewBox="0 0 28 14" aria-hidden="true">
          <path d="M1 2 L14 12 L27 2" vector-effect="non-scaling-stroke"></path>
        </svg>
      </button>
      <div class="select-menu-shell" aria-hidden="${!isOpen}" ${isOpen ? "" : "inert"}>
        <div class="select-menu-clip">
          <div class="select-menu" role="listbox" aria-label="${label}">
            ${normalizedOptions
              .map(
                (option) => `
                  <button
                    class="select-option ${option.value === selected.value ? "selected" : ""}"
                    type="button"
                    role="option"
                    aria-selected="${option.value === selected.value}"
                    ${option.disabled ? "disabled" : `data-select-id="${id}" data-select-value="${option.value}"`}
                  >
                    <span>${option.label}</span>
                    ${option.value === selected.value ? '<span class="select-check" aria-hidden="true">✓</span>' : ""}
                  </button>`
              )
              .join("")}
          </div>
        </div>
      </div>
    </div>`;
}

function parentNav(active) {
  const nav = [
    ["home", "⌂", "Home", "P3"],
    ["money", "◉", "Money", "P4"],
    ["tasks", "✓", "Tasks", "P7"],
    ["settings", "⚙", "Settings", "P8"]
  ];
  return `
    <nav class="bottom-nav" aria-label="Guardian navigation">
      ${nav
        .map(
          ([key, icon, label, target]) => `
            <button class="nav-button ${active === key ? "active" : ""}" data-go="${target}"${active === key ? ' aria-current="page"' : ""}>
              <span aria-hidden="true">${icon}</span><span>${label}</span>
            </button>`
        )
        .join("")}
    </nav>`;
}

function childNav(active) {
  const nav = [
    ["home", "⌂", "Home", "K2"],
    ["earn", "✓", "Earn", "K3"],
    ["goals", "◎", "Goals", "K4"],
    ["play", "🎮", "Play", "K9"]
  ];
  return `
    <nav class="bottom-nav" aria-label="Child navigation">
      ${nav
        .map(
          ([key, icon, label, target]) => `
            <button class="nav-button ${active === key ? "active" : ""}" data-go="${target}"${active === key ? ' aria-current="page"' : ""}>
              <span aria-hidden="true">${icon}</span><span>${label}</span>
            </button>`
        )
        .join("")}
    </nav>`;
}

function phoneShell(content, nav = "", child = false, actions = "") {
  const version = child ? selectedVersion() || "junior" : "";
  const colour = child && childColours.some(([key]) => key === activeChild()?.colour) ? activeChild().colour : "";
  const ribbon = `<div class="demo-ribbon">Demo: not real money${child ? ` · ${versionLabel(version)}` : ""}</div>`;
  return `
    <div>
      <div class="phone ${child ? `child-mode version-${version}` : ""}${colour ? ` child-colour-${colour}` : ""}">
        ${child && state.childTour ? `<div class="child-tour-header">${ribbon}${childTourGuide(version)}</div>` : ribbon}
        ${["P0", "P3", "K2"].includes(state.current) ? "" : `<div class="app-back-row${version === "junior" ? " junior-screen-tools" : ""}">
          <button class="app-back-button" type="button" data-action="app-back" aria-label="Back" title="Back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>
          </button>
          ${version === "junior" ? `<p class="read-aloud-message" role="status"></p>${listenButton()}` : ""}
        </div>`}
        ${content}
        ${actions ? `<div class="screen-actions">${actions}</div>` : ""}
        ${nav}
      </div>
      <p class="phone-caption">
        Interactive design concept only. Original CoinCub animal concepts and the supplied
         CoinCub logo are shown here.
      </p>
    </div>`;
}

function P0() {
  return phoneShell(`
    <section class="screen role-welcome">
      <div class="welcome-intro">
        <img class="app-logo welcome-logo" src="assets/coincub-logo-transparent.png" alt="" />
         <h2 class="screen-title">Welcome to CoinCub</h2>
        <p class="screen-subtitle">Money learning for ages 6–17</p>
      </div>
      <div class="role-choices">
        <button class="button full" data-go="P1">
          <span class="role-choice-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>
          </span>
          I’m a Guardian
        </button>
        <button class="button outline full" data-go="K1">
          <span class="role-choice-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path stroke-linecap="round" d="M9 10h.01M15 10h.01M9 14a3.5 3.5 0 0 0 6 0"/></svg>
          </span>
          I’m a Child
        </button>
      </div>
      <button class="pin-help" type="button" data-action="open-discovery">How CoinCub works</button>
      <dialog id="coincub-discovery" class="demo-dialog" aria-labelledby="discovery-title">
        <h2 id="discovery-title">Give your child a smarter start with money</h2>
        <p>Children practise saving, spending, giving and earning. Guardians set the rules and approve every money move.</p>
        <ul><li><strong>Junior, ages 6–8:</strong> pictures and simple money habits.</li>
          <li><strong>CoinCub, ages 9–12:</strong> goals, choices and budgeting.</li>
          <li><strong>Roar, ages 13–17:</strong> planning and real-world money lessons.</li></ul>
        <p>Standalone and bank-powered products are examples in this demo. No account is opened and no real money moves.</p>
        <button class="button" type="button" data-go="P1">Get started or sign in</button>
        <form method="dialog"><button class="pin-help">Close</button></form>
      </dialog>
      <div class="welcome-mascots" aria-hidden="true">
        <img src="assets/characters/elephant.webp" alt="" />
        <img src="assets/characters/lion-cub.webp" alt="" />
      </div>
    </section>`);
}

function P1() {
  if (state.authMode === "recover") return guardianRecoveryScreen();
  if (state.authMode.startsWith("signup")) return guardianSignupScreen();
  const isUnlock = state.authMode === "unlock";
  return phoneShell(`
    <section class="screen guardian-auth-screen">
      <img class="app-logo welcome-logo" src="assets/coincub-logo-transparent.png" alt="CoinCub logo" />
      <h2 class="screen-title">${isUnlock ? "Guardian mode" : "Guardian sign in"}</h2>
      <p class="screen-subtitle">${isUnlock ? "Enter your guardian PIN to return." :
        `New to CoinCub? <button class="pin-help" type="button" data-action="auth-mode">Create account</button>`}</p>
      <div class="stack">
         <form id="guardian-auth" class="stack parent-auth-form" data-auth-form="${state.authMode}">
          ${isUnlock ? "" : `<label><span class="label">Phone or email</span><input class="input" name="contact" type="text" autocomplete="username" placeholder="0700 000 000 or name@example.com" value="${escapeHtml(state.authContact || "")}" required /></label>`}
           <div>
             <label class="label" for="guardian-sign-in-pin">4-digit guardian PIN</label>
             <div class="guardian-pin-field">
               <input class="input" id="guardian-sign-in-pin" name="pin" type="password" inputmode="numeric" autocomplete="current-password" placeholder="Enter 4 digits" pattern="[0-9]{4}" minlength="4" maxlength="4" required title="Enter exactly 4 digits" />
               <button class="guardian-pin-toggle" type="button" data-action="toggle-guardian-pin" aria-controls="guardian-sign-in-pin" aria-label="Show guardian PIN">
                 <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                   <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/>
                   <circle cx="12" cy="12" r="2.5"/>
                   <path class="pin-eye-slash" d="M4 4l16 16"/>
                 </svg>
               </button>
             </div>
           </div>
           ${state.authError ? `<div class="status danger" role="alert">${escapeHtml(state.authError)}</div>` : ""}
           ${state.recoveryNotice ? `<div class="status success" role="status">${escapeHtml(state.recoveryNotice)}</div>` : ""}
         </form>
          <div class="guardian-auth-links">
            <button class="pin-help" type="button" data-action="forgot-guardian-pin">Forgot PIN?</button>
             ${!isUnlock ?
              `<button class="pin-help" type="button" data-action="demo-family" aria-label="Just exploring? Use the demo family">Just exploring?</button>` : ""}
          </div>
      </div>
    </section>`, "", false,
    `<button class="button full" type="submit" form="guardian-auth">${isUnlock ? "Unlock guardian mode" : "Log in"}</button>`);
}

function showGuardianSignupStep(step) {
  state.authMode = step;
  state.authError = "";
  state.recoveryNotice = "";
  if (step === "signup-mobile" || step === "signup-email") {
    state.guardianSignup.code = demoCode();
    state.guardianSignup.expires = Date.now() + 5 * 60 * 1000;
  }
  if (state.guardianSignup?.acceptedAt) {
    try { sessionStorage.setItem(signupDraftKey, JSON.stringify({ step, draft: state.guardianSignup })); } catch { /* Optional in-browser resume. */ }
  }
  render();
  focusScreenHeading();
}

function clearSignupDraft() {
  state.guardianSignup = null;
  try { sessionStorage.removeItem(signupDraftKey); } catch { /* Optional in-browser resume. */ }
}

function resumeSignupDraft() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(signupDraftKey) || "null");
    if (saved?.draft?.acceptedAt && Date.now() - saved.draft.acceptedAt < 60 * 60 * 1000 &&
        ["signup", "signup-mobile", "signup-change-mobile", "signup-email", "signup-pin"].includes(saved.step)) {
      state.guardianSignup = saved.draft;
      state.authMode = saved.step;
      state.authError = "";
      render();
      focusScreenHeading();
      return;
    }
  } catch { /* Invalid or unavailable draft. */ }
  clearSignupDraft();
  showGuardianSignupStep("signup");
}

function guardianSignupScreen() {
  const draft = state.guardianSignup || {};
  const step = state.authMode;
  const mobileField = `<label><span class="label">Mobile number</span><input class="input" name="mobile" type="tel" autocomplete="tel" placeholder="+254 700 000 000" value="${escapeHtml(draft.mobile ? `+${draft.mobile}` : "")}" required /></label>`;
  const pinField = (name, label) => `<label><span class="label">${label}</span><input class="input" name="${name}" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{4}" maxlength="4" required /></label>`;
  let title, caption, fields, action, links = "";
  if (step === "signup") {
    title = "Create a guardian account";
    caption = "Step 1 of 4 · Your details";
    action = "Continue";
    fields = `<label><span class="label">Full name</span><input class="input" name="fullName" autocomplete="name" value="${escapeHtml(draft.fullName || "")}" maxlength="80" required /></label>
      ${mobileField}
      <label><span class="label">Email address</span><input class="input" name="email" type="email" autocomplete="email" value="${escapeHtml(draft.email || "")}" required /></label>
      <label><span class="label">Password</span><input class="input" name="password" type="password" autocomplete="new-password" required /></label>
      <label><span class="label">Country of residence</span><input class="input" name="country" autocomplete="country-name" value="${escapeHtml(draft.country || "")}" maxlength="80" required /></label>
      <label class="guardian-consent"><input name="accept" type="checkbox" required${draft.acceptedAt ? " checked" : ""} /><span>I accept the <a class="pin-help" href="#demo-terms" data-action="signup-policy">Demo Terms</a> and <a class="pin-help" href="#demo-privacy" data-action="signup-policy">Demo Privacy Notice</a>.</span></label>
      <p class="small-copy muted guardian-auth-note">Use invented details and a throwaway password. The demo does not save your password or send verification messages.</p>`;
  } else if (step === "signup-change-mobile") {
    title = "Change mobile number";
    caption = "Step 2 of 4 · Mobile verification";
    fields = mobileField;
    action = "Verify this number";
  } else if (step === "signup-pin") {
    title = "Set your guardian PIN";
    caption = "Step 4 of 4 · Keep your account private";
    fields = `${pinField("pin", "4-digit guardian PIN")}${pinField("confirmPin", "Confirm guardian PIN")}`;
    action = "Create account";
  } else {
    const mobile = step === "signup-mobile";
    title = mobile ? "Verify your mobile number" : "Verify your email address";
    caption = mobile ? `Step 2 of 4 · +${draft.mobile}` : `Step 3 of 4 · ${draft.email}`;
    fields = `<p class="status info">Demo ${mobile ? "SMS" : "email"} code: <strong>${draft.code}</strong>. No message was sent.</p>
      <label><span class="label">6-digit verification code</span><input class="input" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required /></label>`;
    links = `<div class="guardian-auth-links"><button class="pin-help" type="button" data-action="resend-signup-code">Resend code</button>
      ${mobile ? `<button class="pin-help" type="button" data-action="change-signup-mobile">Change number</button>` : ""}</div>`;
    action = mobile ? "Verify mobile" : "Verify email";
  }
  return phoneShell(`<section class="screen guardian-auth-screen">
    <h2 class="screen-title">${title}</h2><p class="screen-subtitle">${escapeHtml(caption)}</p>
    <form id="guardian-signup" class="stack" data-guardian-signup>${fields}
      ${state.authError ? `<p id="guardian-signup-error" class="status danger" role="alert">${escapeHtml(state.authError)}</p>` : ""}
    </form>${links}
    ${step === "signup" ? `<dialog id="demo-terms" aria-labelledby="demo-terms-title"><h3 id="demo-terms-title">Demo Terms</h3><p>CoinCub is an interactive preview. All funds and transactions are simulated, and no financial account is opened.</p><form method="dialog"><button class="button">Close</button></form></dialog>
      <dialog id="demo-privacy" aria-labelledby="demo-privacy-title"><h3 id="demo-privacy-title">Demo Privacy Notice</h3><p>Use invented details. The demo saves profiles and PINs in this browser. It does not save the signup password or send SMS or email.</p><form method="dialog"><button class="button">Close</button></form></dialog>` : ""}
  </section>`, "", false, `<button class="button full" type="submit" form="guardian-signup">${action}</button>`);
}

function submitGuardianSignup(fields) {
  const step = state.authMode;
  if (state.current !== "P1" || !step.startsWith("signup")) return;
  const value = (name) => String(fields.get(name) || "").trim();
  const fail = (message, name) => {
    state.authError = message;
    render();
    const error = app.querySelector("#guardian-signup-error");
    const input = app.querySelector("#guardian-signup")?.elements.namedItem(name || "");
    if (input && error) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", error.id);
      input.closest("label")?.after(error);
      input.focus();
    }
    error?.scrollIntoView({ block: "nearest" });
  };
  if (step === "signup") {
    const fullName = value("fullName");
    const email = guardianContact(value("email"));
    const mobile = guardianContact(value("mobile"));
    const country = value("country");
    const acceptedAt = fields.has("accept") ? Date.now() : null;
    state.guardianSignup = { fullName, email, mobile, country, acceptedAt };
    if (!fullName || !country || !value("password") || !acceptedAt) return fail("Complete all fields and accept the demo terms and privacy notice.");
    if (!email.includes("@")) return fail("Enter a valid email address.", "email");
    if (!mobile || mobile.includes("@") || (mobile.startsWith("254") && !/^254[17]\d{8}$/.test(mobile))) return fail("Enter a valid mobile number, such as +254 700 000 000.", "mobile");
    if (email === demoGuardian.contact || findGuardianFamily(email) || findGuardianFamily(mobile)) return fail("That email or mobile number is already registered. Go back to sign in.");
    showGuardianSignupStep("signup-mobile");
    return;
  }
  const draft = state.guardianSignup;
  if (!draft) return;
  if (step === "signup-change-mobile") {
    const mobile = guardianContact(value("mobile"));
    if (!mobile || mobile.includes("@") || (mobile.startsWith("254") && !/^254[17]\d{8}$/.test(mobile))) return fail("Enter a valid mobile number.");
    if (findGuardianFamily(mobile)) return fail("That mobile number is already registered.");
    draft.mobile = mobile;
    showGuardianSignupStep("signup-mobile");
    return;
  }
  if (step === "signup-mobile" || step === "signup-email") {
    if (draft.expires <= Date.now()) return fail("That code expired. Choose Resend code for a new one.", "code");
    if (value("code") !== draft.code) return fail("That code didn’t match. Try again or resend it.", "code");
    showGuardianSignupStep(step === "signup-mobile" ? "signup-email" : "signup-pin");
    return;
  }
  const pin = value("pin");
  if (!/^\d{4}$/.test(pin) || pin !== value("confirmPin")) return fail("Enter the same four-digit PIN in both fields.", "confirmPin");
  if (findGuardianFamily(draft.email) || findGuardianFamily(draft.mobile)) return fail("That email or mobile number is already registered. Go back to sign in.");
  state.temporaryDemo = false;
  state.parentName = draft.fullName.split(/\s+/)[0];
  state.parentAccount = { contact: draft.email, fullName: draft.fullName, mobile: draft.mobile,
    country: draft.country, acceptedAt: draft.acceptedAt, consentVersion: "demo-v1", pin, recoveryCode: newRecoveryCode() };
  clearSignupDraft();
  state.children = [];
  state.demoFamily = false;
  state.taskLibrary = undefined;
  state.rewardFunds = undefined;
  state.guardianReturn = false;
  state.childLoggedIn = false;
  state.parentLoggedIn = true;
  navigate("P10");
}

function P2() {
  const draft = state.childDraft;
  return phoneShell(
    `<section class="screen with-nav">
       <h2 class="screen-title">Add a child</h2>
       <p class="screen-subtitle">Set their birthday, animal and secret PIN.</p>
       <form id="add-child" class="stack" data-child-form>
          <label><span class="label">First name</span><input class="input" name="childName" value="${escapeHtml(draft.name)}" required maxlength="40" /></label>
          <label><span class="label">Surname</span><input class="input" name="surname" value="${escapeHtml(draft.surname || "")}" required maxlength="40" /></label>
          <label><span class="label">Preferred name (optional)</span><input class="input" name="preferredName" value="${escapeHtml(draft.preferredName || "")}" maxlength="40" /></label>
          <label><span class="label">Your relationship to the child</span><select class="input" name="relationship" required>${["", "Mother", "Father", "Grandparent", "Legal guardian", "Other"].map((value) => `<option value="${value}" ${draft.relationship === value ? "selected" : ""}>${value || "Choose relationship"}</option>`).join("")}</select></label>
         <label><span class="label">Birthday (ages 6–17)</span><input class="input" name="birthday" type="date" value="${escapeHtml(draft.birthday)}" required /></label>
          <label><span class="label">Child 4-digit PIN</span><input class="input" name="childPin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" value="${escapeHtml(draft.pin)}" autocomplete="new-password" required title="Enter exactly 4 digits" /></label>
          <label class="small-copy"><input name="holdYounger" type="checkbox" ${draft.holdYounger ? "checked" : ""} /> Keep the younger version for one extra year at ages 9 or 13</label>
         <div>
           <span class="label">Choose an avatar</span>
           <div class="avatar-picker">
             ${Object.entries(avatars)
               .map(
                 ([key, avatar]) => `
                   <button type="button" class="animal-choice ${draft.avatar === key ? "active" : ""}" data-avatar="${key}" aria-pressed="${draft.avatar === key}">
                    <img src="${avatar.src}" alt="" /><span>${avatar.label}</span>
                  </button>`
              )
              .join("")}
          </div>
        </div>
         <div class="card flat row between">
            <div><span class="eyebrow">Chosen by birthday</span><div><strong data-version-preview>${versionLabel(versionForChild(draft))}</strong></div></div>
           <span class="badge" data-age-preview>${ageFromBirthday(draft.birthday) ?? "—"} years</span>
         </div>
          ${state.childError ? `<div class="status danger" role="alert">${escapeHtml(state.childError)}</div>` : ""}
          <label><input type="checkbox" name="consent" ${draft.consent ? "checked" : ""} required /> I confirm I’m legally responsible for this child and consent to creating their demo profile.</label>
         <div class="status warning">Demo only: use a made-up PIN, never a real one.</div>
       </form>
    </section>`,
    parentNav("home"),
    false,
    `<button class="button full" type="submit" form="add-child" name="next" value="setup">Save child & review setup</button>
     <button class="button outline full" type="submit" form="add-child" name="next" value="another">Save & add another child</button>`
  );
}

function childSummary(child, waiting) {
  const avatar = avatarForChild(child.name);
  const version = versionForChild(child);
  const balance = totalBalance(child.jars);
  const progress = Math.min(100, Math.round(child.goal.saved / child.goal.target * 100));
  return `
    <button class="family-child" data-setup-child="${escapeHtml(child.name)}">
      <span class="family-child-top">
        <img class="family-child-avatar" src="${avatar.src}" alt="" />
        <span class="family-child-identity">
          <strong>${escapeHtml(child.name)}</strong>
          <span><span class="family-tier" data-tier="${version || ""}">${version ? versionLabel(version) : "Aged out"}</span> <span class="family-age">Age ${ageFromBirthday(child.birthday)}</span></span>
        </span>
        <span class="family-balance"><strong>${formatMoney(balance)}</strong><span>Balance</span></span>
        <span class="family-chevron" aria-hidden="true">›</span>
      </span>
      ${child.setupComplete ? `<span class="family-goal">
        <span class="family-goal-label"><span>${escapeHtml(child.goal.title)}</span><strong>${progress}%</strong></span>
        <span class="family-goal-track" aria-label="Goal progress: ${progress}%"><span style="width:${progress}%"></span></span>
      </span>` : `<span class="family-child-status">Set up jars and money rules</span>`}
       <span class="family-child-status">Provider preview: ${escapeHtml(child.providerStatus || "Draft")}${waiting ? ` · ${waiting} waiting` : ""}</span>
    </button>`;
}

function P11() {
  const child = activeChild();
  if (!child) return phoneShell(`<section class="screen stack"><h2 class="screen-title">Child overview</h2><button class="button" data-go="P2">Add a child</button></section>`, parentNav("home"));
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">${escapeHtml(child.name)}</h2>
    <p class="screen-subtitle">${versionLabel(versionForChild(child))} · Demo family profile</p>
    <div class="card stack"><strong>${formatMoney(totalBalance(child.jars))} total</strong>
      <span>${formatMoney(available(child, "spend"))} available to spend</span>
      <span>Provider preview: ${escapeHtml(child.providerStatus || "Draft")}</span></div>
    <div class="button-grid"><button class="button" data-action="top-up-this-child">Money · Add funds</button><button class="button outline" data-action="open-this-child-tasks">Tasks</button>
      <button class="button outline" data-action="open-child-goal-settings">Goals</button><button class="button outline" data-go="P5">Jar and money settings</button></div>
    <div class="card"><h3>Savings goals</h3><ul>${[child.goal, ...child.extraGoals].map((goal) => `<li>${escapeHtml(goal.title)} · ${formatMoney(goal.saved)} of ${formatMoney(goal.target)}</li>`).join("")}</ul></div>
    <button class="button outline" data-go="P12">Verification and child access</button>
    <div class="card"><h3>Recent jar activity</h3>${child.history.length ? `<ul>${child.history.slice(0, 5).map((entry) => `<li>${escapeHtml(entry.title)} · ${entry.amount < 0 ? "−" : "+"}${formatMoney(Math.abs(entry.amount))}</li>`).join("")}</ul>` : "<p>No activity yet.</p>"}</div>
  </section>`, parentNav("home"));
}

const childProviderStates = {
  Draft: "Review the details an approved provider would need before opening an account.",
  "Verification pending": "The provider would check the child’s profile and guardianship details.",
  "Submitted to provider": "The sample account application has been sent for review.",
  "Pending provider approval": "Wait for the provider’s decision. Real funding would stay unavailable.",
  Active: "This is what provider approval would look like. The demo profile still holds simulated funds only.",
  Restricted: "The provider would limit account activity and explain what to do next.",
  Rejected: "Check the supplied information or contact the provider for help.",
  Closed: "A closed account would no longer accept payments or funding."
};

function P12() {
  const child = activeChild();
  if (!child) return P11();
  const status = child.providerStatus || "Draft";
  const invitation = child.invitation?.expires > Date.now() ? child.invitation : null;
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">Set up ${escapeHtml(child.name)}</h2>
    <div class="card stack"><strong>Child verification · sample</strong>
      <p>Providers may request the child’s date of birth, guardianship evidence and consent. This preview doesn’t collect documents or send anything.</p>
      <label><span class="label">Preview provider status</span><select class="input" name="childProviderStatus">${Object.keys(childProviderStates).map((name) => `<option ${name === status ? "selected" : ""}>${name}</option>`).join("")}</select></label>
      <p class="status info" role="status">${escapeHtml(childProviderStates[status] || childProviderStates.Draft)}</p></div>
    <div class="card stack"><strong>Child invitation</strong>
      <p>Help your child enter this one-time demo code under Child sign in. The demo code works only in this browser. Junior should set up with a guardian.</p>
      ${invitation ? `<p class="status info">Code: <strong>${invitation.code}</strong> · Expires after 10 minutes</p>` : ""}
      <button class="button outline" data-action="create-child-invitation">${invitation ? "Replace demo code" : "Create demo code"}</button></div>
  </section>`, parentNav("home"), false, `<button class="button full" data-go="P5">Continue to jars and allowance</button>`);
}

function guardianRecoveryScreen() {
  return phoneShell(`<section class="screen guardian-auth-screen">
    <h2 class="screen-title">Reset your guardian PIN</h2>
    <p class="screen-subtitle">Use the recovery code saved from this browser’s demo account.</p>
    <form id="guardian-pin-recovery" class="stack" data-guardian-recovery>
      <label><span class="label">Phone or email</span><input class="input" name="contact" autocomplete="username" value="${escapeHtml(state.authContact || "")}" required /></label>
      <label><span class="label">Recovery code</span><input class="input" name="recoveryCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" required /></label>
      <label><span class="label">New 4-digit PIN</span><input class="input" name="newPin" type="password" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{4}" maxlength="4" required /></label>
      <label><span class="label">Repeat new PIN</span><input class="input" name="confirmPin" type="password" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{4}" maxlength="4" required /></label>
      ${state.authError ? `<p class="status danger" role="alert">${escapeHtml(state.authError)}</p>` : ""}
    </form>
    <p class="small-copy muted">This demo doesn’t send email or SMS codes. You need the recovery code to keep your existing demo data.</p>
    ${state.demoFamily && state.parentAccount?.recoveryCode === demoGuardian.recoveryCode ?
      `<p class="status info">Sample family: <strong>${demoGuardian.contact}</strong> · <code>${demoGuardian.recoveryCode}</code></p>` : ""}
  </section>`, "", false, `<button class="button full" type="submit" form="guardian-pin-recovery">Reset guardian PIN</button>`);
}

function guardianRecoveryInfo(expanded = false) {
  const code = state.parentAccount?.recoveryCode;
  if (!code) return "";
  return `<details class="card recovery-code"${expanded ? " open" : ""}>
    <summary>Guardian PIN recovery code</summary>
    <p>Save this code before you sign out. You’ll need it if you forget your PIN.</p>
    <code>${escapeHtml(code)}</code>
  </details>`;
}

function P3() {
  const items = inbox();
  const familyBalance = state.children.reduce((sum, child) => sum + totalBalance(child.jars), 0);
  const entries = state.children.flatMap((child) => {
    const groups = new Map();
    return child.history.flatMap((entry) => {
      const item = { ...entry, name: child.name };
      if (!entry.reference || !entry.title.endsWith(" top-up")) return [item];
      const key = `${entry.reference}:${entry.title}`;
      const group = groups.get(key);
      const part = { name: entry.jarLabel || jarName(child, entry.key), amount: entry.amount };
      if (group) {
        group.amount += entry.amount;
        group.parts.push(part);
        return [];
      }
      item.parts = [part];
      groups.set(key, item);
      return [item];
    });
  }).sort((a, b) => b.time - a.time).slice(0, 5);
  const demoChildren = state.demoFamily ? state.children.filter((child) => !child.consentAt && ["Amani", "Baraka", "Nia"].includes(child.name)) : [];
  return phoneShell(
    `<section class="screen with-nav family-dashboard">
      <header class="family-dashboard-header">
        <div>
          <span class="eyebrow">Family overview</span>
          <h2 class="screen-title">Hi, ${escapeHtml(state.parentName)}</h2>
        </div>
        <button class="button outline small family-inbox" data-go="P9">Inbox <span class="${items.length ? "has-items" : ""}" aria-label="${items.length} waiting">${items.length}</span></button>
      </header>
      <div class="family-actions" aria-label="Quick actions">
        <button class="button" data-go="P4">+ Add money</button>
        <button class="button secondary" data-go="P6">New task</button>
      </div>
      ${state.temporaryDemo ? `<p class="status info">You’re exploring a sample family. Changes in this session won’t affect your saved profiles.</p>` : ""}
      ${state.childSettingsNotice ? `<p class="status success" role="status">${escapeHtml(state.childSettingsNotice)}</p>` : ""}
      ${state.children.filter((child) => child.versionNotice).map((child) => `<p class="status info">${escapeHtml(child.versionNotice)}</p>`).join("")}
      <div class="family-panels">
        <section class="family-section" aria-labelledby="family-children-title">
          <div class="family-section-heading">
            <h3 id="family-children-title">Your children</h3>
            <button class="family-text-action" data-go="P2">+ Add child</button>
          </div>
          <div class="family-children">
            ${state.children.map((child) => childSummary(child, items.filter((entry) => entry.child === child).length)).join("") ||
              `<p class="family-empty">No child profiles yet. Add a child to set up their jars and PIN.</p>`}
          </div>
        </section>
        <div class="family-sidebar">
          <section class="family-totals" aria-labelledby="family-totals-title">
            <h3 id="family-totals-title">Family balance</h3>
            <strong>${formatMoney(familyBalance)}</strong>
            <span>Across ${state.children.length} ${state.children.length === 1 ? "child profile" : "child profiles"}</span>
          </section>
          <section class="family-section family-recent" aria-labelledby="family-activity-title">
            <h3 id="family-activity-title">Recent activity</h3>
            ${entries.length ? `<ul class="family-activity">${entries.map((entry) =>
              entry.parts ? `<li class="activity-transaction"><details>
                <summary><span>${escapeHtml(entry.name)} · ${escapeHtml(entry.title)}</span><strong>+${formatMoney(entry.amount)}</strong></summary>
                <p class="small-copy muted">Confirmed · ${escapeHtml(new Date(entry.time).toLocaleString("en-KE"))} · ${escapeHtml(entry.reference)}</p>
                <ul>${entry.parts.map((part) => `<li><span>${escapeHtml(part.name)}</span><strong>${formatMoney(part.amount)}</strong></li>`).join("")}</ul>
              </details></li>` : `<li><span>${escapeHtml(entry.name)} · ${escapeHtml(entry.title)}</span><strong>${entry.amount < 0 ? "−" : "+"}${formatMoney(Math.abs(entry.amount))}</strong></li>`).join("")}</ul>` :
              `<p class="family-empty">No activity yet.</p>`}
          </section>
        </div>
      </div>
      <div class="family-footer">
        <button class="family-text-action" data-go="K1">Go to child sign-in <span aria-hidden="true">→</span></button>
        ${demoChildren.length ? `<details class="family-demo-pins"><summary>Sample PINs</summary>
          <dl>${demoChildren.map((child) => `<div><dt>${escapeHtml(child.name)}</dt><dd>${escapeHtml(child.pin)}</dd></div>`).join("")}</dl>
         </details>` : ""}
      </div>
    </section>`,
    parentNav("home")
  );
}

const childColours = [["mint", "Mint"], ["sky", "Sky blue"], ["peach", "Peach"]];

function K11() {
  const child = activeChild();
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">Make CoinCub yours</h2>
    <p class="screen-subtitle">Set up with your guardian.</p>
    <form id="child-activation" class="stack" data-child-activation>
      <label class="row"><input type="checkbox" required> I’m ${escapeHtml(child.name)}</label>
      <fieldset><legend>Pick your animal</legend><div class="picture-choices">
        ${Object.entries(avatars).map(([key, avatar]) => `<label><input type="radio" name="avatar" value="${key}" ${key === child.avatar ? "checked" : ""} required>
          <img src="${avatar.src}" alt=""><strong>${avatar.label}</strong></label>`).join("")}
      </div></fieldset>
      <fieldset><legend>Pick a colour</legend>${pictureChoices("colour", childColours.map(([key, name]) => [key, "●", name]))}</fieldset>
    </form>
  </section>`, "", true, `<button class="button full" type="submit" form="child-activation">Continue</button>`);
}

function P10() {
  if (state.onboardingPreview === "identity") {
    if (state.identityPage) return identityReviewScreen(state.identityPage);
    const outcomes = {
      "Not started": "Start by checking the provider’s requirements.",
      "In progress": "Finish reviewing the sample identity details and documents.",
      "Submitted": "Your sample information has been submitted.",
      "Pending review": "The provider would review your information and notify you of the decision.",
      "Approved": "In this sample, the provider verified your identity. You can review the product choices.",
      "Rejected": "The provider couldn’t verify the sample details. Check the information or contact support.",
      "More information needed": "The sample provider could not verify the address. Review an example of the missing proof of address.",
      "Expired": "Start a fresh verification with the provider."
    };
    const status = state.previewIdentityStatus || "Not started";
    return phoneShell(`<section class="screen stack">
      <h2 class="screen-title">Verify guardian identity</h2>
      <p class="status info">Sample only. CoinCub registration isn’t provider approval. Don’t enter personal details or upload documents.</p>
      <div class="card stack"><strong>What a provider may ask for</strong><ul>
        <li>Legal name, date of birth, mobile number and residential address</li>
        <li>National ID or passport, and a photo or identity check if required</li>
        <li>Proof of guardianship if required</li>
      </ul></div>
      <label><span class="label">Preview a verification status</span><select class="input" name="previewIdentityStatus">
        ${Object.keys(outcomes).map((outcome) => `<option ${outcome === status ? "selected" : ""}>${outcome}</option>`).join("")}
      </select></label>
      <div class="card stack" role="status"><strong>${status}</strong><span>${outcomes[status]}</span></div>
      ${["Not started", "Rejected", "Expired"].includes(status) ? `<button class="button outline" data-identity-step="In progress">Start sample verification</button>` : ""}
      ${status === "In progress" ? `<button class="button outline" data-identity-page="details">Continue sample verification</button>` : ""}
      ${status === "More information needed" ? `<button class="button outline" data-identity-page="missing">Review missing proof of address</button>` : ""}
      ${status === "Submitted" ? `<button class="button outline" data-identity-step="Pending review">See pending review</button>` : ""}
    </section>`, "", false, `<button class="button full" data-onboarding-preview="product">Compare sample products</button>`);
  }
  if (state.onboardingPreview === "product") {
    const bank = state.previewBank === true;
    const sharia = state.previewSharia === true;
    const review = state.reviewSampleProduct;
    return phoneShell(`<section class="screen stack">
      <h2 class="screen-title">${review ? "Review sample selection" : "Compare financial products"}</h2>
      <p class="status info">Illustration only. No provider or product is approved in this demo, and no financial account will open.</p>
      ${review ? "" : `<fieldset class="card funding-methods"><legend>Financial model</legend>
        <label><input type="radio" name="previewModel" value="standalone" ${bank ? "" : "checked"}> Standalone</label>
        <label><input type="radio" name="previewModel" value="bank" ${bank ? "checked" : ""}> Bank-powered</label>
      </fieldset><fieldset class="card funding-methods"><legend>Product type</legend>
        <label><input type="radio" name="previewProduct" value="standard" ${sharia ? "" : "checked"}> Standard</label>
        <label><input type="radio" name="previewProduct" value="sharia" ${sharia ? "checked" : ""}> Sharia</label>
      </fieldset>`}
      <div class="card stack">
        <strong>${bank ? "Bank-powered" : "Standalone"} · ${sharia ? "Sharia" : "Standard"}</strong>
        <p>${bank ? "A participating bank would provide the account and hold the money." : "An authorised financial-services provider would handle the money. This would not be a bank account."}</p>
        <details><summary>Provider, fees, protections and terms</summary>
          <p>Provider: pending approval. Funding channels, fees and protections will appear here once confirmed. No provider terms are available to accept in the demo.</p>
        </details>
        ${sharia ? `<p>Sharia-compliant services are being prepared. No returns or profit are promised.</p>
          ${state.previewShariaInterest ? `<p class="status success" role="status">Sample interest noted for this session. No details were sent.</p>` : `<button class="button outline" data-action="preview-sharia-interest">Register demo interest</button>`}` : ""}
      </div>
      ${review ? `<button class="button outline" data-action="edit-sample-product">Change selection</button>` : ""}
    </section>`, "", false, review ? `<button class="button full" data-go="P2">Continue with demo profiles</button>` : `<button class="button full" data-action="review-sample-product">Review sample selection</button>`);
  }
  return phoneShell(`<section class="screen stack">
    <span class="eyebrow">Account ✓ · Identity · Product · Family</span>
    <h2 class="screen-title">Set up your family</h2>
    ${guardianRecoveryInfo(true)}
    <div class="card stack"><strong>2 · Verify your identity</strong>
      <p>See which details a provider may request and what each verification status means.</p>
      <button class="button outline" data-onboarding-preview="identity">Preview identity verification</button></div>
    <div class="card stack"><strong>3 · Choose a financial model and product</strong>
      <p><strong>Standalone</strong> · An authorised financial-services provider would handle funds. This is not a bank account.</p>
      <p><strong>Bank-powered</strong> · A participating bank would provide the account and banking services.</p>
      <p>Standard and Sharia products require confirmed providers, terms and approvals. None are available in this demo.</p>
      <button class="button outline" data-onboarding-preview="product">Compare sample products</button></div>
    <button class="button" data-go="P2">4 · Add a demo child</button>
  </section>`);
}

function identityReviewScreen(page) {
  const help = `<p class="status info">Fictional examples for this walkthrough. No personal details or documents are collected or sent.</p>`;
  if (page === "details") {
    return phoneShell(`<section class="screen stack">
      <h2 class="screen-title">Review sample identity details</h2>
      <p class="screen-subtitle">Step 1 of 2 · Identity and address</p>${help}
      <dl class="card funding-summary">
        <div><dt>Legal name</dt><dd>Sample Guardian</dd></div>
        <div><dt>Date of birth</dt><dd>15 January 1990</dd></div>
        <div><dt>Mobile</dt><dd>+254 7•• ••• •••</dd></div>
        <div><dt>Residential address</dt><dd>Example Estate, Nairobi, Kenya</dd></div>
      </dl>
    </section>`, "", false, `<button class="button full" data-identity-page="documents">Review sample documents</button>`);
  }
  const missing = page === "missing";
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">${missing ? "Review missing proof of address" : "Review sample documents"}</h2>
    <p class="screen-subtitle">${missing ? "More information needed" : "Step 2 of 2 · Supporting evidence"}</p>${help}
    <form id="sample-identity-evidence" class="stack" data-identity-evidence="${missing ? "missing" : "documents"}">
      ${missing ? `<div class="card stack"><strong>Proof of address · requested</strong>
        <p>The supplied address could not be verified. The sample replacement shows the guardian’s name and residential address on a recent utility statement.</p>
        <dl class="funding-summary"><div><dt>Document</dt><dd>Sample utility statement</dd></div><div><dt>Name</dt><dd>Sample Guardian</dd></div><div><dt>Address</dt><dd>Example Estate, Nairobi, Kenya</dd></div></dl>
      </div>` : `<div class="card stack"><strong>Identity document · sample</strong>
        <dl class="funding-summary"><div><dt>Type</dt><dd>Kenyan national ID</dd></div><div><dt>Reference</dt><dd>DEMO-ID · Not valid</dd></div><div><dt>Name on document</dt><dd>Sample Guardian</dd></div></dl>
      </div><div class="card stack"><strong>Guardianship evidence · sample</strong><p>Sample proof of guardianship for the provider to review. No document has been uploaded.</p></div>`}
      <label class="row"><input type="checkbox" required> I’ve reviewed the sample evidence.</label>
    </form>
  </section>`, "", false, `<button class="button full" form="sample-identity-evidence" type="submit">${missing ? "Submit sample replacement" : "Submit sample verification"}</button>`);
}

function P9() {
  const items = inbox();
  const decisions = state.children.flatMap((child) => (child.decisions || []).map((decision) => ({ ...decision, child: child.name })))
    .sort((first, second) => second.time - first.time).slice(0, 15);
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">Waiting for you <span class="badge">${items.length}</span></h2>
    ${state.inboxNotice ? `<p class="status success" role="status">${escapeHtml(state.inboxNotice)}</p>` : ""}
    ${state.children.filter((child) => child.versionNotice).map((child) => `<div class="status info row between">
      <span>${escapeHtml(child.versionNotice)}</span>
      <button class="button outline small" type="button" data-dismiss-version="${escapeHtml(child.name)}">Mark as read</button>
    </div>`).join("")}
    ${items.map(({ child, item, kind }) => {
      const isRequest = kind === "request";
      const large = isRequest && item.amount > child.largeAmount;
      return `<form class="card stack approval-card ${large ? "large-request" : ""}" data-inbox="${kind}">
        <input type="hidden" name="child" value="${escapeHtml(child.name)}"><input type="hidden" name="id" value="${escapeHtml(item.id)}">
        <span class="eyebrow">${escapeHtml(child.name)} · ${versionLabel(versionForChild(child))}</span>
         <strong>${escapeHtml(isRequest ? requestLabel(child, item) : `${item.title} · ${formatMoney(item.reward)}`)}</strong>
         ${item.time ? `<span class="small-copy muted">${isRequest ? (item.from ? "Money request" : "Child request") : "Task review"} · ${escapeHtml(new Date(item.time).toLocaleString("en-KE"))}</span>` : ""}
        ${large ? `<div class="status danger">Large request · Above ${formatMoney(child.largeAmount)}</div><label><input type="checkbox" name="confirm"> I’ve reviewed the large amount</label>` : ""}
         ${isRequest && item.from ? `<span>${formatMoney(child.jars[item.from])} in ${escapeHtml(jarName(child, item.from))} before approval</span>` : ""}
        <label><span class="label">Note to child ${isRequest ? "(optional)" : "(required to return)"}</span><input class="input" name="note" maxlength="160"></label>
        <div class="button-grid"><button class="button" value="approve">Approve</button><button class="button outline" value="decline">${isRequest ? "Not now" : "Send back"}</button></div>
      </form>`;
    }).join("") || `<p class="status info">You’re all caught up.</p>`}
    <details class="card"><summary>Recent decisions</summary>
      ${decisions.length ? `<ul>${decisions.map((decision) => `<li>${escapeHtml(decision.child)} · ${escapeHtml(decision.label)}
        <strong>${escapeHtml(decision.status)}</strong> · ${escapeHtml(new Date(decision.time).toLocaleString("en-KE"))}</li>`).join("")}</ul>` : "<p>No decisions recorded in this view yet.</p>"}
    </details>
    ${state.inboxError ? `<p class="status danger" role="alert">${escapeHtml(state.inboxError)}</p>` : ""}
  </section>`, parentNav("home"));
}

function splitPreview() {
  const child = activeChild();
  return child ? splitAmounts(child, state.addMoneyAmount)
    .map(([key, amount]) => `${escapeHtml(jarName(child, key))} ${amount}`)
    .join(" • ") : "Add a child first.";
}

function splitAmounts(child, amount) {
  const parts = jarKeys(child).map((key) => [key, Math.floor(amount * child.split[key] / 100)]);
  parts.find(([key]) => key === "spend")[1] += amount - parts.reduce((sum, [, value]) => sum + value, 0);
  return parts;
}

function P4() {
  if (state.paymentState !== "idle" && state.payment) return fundingStatusScreen();
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Family money</h2>
      <p class="screen-subtitle">Add demo money across your child’s jars.</p>
      <div class="stack">
         ${state.children.length ? `<label><span class="label">Select child</span><select class="input" name="topupChild">${state.children.map((child) => `<option ${child === activeChild() ? "selected" : ""}>${escapeHtml(child.name)}</option>`).join("")}</select></label>` : ""}
        <div class="hero-balance">
          <span class="eyebrow">Amount</span>
          <div class="amount-stepper" aria-label="Top-up amount">
            <input
              id="moneyAmount"
              class="amount amount-value"
              type="text"
              inputmode="numeric"
              pattern="[0-9,]*"
              value="${state.addMoneyAmount.toLocaleString()}"
              aria-label="Top-up amount"
              autocomplete="off"
            />
          </div>
          <div class="chips" style="justify-content:center;margin-top:6px">
            ${[100, 500, 1000]
              .map(
                (amount) =>
                   `<button class="chip ${state.addMoneyAmount === amount ? "active" : ""}" data-amount="${amount}">KSh ${amount.toLocaleString()}</button>`
              )
              .join("")}
          </div>
        </div>
         <fieldset class="card funding-methods">
           <legend>Funding method</legend>
           ${["M-Pesa", "Bank transfer"].map((method) => `<label><input type="radio" name="fundingMethod" value="${method}" ${state.paymentMethod === method ? "checked" : ""}> ${method}</label>`).join("")}
         </fieldset>
        <div class="status info jar-preview"><strong>Jar preview:</strong><br />${splitPreview()}</div>
         <label class="row"><input type="checkbox" name="simulateFailure"> Simulate a failed payment</label>
        ${guardianTransferForm()}
      </div>
    </section>`,
    parentNav("money"),
    false,
    `<button class="button full" data-action="pay" ${!state.children.length || !Number.isSafeInteger(state.addMoneyAmount) || state.addMoneyAmount <= 0 || Object.values(state.split).reduce((sum, pct) => sum + pct, 0) !== 100 ? "disabled" : ""}>
       Review ${formatMoney(state.addMoneyAmount)} top-up
    </button>`
  );
}

function P5() {
  const child = activeChild();
  if (!child) return phoneShell(`<section class="screen stack"><p>Add a child first.</p><button class="button" data-go="P2">Add a child</button></section>`, parentNav("money"));
  const total = Object.values(state.splitDraft).reduce((sum, amount) => sum + amount, 0);
  const rows = jarKeys(child);
  return phoneShell(
    `<section class="screen with-nav">
       <h2 class="screen-title">${escapeHtml(state.selectedChild)}’s jars</h2>
       <p class="screen-subtitle">Set up ${versionLabel(selectedVersion())} jars and choose where new money should go.</p>
      <div class="stack">
        <div class="card stack">
          <h3>Jar split</h3>
          ${rows
            .map(
              (key) => `
                <label class="split-row">
                  <span>${standardJars[key]?.[1] || escapeHtml(child.customJars[key]?.icon || "🏺")}</span>
                  <span><strong>${escapeHtml(jarName(child, key))}</strong><br /><span class="small-copy muted">${formatMoney(state.jars[key])}</span></span>
                   <input class="percentage-input" data-split="${key}" type="number" value="${state.splitDraft[key]}" min="0" max="100" required aria-label="${escapeHtml(jarName(child, key))} allocation percentage" />
                </label>`
            )
            .join("")}
          <div class="row between" style="padding-top:5px;border-top:1px solid #e6e9ef">
            <strong>Total</strong><strong data-split-total class="${total === 100 ? "positive" : "negative"}">${total}% ${total === 100 ? "✓" : ""}</strong>
          </div>
        </div>
         ${selectedVersion() !== "junior" && rows.length < demoRules.jarLimit ? `<form class="card stack" data-custom-jar>
            <strong>New jar for ${escapeHtml(child.name)}</strong><label><span class="label">Jar name</span><input class="input" name="name" required maxlength="35"></label>
           <label><span class="label">Icon</span><select class="input" name="icon"><option>🚌</option><option>🎁</option><option>🚲</option><option>📚</option><option>⚽</option></select></label>
           <label><span class="label">Target (optional KSh)</span><input class="input" name="target" type="number" min="1" step="1"></label>
           <button class="button outline">Create jar</button></form>` : `<p class="status info">${selectedVersion() === "junior" ? "Junior uses Spend, Save and Give." : "This child has reached the demo jar limit."}</p>`}
         ${Object.entries(child.customJars).map(([key, jar]) => `<div class="card row between"><span>${escapeHtml(jar.icon)} ${escapeHtml(jar.name)}${jar.target ? ` · Target ${formatMoney(jar.target)}` : ""}</span>
           <button class="button outline" data-delete-jar="${key}" ${child.jars[key] || child.requests.some((item) => item.status === "pending" && (item.from === key || item.to === key)) ? "disabled" : ""}>Remove empty jar</button></div>`).join("")}
         ${childMoneySettings(child)}
      </div>
    </section>`,
    parentNav("money"),
    false,
     `<button class="button full" type="submit" form="child-money-settings" ${total !== 100 ? "disabled" : ""}>Save changes</button>`
  );
}

const starterTasks = [
  ["tidy", "🛏️", "Tidy your room", 50, "Weekly"],
  ["read", "📚", "Read for 20 minutes", 30, "Daily"],
  ["supper", "🍽️", "Help with supper", 30, "Daily"],
  ["homework", "✏️", "Finish your homework", 0, "School days"],
  ["plants", "🌱", "Water the plants", 40, "Weekly"]
];

function taskLibrary() {
  return state.taskLibrary ||= starterTasks.map(([id, icon, title, reward, repeat]) => ({ id, icon, title, reward, repeat }));
}

function fundingStatusScreen() {
  const payment = state.payment;
  const status = state.paymentState;
  const title = {
    review: "Review demo top-up",
    loading: "Demo top-up pending",
    success: "Demo top-up confirmed",
    failed: "Demo top-up failed"
  }[status];
  const action = {
    review: `<button class="button full" data-action="confirm-payment">Confirm demo top-up</button>`,
    loading: "",
    success: `<button class="button full" data-go="P3">Done</button>`,
    failed: `<button class="button full" data-action="retry-payment">Try again</button>`
  }[status];
  return phoneShell(`<section class="screen stack funding-status">
    <h2 class="screen-title" tabindex="-1">${title}</h2>
    <p class="status ${status === "failed" ? "danger" : status === "success" ? "success" : "info"}" role="status">${
      {review: "Check the details below before confirming.", loading: "Waiting for simulated confirmation. Balances haven’t changed.", success: "Demo money was credited. No real money moved.", failed: "No balances changed. You can try again."}[status]
    }</p>
    <dl class="card funding-summary">
      <div><dt>Child</dt><dd>${escapeHtml(payment.child.name)}</dd></div>
      <div><dt>Method</dt><dd>${escapeHtml(payment.method)}</dd></div>
      <div><dt>Amount</dt><dd>${formatMoney(payment.amount)}</dd></div>
      <div><dt>Demo fee</dt><dd>${formatMoney(0)}</dd></div>
      <div><dt>Total</dt><dd>${formatMoney(payment.amount)}</dd></div>
      ${payment.reference ? `<div><dt>Reference</dt><dd>${escapeHtml(payment.reference)}</dd></div>` : ""}
    </dl>
    <div class="card"><strong>Jar breakdown</strong><dl class="funding-summary">
      ${payment.allocation.map(([jar, amount]) => `<div><dt>${escapeHtml(jarName(payment.child, jar))}</dt><dd>${formatMoney(amount)}</dd></div>`).join("")}
    </dl></div>
  </section>`, parentNav("money"), false, action);
}

function guardianTransferForm() {
  if (state.children.length < 2) return "";
  const options = state.children.map((child) => `<option>${escapeHtml(child.name)}</option>`).join("");
  return `<form class="card stack" data-guardian-transfer>
    <strong>Transfer between children</strong>
    <label><span class="label">From Spend</span><select class="input" name="from">${options}</select></label>
    <label><span class="label">To Spend</span><select class="input" name="to">${options}</select></label>
    ${requestAmount(false)}
    <label><span class="label">Guardian PIN</span><input class="input" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" required></label>
    <button class="button outline">Transfer demo money</button>
  </form>`;
}

function childMoneySettings(child) {
  return `<form id="child-money-settings" class="stack child-money-settings" data-child-settings data-owner="${escapeHtml(child.name)}">
    <fieldset class="card stack"><legend>Allowance</legend>
    <label><span class="label">Allowance (KSh)</span><input class="input" name="allowance" type="number" min="0" value="${child.allowance.amount}" required></label>
    <label><span class="label">Frequency</span><select class="input" name="frequency">${["Weekly", "Monthly"].map((value) => `<option ${value === child.allowance.frequency ? "selected" : ""}>${value}</option>`).join("")}</select></label>
    <label><span class="label">Repeats on</span><select class="input" name="day">${allowanceDays.map((value) => `<option value="${value}" ${value === child.allowance.day ? "selected" : ""}>${allowanceRecurrence(child.allowance.frequency, value)}</option>`).join("")}</select></label>
    <p class="small-copy muted" data-next-allowance>${nextAllowanceLabel(child.allowance)}</p>
    <button class="button outline" value="run">Save and run demo allowance</button>
    </fieldset>
    <fieldset class="card stack"><legend>Savings goal</legend>
    <label><span class="label">Goal name</span><input class="input" name="goal" required maxlength="60" value="${escapeHtml(child.goal.title)}"></label>
    <label><span class="label">Goal target (KSh)</span><input class="input" name="target" type="number" min="1" value="${child.goal.target}" required></label>
    <label><span class="label">Goal target date (optional)</span><input class="input" name="targetDate" type="date" value="${escapeHtml(child.goal.date || "")}"></label>
    </fieldset>
    <fieldset class="card stack"><legend>Permissions</legend>
    <label><span class="label">Flag requests over (KSh)</span><input class="input" name="large" type="number" min="0" value="${child.largeAmount}" required></label>
    <label class="row"><input type="checkbox" name="keepYounger" ${child.holdYounger ? "checked" : ""}> Keep the younger experience one extra year at age 9 or 13</label>
    ${selectedVersion() === "junior" ? "" : `<fieldset><legend>Allowed demo recipients</legend>${demoRecipients.map((name) => `<label class="row"><input type="checkbox" name="recipient" value="${name}" ${child.recipients.includes(name) ? "checked" : ""}> ${name}</label>`).join("")}</fieldset>`}
    </fieldset>
  </form>`;
}

const allowanceDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function allowanceRecurrence(frequency, day) {
  const weekday = allowanceDays.includes(day) ? day : "Friday";
  return frequency === "Monthly" ? `First ${weekday} of every month` : `Every ${weekday}`;
}

function nextAllowanceLabel({ amount, frequency, day }, today = new Date()) {
  if (!(Number(amount) > 0)) return "No allowance scheduled.";
  const weekday = (allowanceDays.indexOf(allowanceDays.includes(day) ? day : "Friday") + 1) % 7;
  const next = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (frequency === "Monthly") {
    next.setDate(1);
    next.setDate(1 + (weekday - next.getDay() + 7) % 7);
    if (next.getDate() < today.getDate()) {
      next.setMonth(next.getMonth() + 1, 1);
      next.setDate(1 + (weekday - next.getDay() + 7) % 7);
    }
  } else next.setDate(next.getDate() + (weekday - next.getDay() + 7) % 7);
  return `${allowanceRecurrence(frequency, day)}. Next scheduled date: ${next.toLocaleDateString("en-KE", { dateStyle: "long" })}. Demo payments run manually.`;
}

function hasUnsavedChildSettings() {
  const form = app.querySelector("[data-child-settings]");
  if (!form || form.dataset.saved) return false;
  return [...form.querySelectorAll("input, select"), ...app.querySelectorAll("[data-split]")].some((input) => {
    if (input.type === "checkbox") return input.checked !== input.defaultChecked;
    if (input instanceof HTMLSelectElement) return input.value !== ([...input.options].find((option) => option.defaultSelected) || input.options[0])?.value;
    if (input.hasAttribute("data-split")) return input.value !== String(activeChild()?.split[input.dataset.split]);
    return input.value !== input.defaultValue;
  });
}

function redrawJarSetup() {
  const form = app.querySelector("[data-child-settings]");
  const values = [...form.querySelectorAll("input, select")].map(({ value, checked }) => ({ value, checked }));
  const screen = app.querySelector(".phone > .screen");
  const top = screen.scrollTop;
  render();
  app.querySelectorAll("[data-child-settings] input, [data-child-settings] select").forEach((input, index) => {
    Object.assign(input, values[index]);
  });
  refreshAllowanceDate();
  app.querySelector(".phone > .screen").scrollTop = top;
}

function refreshAllowanceDate() {
  const form = app.querySelector("[data-child-settings]");
  if (!form) return;
  const { allowance, frequency, day } = form.elements;
  for (const option of day.options) option.textContent = allowanceRecurrence(frequency.value, option.value);
  form.querySelector("[data-next-allowance]").textContent = nextAllowanceLabel({
    amount: allowance.value, frequency: frequency.value, day: day.value
  });
}

function P6() {
  const template = taskLibrary().find((item) => item.id === state.taskTemplate);
  const editing = state.editTask?.task;
  const values = editing || template;
  const children = state.children;
  const selected = editing ? [state.editTask.child] : children.filter((child) => child.name === state.selectedChild);
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">${editing ? "Edit assigned task" : "New task"}</h2>
      <p class="screen-subtitle">A little job, praise and a reward.</p>
      ${editing ? "" : `<div class="chips">${taskLibrary().map((item) => `<button class="chip" data-task-template="${item.id}" aria-label="${escapeHtml(item.title)}">${escapeHtml(item.icon)}</button>`).join("")}</div>`}
      <form id="save-task" class="stack" data-task-form>
        <label><span class="label">Task title</span><input class="input" name="title" required maxlength="60" value="${escapeHtml(values?.title || "")}" /></label>
        <label><span class="label">Picture</span><select class="input" name="icon">${taskPictures.map(([icon, label]) => `<option value="${icon}" ${icon === (values?.icon || "⭐") ? "selected" : ""}>${icon} ${label}</option>`).join("")}</select></label>
        <label><span class="label">Optional note</span><textarea class="textarea" name="note" maxlength="160">${escapeHtml(editing?.note || "")}</textarea></label>
        <div class="field-grid">
          <label><span class="label">Reward (KSh 0 is fine)</span><input class="input" name="reward" value="${values?.reward ?? 0}" type="number" min="0" step="1" required /></label>
          <label><span class="label">Reward destination</span><select class="input" name="jar">${taskJarOptions(selected, editing?.jar || "save")}</select></label>
        </div>
        <div class="field-grid">
          <label><span class="label">Due date</span><input class="input" name="due" type="date" value="${escapeHtml(editing?.due || "")}"></label>
          <label><span class="label">Repeat</span><select class="input" name="repeat">${["Once", "Daily", "Weekly", "School days"].map((repeat) => `<option ${repeat === values?.repeat ? "selected" : ""}>${repeat}</option>`).join("")}</select></label>
        </div>
        ${editing ? `<p>For ${escapeHtml(state.editTask.child.name)}</p>` : `<fieldset><legend>For</legend>${children.map((child) => `<label class="row"><input type="checkbox" name="child" value="${escapeHtml(child.name)}" ${selected.includes(child) ? "checked" : ""}> ${escapeHtml(child.name)}</label>`).join("") || "Add a child first."}</fieldset>`}
        <p class="small-copy muted">Only jars shared by all selected children are shown. Normal split uses each child’s own allocation.</p>
      </form>
    </section>`,
    parentNav("tasks"),
    false,
    `<button class="button full" type="submit" form="save-task" ${children.length ? "" : "disabled"}>Save task</button>
     ${template ? `<button class="button outline full" type="submit" form="save-task" name="editTemplate" value="yes">Save changes to template</button>` : ""}`
  );
}

const taskPictures = [["⭐", "Star"], ["🛏️", "Tidy up"], ["📚", "Reading"], ["🍽️", "Kitchen"], ["✏️", "Homework"], ["🌱", "Garden"], ["🐾", "Pets"], ["🎨", "Creative"]];

function taskJarOptions(children, selected) {
  const first = children[0];
  const keys = first ? jarKeys(first).filter((key) => children.every((child) => jarKeys(child).includes(key))) : [];
  return `<option value="split">Use normal split</option>${keys.map((key) => `<option value="${escapeHtml(key)}" ${key === selected ? "selected" : ""}>${escapeHtml(jarName(first, key))}</option>`).join("")}`;
}

function P7() {
  const selected = state.children.find((child) => child.name === state.taskListChild);
  const children = selected ? [selected] : state.children;
  return phoneShell(
    `<section class="screen stack">
      <h2 class="screen-title">Tasks & rewards</h2>
      ${selected ? `<p class="screen-subtitle">For ${escapeHtml(selected.name)} · <button class="pin-help" type="button" data-action="show-all-tasks">Show all children</button></p>` : ""}
      <button class="button" data-task-template="">Create custom task</button>
      <button class="button outline" data-go="P9">Waiting for you (${inbox().length})</button>
       <div class="stack">${children.flatMap((child) => child.tasks.map((task) =>
        `<details class="card"><summary>${escapeHtml(child.name)} · ${escapeHtml(task.title)} <span class="badge">${escapeHtml(task.status)}</span></summary>
          <p>${task.reward ? formatMoney(task.reward) : "No money · earns praise"} · ${escapeHtml(task.repeat || "Once")} · ${task.due ? `Due ${escapeHtml(task.due)}` : "No due date"}</p>
          ${task.note ? `<p>${escapeHtml(task.note)}</p>` : ""}${task.feedback ? `<p>Guardian note: ${escapeHtml(task.feedback)}</p>` : ""}
          ${["Assigned", "Returned"].includes(task.status) ? `<div class="button-grid">
            <button class="button outline" data-manage-task="edit" data-task-id="${escapeHtml(task.id)}" data-task-child="${escapeHtml(child.name)}">Edit task</button>
            <button class="button outline" data-manage-task="cancel" data-task-id="${escapeHtml(task.id)}" data-task-child="${escapeHtml(child.name)}">Cancel task</button>
          </div>` : ""}
        </details>`)).join("")}</div>
      <h3>Ready-made task library</h3>
      ${taskLibrary().map((item) => `<div class="card stack"><strong>${escapeHtml(item.icon)} ${escapeHtml(item.title)} · ${formatMoney(item.reward)}</strong>
      <div class="button-grid"><button class="button outline" data-task-template="${item.id}">Use or edit</button><button class="button outline" data-delete-template="${item.id}">Delete</button></div></div>`).join("")}
    </section>`,
    parentNav("tasks")
  );
}

function P8() {
  const [firstChild] = state.children;
  const resetChild = state.children.find((child) => child.name === state.pinResetChild) || firstChild;
  const childChoices = state.children.map((child) => `
    <label class="pin-reset-profile">
      <img src="${avatarForChild(child.name).src}" alt="" />
      <strong>${escapeHtml(child.name)}</strong>
      <input name="childName" type="radio" value="${escapeHtml(child.name)}" ${child === resetChild ? "checked" : ""} required />
    </label>`).join("");

  return phoneShell(
    `<section class="screen with-nav settings-screen">
      <h2 class="screen-title">Settings</h2>
       <p class="screen-subtitle">Keep your family’s demo access safe.</p>
       <div class="stack settings-content">
        <div class="settings-group">
          ${guardianRecoveryInfo()}
          <form class="card stack" data-reset-child-pin>
           <strong>Reset a child’s PIN</strong>
           ${firstChild ? `
             ${state.children.length === 1 ? `<div>
               <span class="label">Child</span>
               <div class="pin-reset-profile">
                 <img src="${avatarForChild(firstChild.name).src}" alt="" />
                 <strong>${escapeHtml(firstChild.name)}</strong>
               </div>
               <input type="hidden" name="childName" value="${escapeHtml(firstChild.name)}" />
             </div>` : `<fieldset class="pin-reset-choices"><legend class="label">Choose a child</legend>${childChoices}</fieldset>`}
             <label><span class="label">Your guardian PIN</span><input class="input" name="guardianPin" type="password" inputmode="numeric" pattern="[0-9]{4}" required /></label>
             <label><span class="label">New child PIN</span><input class="input" name="newPin" type="password" inputmode="numeric" pattern="[0-9]{4}" required /></label>
             <button class="button outline full" type="submit">Reset child PIN</button>
             ${state.pinResetMessage ? `<div class="status ${state.pinResetError ? "danger" : "success"}" role="status">${escapeHtml(state.pinResetMessage)}</div>` : ""}
           ` : `<span class="small-copy muted">Add a child profile first.</span>`}
          </form>
        </div>
        <div class="settings-group">
        <div class="card"><strong>Guardian demo funds: ${formatMoney(state.rewardFunds ?? 10000)}</strong><p>Configure each child’s allowance and money rules from their profile.</p><button class="button outline" data-go="P3">Family profiles</button></div>
        <div><span class="label">Language</span>${customSelect(
          "language",
          [
            "English",
            { value: "Kiswahili", label: "Kiswahili · coming later", disabled: true }
          ],
          "Choose language"
        )}</div>
        <div class="status info">Try talking about one money choice together each week.</div>
        <button class="button outline full" data-go="K1">Switch to child mode</button>
        <div class="button-grid compact-actions">
          <button class="button danger" data-action="reset-family">Reset data</button>
          <button class="button outline" data-action="parent-logout">Log out</button>
        </div>
         ${state.resetMessage ? `<div class="status success">Family restored to its original state.</div>` : ""}
        </div>
       </div>
    </section>`,
    parentNav("settings")
  );
}

function K1() {
  return phoneShell(
    `<section class="screen child-login-screen">
       <img class="app-logo welcome-logo" src="assets/coincub-logo-transparent.png" alt="CoinCub logo" />
       <h2 class="screen-title">Child sign in</h2>
       <p class="screen-subtitle">Join your family on this device. Pick your animal and enter the PIN your guardian gave you.</p>
       <form id="child-pin-sign-in" class="stack" data-child-login>
         <div class="row profile-choices">
           ${state.children.map((child, index) => {
             const avatar = avatarForChild(child.name);
             const checked = state.loginChild ? state.loginChild === child.name : index === 0;
             return `<label class="profile-choice">
               <input type="radio" name="child" value="${escapeHtml(child.name)}"${checked ? " checked" : ""} />
               <span class="avatar character-avatar">
                  <img src="${avatar.src}" alt="" />
               </span>
               <strong class="profile-name">${escapeHtml(child.name)}</strong>
               <span class="profile-choice-check" aria-hidden="true">✓</span>
             </label>`;
           }).join("")}
         </div>
         ${state.children.length ? `<label><span class="label">Your 4-digit PIN</span><input class="input" name="childPin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" autocomplete="off" required title="Enter exactly 4 digits" /></label>` : `<div class="status info">Your guardian needs to create a child profile first.</div>`}
         ${state.childLoginError ? `<div class="status danger" role="alert">${escapeHtml(state.childLoginError)}</div>` : ""}
       </form>
        ${state.children.length ? `<details class="pin-help-details">
          <summary class="pin-help">Forgot PIN?</summary>
          <p>Ask your guardian to reset your PIN in <strong>Settings → Reset a child’s PIN</strong>.</p>
            <button class="pin-help" type="button" data-go="P1">I’m a guardian</button>
          </details>` : ""}
          ${state.children.length ? `<details class="pin-help-details child-invite-panel" ${state.inviteError ? "open" : ""}>
           <summary class="pin-help">First time? Use a demo invite</summary>
           <p class="small-copy">Use the one-time code your guardian created. If you already have a profile on this device, close this section to sign in with your PIN.</p>
           <form id="child-invite" class="stack" data-child-invite autocomplete="off">
             <label><span class="label">6-digit invite code</span><input class="input" name="inviteCode" autocomplete="off" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></label>
             <label><span class="label">Your 4-digit PIN</span><input class="input" name="invitePin" autocomplete="off" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required></label>
             ${state.inviteError ? `<p class="status danger" role="alert">${escapeHtml(state.inviteError)}</p>` : ""}
           </form>
          </details>` : ""}
          <button class="button outline full child-tour-entry" type="button" data-action="choose-child-tour" aria-haspopup="dialog">Just exploring? Take a tour</button>
          ${childTourPicker()}
    </section>`,
    "",
    false,
    `<button class="button full" type="submit" data-child-entry-submit form="${state.inviteError ? "child-invite" : "child-pin-sign-in"}" ${state.children.length ? "" : "disabled"}>${state.inviteError ? "Use invite" : "Sign in"}</button>`
  );
}

function jarCard(key, icon, name) {
  const colours = {
    spend: "var(--spend)",
    save: "var(--save)",
    give: "var(--give)",
    wishlist: "var(--wishlist)"
  };
  return `
    <button class="jar-card jar-tone-${escapeHtml(key)}" style="--jar:${colours[key] || "var(--teal)"}" data-jar="${escapeHtml(key)}">
      <span class="jar-icon">${icon}</span>
      <span class="jar-name">${escapeHtml(name)}</span>
      <span class="jar-value">${formatMoney(state.jars[key]).replace("KSh ", "")}</span>
    </button>`;
}

const childTourVersions = [
  ["junior", "🦁", "Ages 6–8"],
  ["coincub", "🐘", "Ages 9–12"],
  ["roar", "🦒", "Ages 13–17"]
];

const childTourSteps = [
  { code: "K2", title: "Home", text: "Tap a jar to see what it’s for and what’s inside." },
  { code: "K3", title: "Earn", text: "Try “I did it!” to see how a job goes to a guardian for review." },
  { code: "K4", title: "Goals", text: "See how close you are to your goal. Try putting some demo money toward it." },
  { code: "K9", title: "Play", text: "Try a game or read a money tip. Games don’t change your jar balances." }
];

function childTourPicker() {
  return `<dialog class="demo-dialog child-tour-picker" aria-labelledby="child-tour-title">
    <h2 id="child-tour-title">Take a CoinCub tour</h2>
    <p>Pick a version to try with a sample profile. No PIN or invite code needed. Anything you do in the tour stays separate from your family’s profiles.</p>
    <div class="stack">
      ${childTourVersions.map(([version, icon, ages]) => `<button class="button outline full" type="button" data-child-tour-version="${version}">
        <span aria-hidden="true">${icon}</span> ${versionLabel(version)} · ${ages}
      </button>`).join("")}
    </div>
    <form method="dialog"><button class="pin-help" type="submit">Back to sign in</button></form>
  </dialog>`;
}

function childTourGuide(version) {
  const { step } = state.childTour;
  const entry = childTourSteps[step];
  const next = childTourSteps[step + 1];
  return `<section class="child-tour-guide" aria-labelledby="child-tour-step">
    <h2 id="child-tour-step" tabindex="-1">${versionLabel(version)} tour · ${step + 1} of ${childTourSteps.length}: ${entry.title}</h2>
    <p>${entry.text}</p>
    <div class="row between">
      <button class="button small" type="button" data-action="next-child-tour">${next ? `Next: ${next.title}` : "Finish tour"}</button>
      <button class="pin-help" type="button" data-action="exit-child-tour">Exit tour</button>
    </div>
  </section>`;
}

function startChildTour(version) {
  state.childTour = { family: familySnapshot(), temporary: state.temporaryDemo, selectedChild: state.selectedChild, step: 0 };
  startTemporaryDemo();
  const sample = state.children.find((child) => versionForChild(child) === version);
  selectChild(sample.name);
  sample.activated = true;
  if (version !== "junior") {
    sample.tasks.push({ id: "tour-task", icon: "🧹", title: version === "roar" ? "Help with the weekly shop" : "Help tidy the kitchen", reward: 50, jar: "save", status: "Assigned" });
    sample.goal.saved = Math.min(sample.jars.wishlist, sample.goal.target);
  }
  state.parentLoggedIn = false;
  state.childLoggedIn = true;
  state.firstChildWelcome = false;
  state.gameIndex = undefined;
  state.requestDraft = null;
  state.requestId = "";
  navigate("K2");
}

function restoreChildTour() {
  const { family, temporary, selectedChild } = state.childTour;
  state.childTour = null;
  state.temporaryDemo = temporary;
  restoreFamily(family);
  state.selectedChild = selectedChild;
  selectChild(selectedChild);
  state.parentLoggedIn = false;
  state.childLoggedIn = false;
}

function listenButton() {
  return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window
    ? `<button type="button" class="listen-button" data-action="read-screen" aria-label="Listen" title="Listen" aria-pressed="false">🔊</button>`
    : "";
}

function childHomeOptions(readAloud = false) {
  return `<div class="child-home-options">
    ${readAloud ? listenButton() : ""}
    ${state.childTour ? "" : `
    <details class="child-home-menu"><summary aria-label="More options">⋯</summary>
      <div><button type="button" data-action="ask-guardian-help">Ask your guardian for help</button><button type="button" data-go="P1">Guardian mode</button><button type="button" data-action="child-logout">Sign out</button></div>
    </details>`}
  </div>`;
}

function juniorHeader(title, actions = "") {
  return `<header class="junior-header">
      <img src="${avatarForChild().src}" alt="" />
      <h2 class="screen-title">${escapeHtml(title)}</h2>
      ${actions}
    </header>`;
}

function juniorHome(child, pending, latest) {
  const jobs = child.tasks.filter((task) => !["Done", "Cancelled"].includes(task.status)).length;
  const { title, saved, target } = child.goal;
  const progress = Math.min(100, Math.round(saved / target * 100));
  return phoneShell(`<section class="screen junior-home">
    ${juniorHeader(`Hi, ${child.name}!`, childHomeOptions(true))}
    <p class="read-aloud-message" role="status" aria-live="polite"></p>
    <div class="hero-balance balance-card"><span class="muted">My money</span><span class="amount">${formatMoney(totalBalance())}</span></div>
    <div class="jar-grid" aria-label="My jars">
      ${jarKeys(child).map((key) => jarCard(key, standardJars[key][1], jarName(child, key))).join("")}
    </div>
    <button class="junior-goal" data-go="K4">
      <strong>Saving for ${escapeHtml(title)}</strong>
      <span class="junior-goal-track" aria-hidden="true"><span style="width:${progress}%"></span></span>
      <span>${formatMoney(saved)} of ${formatMoney(target)}</span>
    </button>
    ${pending.length || latest ? `<details class="junior-updates">
      <summary>${pending.length ? `⏳ Waiting for your guardian (${pending.length})` : "Request update"}</summary>
      ${pending.map((item) => `<button data-request="${escapeHtml(item.id)}">${escapeHtml(requestLabel(child, item))} →</button>`).join("")}
      ${latest ? `<button data-request="${escapeHtml(latest.id)}">${latest.status === "completed" ? "Your guardian said yes!" : "Not this time"} →</button>` : ""}
    </details>` : ""}
    <div class="junior-home-actions">
      <button class="button secondary" data-go="K3">⭐ My jobs${jobs ? ` (${jobs})` : ""}</button>
      <button class="button outline" data-action="daily-tip">💡 Today’s tip</button>
    </div>
  </section>`, childNav("home"), true);
}

function K2() {
  const child = activeChild();
  const activeAvatar = avatarForChild();
  const version = selectedVersion();
  const copy = versionCopy(version);
  const pending = child.requests.filter((item) => item.status === "pending");
  const latest = child.requests.filter((item) => ["completed", "declined"].includes(item.status)).at(-1);
  if (version === "junior") return juniorHome(child, pending, latest);
  const month = new Date();
  const cashflow = child.history.filter((entry) => {
    const date = new Date(entry.time);
    return date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear() && !entry.internal;
  }).reduce((totals, entry) => {
    totals[entry.amount >= 0 ? "income" : "outgoing"] += Math.abs(entry.amount);
    return totals;
  }, { income: 0, outgoing: 0 });
  return phoneShell(
    `<section class="screen with-nav older-child-home">
         <div class="older-child-header">
       <div class="cub-hero">
         <div class="cub-copy">
            <span class="eyebrow">${versionLabel(version)}</span>
             <h2 class="screen-title">${state.firstChildWelcome ? "Welcome" : "Habari"}, ${escapeHtml(child.name)}!</h2>
             <span class="cub-message">${copy.greeting}</span>
        </div>
          <div class="cub-character"><img src="${activeAvatar.src}" alt="${activeAvatar.alt}" /></div>
        </div>
        ${childHomeOptions()}
      </div>
        ${child.childVersionNotice === version ? `<div class="celebration">
          <strong>🎉 You’ve grown up a level!</strong>
          <span>Welcome to ${versionLabel(version)}. Your money, goals and badges are still here.</span>
          <button type="button" class="button outline small" data-action="dismiss-child-version">Got it</button>
        </div>` : ""}
        <div class="stack older-child-content">
           <div class="hero-balance balance-card"><span class="muted">Total balance</span><span class="amount">${formatMoney(totalBalance())}</span><span>Spendable: ${formatMoney(available(child, "spend"))}</span></div>
          ${version === "coincub" ? `<div class="card version-feature"><span class="eyebrow">This week's challenge</span><strong>Can you save before you spend?</strong><button class="button small" data-go="K3">See my tasks →</button></div>` : ""}
         <div class="jar-grid">
            ${jarKeys(child).map((key) => jarCard(key, standardJars[key]?.[1] || child.customJars[key]?.icon || "🏺", jarName(child, key))).join("")}
         </div>
          <button class="button secondary full older-child-money-action" data-go="K7">Move or pay money</button>
         <button class="card goal-summary" data-go="K4"><strong>🎯 Saving for: ${escapeHtml(child.goal.title)}</strong><span>${formatMoney(child.goal.saved)} of ${formatMoney(child.goal.target)}</span></button>
         ${pending.map((item) => `<button class="status warning" data-request="${escapeHtml(item.id)}">⏳ Waiting for your guardian · ${escapeHtml(requestLabel(child, item))}</button>`).join("")}
         ${latest ? `<button class="status info" data-request="${escapeHtml(latest.id)}">${latest.status === "completed" ? "Your guardian said yes!" : "Not this time"} →</button>` : ""}
           <button class="card highlight older-child-tip" data-action="daily-tip">💡 Tip of the day · ${escapeHtml(activeTips()[dailyTipIndex()].title)}</button>
          ${version === "roar" ? `<div class="card stack"><strong>Monthly cash flow</strong><div class="row between"><span>Money in</span><strong>${formatMoney(cashflow.income)}</strong></div><div class="row between"><span>Money out</span><strong>${formatMoney(cashflow.outgoing)}</strong></div></div>
            <details class="card" ${state.budgetNotice ? "open" : ""}><summary>Monthly budget plan</summary>
              <form class="stack" data-budget-plan>
                <p>Plan what you’d use for each category. Saving this plan doesn’t move money.</p>
                ${budgetCategories.map(([key, label]) => `<label><span class="label">${label} (KSh)</span><input class="input" name="${key}" type="number" min="0" step="1" value="${child.budget?.[key] || 0}" required></label>`).join("")}
                <p>Planned total: <strong>${formatMoney(Object.values(child.budget || {}).reduce((total, amount) => total + amount, 0))}</strong></p>
                ${state.budgetNotice ? `<p class="status success" role="status">Your monthly plan is saved.</p>` : ""}
                <button class="button outline">Save monthly plan</button>
              </form>
            </details>` : ""}
      </div>
    </section>`,
     childNav("home"),
    true
  );
}

const budgetCategories = [["needs", "Needs"], ["wants", "Wants"], ["saving", "Saving"], ["giving", "Giving"]];

function K3() {
  const child = activeChild();
  const junior = selectedVersion() === "junior";
  return phoneShell(`<section class="screen child-jobs">
    ${junior ? juniorHeader("My jobs") : `<header class="child-jobs-heading"><h2 class="screen-title">My tasks</h2></header>`}
    <p class="child-jobs-intro">${junior ? "Do a job, then tap “I did it!”" : "Send finished tasks to your guardian."}</p>
    <ul class="child-job-list">
       ${child.tasks.filter((task) => task.status !== "Cancelled").map((task) => `<li class="child-job">
        <span class="child-job-icon" aria-hidden="true">${escapeHtml(task.icon)}</span>
        <div class="child-job-info">
          <strong>${escapeHtml(task.title)}</strong>
          <span class="child-job-meta">${task.reward ? formatMoney(task.reward) : "No money · earns praise"}${task.due ? ` · Due ${escapeHtml(new Date(`${task.due}T00:00:00`).toLocaleDateString("en-KE", { day: "numeric", month: "short" }))}` : ""}</span>
          ${task.note ? `<p>${escapeHtml(task.note)}</p>` : ""}
          ${task.feedback ? `<p>Your guardian: ${escapeHtml(task.feedback)}</p>` : ""}
          ${["Assigned", "Returned"].includes(task.status) ? "" : `<span class="child-job-status">${task.status === "Submitted" ? "⏳ Waiting for your guardian" : "⭐ Well done!"}</span>`}
        </div>
        ${["Assigned", "Returned"].includes(task.status) ? `<button class="button child-job-action" data-submit-task="${escapeHtml(task.id)}">I did it!</button>` : ""}
      </li>`).join("") || `<li class="child-job-empty">Your guardian hasn’t added any ${junior ? "jobs" : "tasks"} yet.</li>`}
    </ul>
  </section>`, childNav("earn"), true);
}

function K4() {
  const child = activeChild();
  const junior = selectedVersion() === "junior";
  const goals = junior ? [child.goal] : [child.goal, ...child.extraGoals];
  const goal = goals.find((item) => item.id === state.activeGoalId) || child.goal;
  const progress = Math.min(100, Math.round(goal.saved / goal.target * 100));
  return phoneShell(
    `<section class="screen with-nav goal-screen">
      <h2 class="screen-title">${junior ? "My goal" : "My goals"}</h2>
      <div class="stack">
        ${goals.length > 1 ? `<label><span class="label">Choose a goal</span><select class="input" name="activeGoal">${goals.map((item) => `<option value="${escapeHtml(item.id)}" ${item === goal ? "selected" : ""}>${escapeHtml(item.title)}</option>`).join("")}</select></label>` : ""}
        <div class="card soft-blue" style="text-align:center">
          <div class="goal-picture" aria-hidden="true">${escapeHtml(goal.icon || (junior ? "⚽" : "🚲"))}</div>
           <h3>${escapeHtml(goal.title)}</h3>
           <div class="amount">${formatMoney(goal.saved)}</div>
            <div class="muted">of ${formatMoney(goal.target)} · ${progress}%${goal.date ? ` · by ${escapeHtml(goal.date)}` : ""}</div>
          <div class="progress" style="margin:13px 0 8px"><span style="width:${progress}%"></span></div>
          ${progress < 100 ? `<p>${formatMoney(goal.target - goal.saved)} to go${progress >= 50 ? " · You’re halfway there!" : ""}</p>` : ""}
        </div>
        ${
           progress >= 100
             ? `<div class="celebration"><span class="emoji">🏆</span><strong>You reached your goal!</strong><span class="small-copy">Amazing saving. Ask your guardian what happens next.</span></div>`
              : `<form id="goal-contribution" class="stack" data-money-request="goal">
                 <input type="hidden" name="goalId" value="${escapeHtml(goal.id)}">
                 ${requestAmount(junior, [5, 10, 20], available(child, "spend"))}
              </form>`
        }
         <div class="status info">Goal money goes to ${junior ? "Save" : "Wishlist"} after your guardian approves.
           ${goal.savedInSave ? `${formatMoney(goal.savedInSave)} already saved for this goal stays in your Save jar.` : ""}
         </div>
         ${selectedVersion() === "roar" && goal.date && goal.saved < goal.target ? `<div class="card"><strong>Monthly saving plan</strong><p>Set aside about ${formatMoney(monthlySaving(goal))} per month to reach this goal by ${escapeHtml(goal.date)}.</p></div>` : ""}
         <details class="card"><summary>${junior ? "Choose a new goal" : "Request a new goal"}</summary>
           <form class="stack" data-child-support="new-goal">
             ${junior ? `<fieldset><legend>Pick a picture</legend>${pictureChoices("preset", [["Football", "⚽", "Football"], ["Bicycle", "🚲", "Bicycle"], ["Books", "📚", "Books"]])}</fieldset>
               <fieldset><legend>Pick a target</legend>${pictureChoices("target", [300, 600, 1000].map((amount) => [amount, "🪙", formatMoney(amount)]))}</fieldset>` :
               `<label><span class="label">Goal name</span><input class="input" name="title" maxlength="60" required></label>
               <label><span class="label">Target (KSh)</span><input class="input" name="target" type="number" min="1" step="1" required></label>
               <label><span class="label">Target date (optional)</span><input class="input" name="date" type="date"></label>
               <label><span class="label">Picture</span><select class="input" name="icon">${["🎯", "⚽", "🚲", "📚"].map((icon) => `<option>${icon}</option>`).join("")}</select></label>`}
             <p class="small-copy muted">${junior ? "If approved, this replaces your current goal. Your jar money stays where it is." : "Your guardian will review the goal before it’s added."}</p>
             <button class="button outline">Ask your guardian</button>
           </form>
         </details>
      </div>
    </section>`,
    childNav("goals"),
    true,
    progress < 100 ? `<button class="button full" type="submit" form="goal-contribution">Ask to add money from Spend</button>` : ""
  );
}

function K5() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Give jar</h2>
      <p class="screen-subtitle">A little kindness can mean a lot.</p>
      <div class="stack">
        <div class="give-hero">
          <div><span class="eyebrow">Your Give jar</span><span class="amount">${formatMoney(state.jars.give)}</span><span class="muted">ready to share</span></div>
          <img src="assets/characters/cheetah.webp" alt="A cheerful cheetah holding a Give jar" />
        </div>
         <form class="card stack" data-money-request="give">
           <label><span class="label">Choose a sample cause</span><select class="input" name="to">${demoCauses.map((cause) => `<option>${cause}</option>`).join("")}</select></label>
           ${requestAmount(true, [20, 50, 100], available(activeChild(), "give"))}
           <button class="button full">Review giving request</button>
         </form>
         <div class="status info">This records offline giving after approval. No payment is sent.</div>
      </div>
    </section>`,
     childNav("home"),
    true
  );
}

function K6() {
  const tipList = activeTips();
  const currentTip = state.tipIndex % tipList.length;
  const activeAvatar = avatarForChild();
  const junior = selectedVersion() === "junior";
  const copy = versionCopy(selectedVersion());
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Money tips</h2>
      <p class="screen-subtitle">${copy.tip}</p>
      <div class="stack">
        <div class="tip-card">
          ${junior ? "" : `<span class="tip-illustration"><img src="${activeAvatar.src}" alt="" /></span>`}
          <div class="tip-pages">
            ${tipList.map((tip, index) => tipPage(tip, index === currentTip, junior ? tip.icon || juniorTipPictures[index - tips.length] : "")).join("")}
          </div>
        </div>
        <div class="row between tip-pagination">
          <button class="button outline small" data-action="tip-prev">← Previous tip</button>
          <span class="badge">Card ${currentTip + 1} of ${tipList.length}</span>
          <button class="button outline small" data-action="tip-next">Next →</button>
        </div>
      </div>
    </section>`,
    childNav("play"),
    true
  );
}

function monthlySaving(goal, today = new Date()) {
  const date = new Date(`${goal.date}T12:00`);
  const months = Math.max(1, (date.getFullYear() - today.getFullYear()) * 12 + date.getMonth() - today.getMonth() + 1);
  return Math.ceil((goal.target - goal.saved) / months);
}

const juniorTipPictures = ["🛒", "🪙", "💵", "⏳", "change-coins", "🧹", "🔒", "🏷️", "🙋", "🧸", "🪙", "🖼️", "📱"];
const juniorTipAnswers = { "Reach a goal": "🎯", "Spend faster": "🛒", Yes: "👍", No: "✋", Need: "👟", Want: "🎁",
  "They do": "🌱", Never: "✋", Others: "🤝", Nobody: "✋" };

function tipPage(tip, active, picture) {
  const answer = active ? state.tipAnswer : "";
  const retry = Boolean(tip.correct && answer !== tip.correct);
  const retryMessage = "Try the other choice.";
  return `<div class="tip-page"${active ? "" : " inert"}>
    ${picture ? `<span class="tip-illustration tip-topic-picture" aria-hidden="true">${picture === "change-coins" ? changeCoinsIllustration() : picture}</span>` : ""}
    <h3>${tip.title}</h3>
    <p>${tip.text}</p>
    ${tip.question ? `<strong>${tip.question}</strong>
      <div class="button-grid tip-options">
        ${tip.options.map((option) => `<button class="button ${answer === option ? "" : "outline"}" data-answer="${option}">${picture && juniorTipAnswers[option] ? `<span aria-hidden="true">${juniorTipAnswers[option]} </span>` : ""}${option}</button>`).join("")}
      </div>
      <div class="status tip-feedback ${retry ? "info" : "success"}${answer ? "" : " tip-feedback-empty"}">
        <span aria-hidden="true">${retryMessage}</span>
        <span role="status">${answer ? (retry ? retryMessage : "Good thinking!") : ""}</span>
      </div>` : ""}
  </div>`;
}

function changeCoinsIllustration() {
  return `<svg class="tip-change-coins" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
    <polygon points="27,19 68,19 77,36 68,52 27,52 19,44 19,27" fill="#fff6dc" stroke="#875715" stroke-width="2"/>
    <circle cx="26" cy="35.5" r="2" fill="#875715"/>
    <text x="49" y="40" text-anchor="middle" fill="#3b260f" font-size="13" font-weight="800">15</text>
    <circle cx="22" cy="64" r="15" fill="#ffd36c" stroke="#875715" stroke-width="2"/>
    <text x="22" y="68.5" text-anchor="middle" fill="#3b260f" font-size="13" font-weight="800">20</text>
    <path d="M41 64h13m-5-5 5 5-5 5" fill="none" stroke="#08786f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="73" cy="64" r="14" fill="#d8f2ea" stroke="#08786f" stroke-width="2"/>
    <text x="73" y="68.5" text-anchor="middle" fill="#07564f" font-size="13" font-weight="800">5</text>
    <text x="22" y="89" text-anchor="middle" fill="#3b260f" font-size="9">Pay</text>
    <text x="73" y="89" text-anchor="middle" fill="#07564f" font-size="9">Change</text>
  </svg>`;
}

function requestAmount(tapOnly, options, limit = Infinity) {
  if (!tapOnly) return `<label><span class="label">Amount (KSh)</span><input class="input" name="amount" type="number" min="1" step="1" required></label>`;
  return `<fieldset><legend>Choose coins</legend>${pictureChoices("amount", options.map((amount) => [amount, "🪙", formatMoney(amount), amount > limit]))}
    ${options.every((amount) => amount > limit) ? `<p class="small-copy muted">There isn’t enough available for these amounts.</p>` : ""}
  </fieldset>`;
}

function pictureChoices(name, choices) {
  return `<div class="picture-choices">${choices.map(([value, icon, label, disabled]) => `<label>
    <input type="radio" name="${name}" value="${escapeHtml(value)}" ${disabled ? "disabled" : "required"}>
    <span aria-hidden="true">${escapeHtml(icon)}</span><strong>${escapeHtml(label)}</strong>
  </label>`).join("")}</div>`;
}

const juniorIntro = [
  { icon: "🛍️", text: "Spend is money you can use." },
  { icon: "🌱", text: "Save is money you keep for later." },
  { icon: "💜", text: "Ask your guardian before money moves." }
];

function K10() {
  const child = activeChild();
  const step = state.introStep || 0;
  const picture = juniorIntro[step];
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">Welcome to CoinCub, ${escapeHtml(child.name)}!</h2>
    <div class="card junior-intro-picture" data-intro-swipe tabindex="0" role="group" aria-label="Picture ${step + 1} of ${juniorIntro.length}" aria-describedby="junior-intro-hint" aria-keyshortcuts="ArrowLeft ArrowRight">
      <img class="activation-cub" src="assets/characters/lion-cub.webp" alt="" draggable="false">
      <p data-intro-text><span aria-hidden="true">${picture.icon}</span> ${picture.text}</p>
      <span class="badge">Picture ${step + 1} of ${juniorIntro.length}</span>
    </div>
    <p class="small-copy muted" id="junior-intro-hint">Swipe left for the next picture or right to go back.</p>
  </section>`, "", true,
  `<button class="button full" data-action="activate-child">${step < juniorIntro.length - 1 ? "Next picture" : "Go to my home"}</button>`);
}

function jarOptions(child, keys = jarKeys(child)) {
  return keys.map((key) => `<option value="${escapeHtml(key)}">${escapeHtml(jarName(child, key))}</option>`).join("");
}

function K7() {
  const child = activeChild();
  const key = state.jarKey || "spend";
  const junior = selectedVersion() === "junior";
  const destinations = jarKeys(child).filter((jar) => jar !== key);
  const siblings = state.children.filter((entry) => entry !== child);
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">${junior ? "My " : ""}${escapeHtml(jarName(child, key))} jar</h2>
    <p class="screen-subtitle">${escapeHtml(standardJars[key]?.[2] || "A jar your guardian made")}</p>
    <div class="hero-balance ${junior ? `junior-jar-panel jar-tone-${key}` : ""}">${junior ? `<span class="goal-picture" aria-hidden="true">${standardJars[key]?.[1] || "🏺"}</span>` : ""}
      <span class="amount">${formatMoney(child.jars[key])}</span><span>Available: ${formatMoney(available(child, key))}</span>${child.customJars[key]?.target ? `<span>Target: ${formatMoney(child.customJars[key].target)}</span>` : ""}</div>
    <div class="card stack"><strong>Jar history</strong>
    ${child.history.filter((entry) => entry.key === key).slice(0, 5).map((entry) => `<div class="row between"><span>${escapeHtml(entry.title)}</span><strong>${entry.amount < 0 ? "−" : "+"}${formatMoney(Math.abs(entry.amount))}</strong></div>`).join("") || "<span>No activity yet.</span>"}</div>
    <details class="card" name="jar-actions" ${junior ? "" : "open"}><summary>Move money</summary>
    <form class="stack" data-money-request="move">
      ${junior ? `<fieldset><legend>To which jar?</legend>${pictureChoices("to", destinations.map((jar) => [jar, standardJars[jar][1], jarName(child, jar)]))}</fieldset>` :
        `<label><span class="label">To jar</span><select class="input" name="to">${jarOptions(child, destinations)}</select></label>`}
      ${requestAmount(junior, [5, 10, 20, 50], available(child, key))}
      <button class="button">Review jar move</button>
    </form></details>
    ${key === "give" ? `<button class="button outline" data-go="K5">Give</button>` : ""}
    ${key === "save" || key === "wishlist" ? `<button class="button outline" data-go="K4">My goal</button>` : ""}
    ${key === "spend" && !junior ? `<form class="card stack" data-money-request="payment"><strong>Pay someone</strong>
      ${child.recipients.length ? `<label><span class="label">Registered recipient</span><select class="input" name="to">${child.recipients.map((recipient) => `<option>${escapeHtml(recipient)}</option>`).join("")}</select></label>
      ${requestAmount(false)}<button class="button">Review payment</button>` : `<span>No registered places are allowed yet.</span><button class="button outline" type="button" data-action="show-recipient-help">Ask your guardian to add a place</button>`}
    </form>` : ""}
    ${state.showRecipientHelp && !junior && key === "spend" ? `<form class="card stack" data-child-support="add-recipient">
      <label><span class="label">Choose a registered place</span><select class="input" name="recipient">${demoRecipients.filter((name) => !child.recipients.includes(name)).map((name) => `<option>${escapeHtml(name)}</option>`).join("")}</select></label>
      <button class="button outline">Send request</button>
    </form>` : ""}
    ${["spend", "give"].includes(key) && siblings.length ? `<details class="card" name="jar-actions"><summary>Send to a sibling</summary>
    <form class="stack" data-money-request="sibling">
      ${junior ? `<fieldset><legend>Who is it for?</legend>${pictureChoices("to", siblings.map((entry) => [entry.name, "👋", entry.name]))}</fieldset>` :
      `<label><span class="label">Sibling</span><select class="input" name="to">${siblings.map((entry) => `<option>${escapeHtml(entry.name)}</option>`).join("")}</select></label>`}
      ${junior ? "" : `<label><span class="label">Message (optional)</span><input class="input" name="reason" maxlength="100"></label>`}
      ${requestAmount(junior, [5, 10, 20, 50], available(child, key))}
      <button class="button">Review sibling transfer</button>
    </form></details>` : ""}
  </section>`, childNav("home"), true);
}

function K8() {
  const child = activeChild();
  const draft = state.requestDraft;
  const request = draft || child.requests.find((item) => item.id === state.requestId) || child.requests.at(-1);
  const pending = request?.status === "pending";
  const title = draft ? "Review request" : {
    pending: "Sent to your guardian!", completed: "Your guardian said yes!", declined: "Not this time", cancelled: "Request cancelled"
  }[request?.status] || "My requests";
  return phoneShell(`<section class="screen stack">
    <h2 class="screen-title">${title}</h2>
    ${request ? `<div class="card stack ${selectedVersion() === "junior" && request.from ? `junior-request jar-tone-${escapeHtml(request.from)}` : ""}"><strong>${escapeHtml(requestLabel(child, request))}</strong>
      ${draft?.from ? `<span>Available now: ${formatMoney(available(child, draft.from))}</span><span>Left after approval: ${formatMoney(available(child, draft.from) - draft.amount)}</span>` : ""}
      ${pending ? `<ol class="request-steps"><li>✓ You asked</li><li>Your guardian checks</li><li>${request.from ? "Money moves if approved" : "See their answer"}</li></ol><p>${request.from ? "Nothing moves until your guardian says yes." : "You can see your guardian’s answer here."}</p>` : ""}
      ${request.reason ? `<span>Message: ${escapeHtml(request.reason)}</span>` : ""}
      ${request.note ? `<span>Your guardian: ${escapeHtml(request.note)}</span>` : ""}
    </div>` : "<p>No requests yet.</p>"}
    ${pending ? `<button class="button outline" data-cancel-request="${escapeHtml(request.id)}">Cancel request</button>` : ""}
    ${state.requestError ? `<p class="status danger" role="alert">${escapeHtml(state.requestError)}</p>` : ""}
  </section>`, childNav("home"), true,
  draft ? `<button class="button full" data-action="send-request">Ask your guardian</button>` :
    `<button class="button full" data-go="K2">Back home</button>`);
}

const templates = { P0, P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, K1, K2, K3, K4, K5, K6, K7, K8, K9, K10, K11 };

function sideNavigation() {
  return Object.entries(screens)
    .map(
      ([mode, list]) => `
        <div class="screen-group">
           <div class="screen-group-title">${mode === "parent" ? "Guardian" : "Child"} screens <span>${list.length}</span></div>
          <div class="screen-list">
            ${list
              .map(
                ([code, name]) => `
                  <button class="screen-link ${state.current === code ? "active" : ""}" data-go="${code}">
                    <span class="screen-code">${code}</span><span class="screen-name">${name}</span>
                  </button>`
              )
              .join("")}
          </div>
        </div>`
    )
    .join("");
}

function familySnapshot() {
  return {
    guardianAccount: state.parentAccount,
    guardianName: state.parentName,
    guardianReturn: state.guardianReturn,
    children: state.children,
    demoFamily: state.demoFamily,
    taskLibrary: taskLibrary(),
    rewardFunds: state.rewardFunds
  };
}

const previewDevices = [
  { label: "Android phone", width: 360, height: 800 },
  { label: "iPhone", width: 390, height: 844 },
  { label: "iPad portrait", width: 820, height: 1180 },
  { label: "iPad landscape", width: 1180, height: 820 }
];

function startGuidedPreview() {
  app.innerHTML = `
    <div class="review-preview">
      <aside class="prototype-panel review-guide" aria-label="Client flow guide">
        <div class="brand-lockup">
          <img class="app-logo sidebar-logo" src="assets/coincub-logo-transparent.png" alt="" />
           <div><h1>CoinCub</h1><p>Client flow guide</p></div>
        </div>
        <div class="mode-note"><strong>Demo only.</strong> Use invented details and demo money.</div>
        <h2>How to review</h2>
        <ol class="review-steps">
          <li><strong>Guardian:</strong> Choose <strong>Create account</strong> or tap <strong>Just exploring?</strong> to use the demo family. Then explore profiles, money, tasks and approvals.</li>
          <li><strong>Child:</strong> Choose an avatar and enter that child’s PIN, or tap <strong>Just exploring? Take a tour</strong> to try any age group.</li>
          <li><strong>Try an approval:</strong> Make a request as the child, then return to the guardian inbox to approve it.</li>
        </ol>
        <p class="panel-copy">Sample PINs: Guardian <strong>1234</strong> · Amani <strong>1111</strong> · Baraka <strong>2222</strong> · Nia <strong>3333</strong>.</p>
        <nav aria-label="Prototype screens">
          <p class="review-nav-note">Click any screen to try it with a sample family. No PIN needed for these shortcuts.</p>
          ${sideNavigation()}
        </nav>
      </aside>
      <section class="review-workspace" aria-label="Device preview">
        <header class="review-toolbar">
          <div><span class="review-kicker">Device preview</span><h2 data-review-screen>${screenName("P0")}</h2></div>
          <label class="review-device"><span>Device size</span>
            <select>${previewDevices.map(({ label, width, height }, index) => `<option value="${index}">${label} · ${width} × ${height}</option>`).join("")}</select>
          </label>
        </header>
        <div class="review-stage"><div class="review-viewport"><iframe title="Interactive CoinCub device preview"></iframe></div></div>
      </section>
    </div>`;

  const guide = app.querySelector(".review-guide");
  const select = app.querySelector(".review-device select");
  const stage = app.querySelector(".review-stage");
  const viewport = app.querySelector(".review-viewport");
  const device = viewport.querySelector("iframe");
  const activeLabel = app.querySelector("[data-review-screen]");

  function resizeDevice() {
    const { width, height } = previewDevices[Number(select.value)];
    const scale = Math.max(0.35, Math.min(1, (stage.clientWidth - 32) / width, (stage.clientHeight - 32) / height));
    device.width = width;
    device.height = height;
    device.style.transform = `scale(${scale})`;
    viewport.style.width = `${width * scale}px`;
    viewport.style.height = `${height * scale}px`;
  }

  select.addEventListener("change", resizeDevice);
  new ResizeObserver(resizeDevice).observe(stage);
  guide.addEventListener("click", (event) => {
    const shortcut = event.target.closest("[data-go]");
    if (!shortcut) return;
    event.stopPropagation();
    device.contentWindow.postMessage({ reviewNavigate: shortcut.dataset.go }, location.origin);
  });
  window.addEventListener("message", (event) => {
    if (event.source !== device.contentWindow || event.origin !== location.origin) return;
    const code = event.data?.reviewScreen;
    if (!Object.hasOwn(templates, code)) return;
    activeLabel.textContent = screenName(code);
    guide.querySelectorAll("[data-go]").forEach((button) => {
      const active = button.dataset.go === code;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
  });

  resizeDevice();
  device.src = "index.html?app=1";
}

function readSavedFamily(key) {
  try {
    const family = JSON.parse(localStorage.getItem(key) || "null");
    if (!Array.isArray(family?.children) || !family.children.every((child) =>
      typeof child?.name === "string" && typeof child.pin === "string" &&
      ageFromBirthday(child.birthday) !== null && child.jars && child.split)) return null;
    family.guardianAccount ||= family.parentAccount || null;
    return family;
  } catch {
    return null;
  }
}

function findGuardianFamily(contact, includeTemporary = false) {
  if (!contact) return null;
  const current = guardianContact(state.parentAccount?.contact) === contact;
  if (includeTemporary && state.temporaryDemo && current) return familySnapshot();
  const saved = readSavedFamily(guardianStorageKey(contact));
  if (guardianContact(saved?.guardianAccount?.contact) === contact) return saved;
  if (!contact.includes("@")) {
    try {
      const email = localStorage.getItem(guardianMobileKey(contact));
      const linked = email && readSavedFamily(guardianStorageKey(email));
      if (linked?.guardianAccount?.mobile === contact) return linked;
    } catch {
      // Local storage can be disabled.
    }
  }
  const recent = readSavedFamily(demoStorageKey);
  if (guardianContact(recent?.guardianAccount?.contact) === contact) return recent;
  return current && !state.temporaryDemo ? familySnapshot() : null;
}

function restoreFamily(family) {
  state.paymentState = "idle";
  state.payment = null;
  state.children = family.children.map(prepareChild);
  state.parentAccount = family.guardianAccount;
  state.parentName = family.guardianName || family.parentName || "Guardian";
  state.guardianReturn = Boolean(family.guardianReturn && state.parentAccount);
  state.demoFamily = Boolean(family.demoFamily);
  if (state.demoFamily && state.parentAccount?.contact === demoGuardian.contact) {
    state.parentAccount.recoveryCode ||= demoGuardian.recoveryCode;
  }
  state.taskLibrary = family.taskLibrary;
  state.rewardFunds = family.rewardFunds;
  if (state.children.length) selectChild(state.children[0].name);
}

function startTemporaryDemo() {
  state.temporaryDemo = true;
  restoreFamily({ guardianAccount: { ...demoGuardian }, children: initialChildren(), demoFamily: true });
}

function navigateReviewScreen(code) {
  if (!confirmChildSettingsExit(code)) return;
  if (state.childTour) restoreChildTour();
  if (["P0", "P1", "K1"].includes(code)) {
    if (code === "P1") state.childLoggedIn = false;
    navigate(code, false, true);
    return;
  }
  if (!state.temporaryDemo || !state.children.length) startTemporaryDemo();
  state.childLoggedIn = isChildScreen(code);
  state.parentLoggedIn = !state.childLoggedIn;
  state.guardianReturn = state.childLoggedIn;
  if (state.childLoggedIn) {
    if (!activeChild()) selectChild(state.children[0].name);
    if (code === "K10") {
      if (!state.children.some((child) => versionForChild(child) === "junior")) startTemporaryDemo();
      selectChild(state.children.find((child) => versionForChild(child) === "junior").name);
      state.guardianReturn = true;
      state.introStep = 0;
    } else activeChild().activated = true;
  }
  navigate(code, false, true);
}

let lastSavedFamily = "";
let lastSavedAccount = "";

function saveFamily() {
  if (state.temporaryDemo) return;
  try {
    const family = familySnapshot();
    const serialized = JSON.stringify(family);
    if (serialized === lastSavedFamily) return;
    const contact = guardianContact(family.guardianAccount?.contact);
    if (contact) {
      const { guardianReturn, ...accountFamily } = family;
      const account = JSON.stringify(accountFamily);
      if (account !== lastSavedAccount) {
        localStorage.setItem(guardianStorageKey(contact), account);
        lastSavedAccount = account;
      }
      if (family.guardianAccount.mobile) localStorage.setItem(guardianMobileKey(family.guardianAccount.mobile), contact);
      localStorage.setItem(demoStorageKey, serialized);
    } else if (!readSavedFamily(demoStorageKey)?.guardianAccount) {
      localStorage.setItem(demoStorageKey, serialized);
    }
    lastSavedFamily = serialized;
  } catch {
    // Private browsing can disable local storage; this remains a temporary demo.
  }
}

function render() {
  stopReadAloud();
  state.children.forEach(updateChildVersion);
  saveFamily();
  const activeScreen = templates[state.current] || P3;
  const review = new URLSearchParams(location.search).has("review");
  app.innerHTML = `
    <div class="prototype-layout ${review ? "" : "customer-preview"}">
      <aside class="prototype-panel">
        <div class="brand-lockup">
           <img class="app-logo sidebar-logo" src="assets/coincub-logo-transparent.png" alt="" />
           <div><h1>CoinCub</h1><p>Local visual prototype</p></div>
        </div>
        <p class="panel-kicker">Prototype 1 · Design preview</p>
        <h2>Learn money skills through colourful jars.</h2>
         <p class="panel-copy">Explore the guardian and child experiences using the screen list below. Actions inside the phone are clickable.</p>
        <div class="mode-note"><strong>No real money or data.</strong><br />This browser prototype is for understanding the layout and flows—not the production Android app.</div>
        ${sideNavigation()}
      </aside>
      <section class="preview-area">
        <header class="preview-toolbar">
           <div><h2>${state.current} · ${screenName(state.current)}</h2><p>${isChildScreen(state.current) ? "Child experience · warm, simple and encouraging" : "Guardian experience · calm, clear and in control"}</p></div>
          <div class="view-switch" aria-label="Switch preview">
             <button class="${state.previewMode === "parent" ? "active" : ""}" data-go="P1">Guardian</button>
             <button class="${state.previewMode === "child" ? "active" : ""}" data-go="K1">Child</button>
          </div>
        </header>
        ${mobileReviewNavigation()}
        <div class="preview-stage">${activeScreen()}</div>
      </section>
     </div>`;
  if (window.parent !== window && new URLSearchParams(location.search).has("app")) {
    window.parent.postMessage({ reviewScreen: state.current }, location.origin);
  }
}

let readAloudSpeech = null;
let readAloudTimer;

function stopReadAloud() {
  if (!readAloudSpeech) return;
  window.clearTimeout(readAloudTimer);
  readAloudSpeech = null;
  window.speechSynthesis.cancel();
}

function readJuniorScreen(button) {
  const message = app.querySelector(".read-aloud-message");
  const setListening = (listening) => {
    button.setAttribute("aria-pressed", String(listening));
    button.setAttribute("aria-label", listening ? "Stop listening" : "Listen");
    button.title = listening ? "Stop listening" : "Listen";
    button.textContent = listening ? "■" : "🔊";
  };
  if (readAloudSpeech) {
    stopReadAloud();
    setListening(false);
    return;
  }

  const child = activeChild();
  const jars = jarKeys(child).map((key) => `${jarName(child, key)}: ${child.jars[key]} shillings.`);
  const goal = child.goal;
  let narration = [`Hi, ${child.name}! You have ${totalBalance()} Kenyan shillings in your jars.`,
    ...jars, `You have saved ${goal.saved} of ${goal.target} shillings for ${goal.title}.`].join(" ");
  if (state.current === "K10") {
    narration = juniorIntro[state.introStep || 0].text;
  } else if (state.current === "K6") {
    const tipList = activeTips();
    const tip = tipList[state.tipIndex % tipList.length];
    narration = [tip.title + ".", tip.text, tip.question, ...tip.options.map((option) => `${option}.`)].filter(Boolean).join(" ");
  } else if (state.current !== "K2") {
    const screen = app.querySelector(".phone > .screen");
    const selectedChoices = [...screen.querySelectorAll("select")].map((select) => select.selectedOptions[0]?.textContent);
    const actions = app.querySelector(".phone > .screen-actions")?.innerText || "";
    const copy = screen.cloneNode(true);
    copy.querySelectorAll("select, [inert], [aria-hidden='true'], details:not([open]) > :not(summary)").forEach((element) => element.remove());
    narration = [copy.textContent.replace(/\s+/g, " ").trim(), ...selectedChoices, actions].filter(Boolean).join(". ");
  }
  if (state.childTour) narration = `${childTourSteps[state.childTour.step].text} ${narration}`;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const english = voices.filter((voice) => /^en\b/i.test(voice.lang));
  const voice = english.find((entry) => entry.localService && /^en-KE$/i.test(entry.lang)) ||
    english.find((entry) => entry.localService && entry.default) ||
    english.find((entry) => entry.localService) || english[0] || voices.find((entry) => entry.default);

  const speech = new SpeechSynthesisUtterance(narration);
  if (voice) speech.voice = voice;
  speech.lang = voice?.lang || "en-US";
  speech.rate = 0.9;
  const finish = (failed = false) => {
    if (readAloudSpeech !== speech) return;
    window.clearTimeout(readAloudTimer);
    readAloudSpeech = null;
    setListening(false);
    if (failed) message.textContent = "Read-aloud couldn’t start. Check that your device has a text-to-speech voice.";
  };
  speech.onstart = () => window.clearTimeout(readAloudTimer);
  speech.onend = () => finish();
  speech.onerror = () => finish(true);
  message.textContent = "";
  readAloudSpeech = speech;
  setListening(true);
  readAloudTimer = window.setTimeout(() => {
    finish(true);
    synth.cancel();
  }, 4500);
  synth.speak(speech);
}

function answerGame(choice, restoreFocus = false) {
  const game = games[selectedVersion()]?.[state.gameIndex];
  if (!state.childLoggedIn || !game?.[2][state.gameRound]) return;
  if (choice === "1") {
    state.gameRound += 1;
    state.gameFeedback = "";
    if (state.gameRound === game[2].length && !activeChild().badges.includes(game[0])) activeChild().badges.push(game[0]);
  } else state.gameFeedback = "Try the other choice.";
  render();
  if (restoreFocus) (app.querySelector("[data-swipe-card]") || app.querySelector('[data-action="leave-game"]'))?.focus();
}

let swipeGesture = null;

function stepJuniorIntro(direction, focusSelector) {
  const step = (state.introStep || 0) + direction;
  if (step < 0 || step >= juniorIntro.length) return false;
  state.introStep = step;
  render();
  if (focusSelector) app.querySelector(focusSelector)?.focus();
  return true;
}

function commitCardSwipe(card, direction, restoreFocus = false) {
  if (card.classList.contains("swipe-departing")) return;
  const finish = () => {
    if (card.isConnected) answerGame(card.dataset[direction], restoreFocus);
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return;
  }
  const sign = direction === "left" ? -1 : 1;
  card.classList.remove("swipe-dragging");
  card.classList.add("swipe-departing");
  card.dataset.swipeSide = direction;
  card.style.setProperty("--swipe-x", `${sign * (card.offsetWidth + 48)}px`);
  card.style.setProperty("--swipe-turn", `${sign * 18}deg`);
  window.setTimeout(finish, 180);
}

app.addEventListener("pointerdown", (event) => {
  const card = event.target.closest("[data-swipe-card], [data-intro-swipe]");
  if (!card || !event.isPrimary || event.button !== 0 || card.classList.contains("swipe-departing")) return;
  swipeGesture = { card, pointer: event.pointerId, x: event.clientX, y: event.clientY };
  card.setPointerCapture(event.pointerId);
  card.classList.add("swipe-dragging");
});

app.addEventListener("pointermove", (event) => {
  if (swipeGesture?.pointer !== event.pointerId) return;
  const { card, x } = swipeGesture;
  if (card.hasAttribute("data-intro-swipe")) return;
  const distance = event.clientX - x;
  card.style.setProperty("--swipe-x", `${distance}px`);
  card.style.setProperty("--swipe-turn", `${Math.max(-14, Math.min(14, distance / 12))}deg`);
  card.dataset.swipeSide = Math.abs(distance) < 12 ? "" : distance < 0 ? "left" : "right";
});

function releaseSwipe(event) {
  if (swipeGesture?.pointer !== event.pointerId) return;
  const { card, x, y } = swipeGesture;
  swipeGesture = null;
  const distance = event.clientX - x;
  card.classList.remove("swipe-dragging");
  if (event.type === "pointerup" && Math.abs(distance) >= 48 && Math.abs(distance) > Math.abs(event.clientY - y)) {
    if (card.hasAttribute("data-intro-swipe")) stepJuniorIntro(distance < 0 ? 1 : -1);
    else commitCardSwipe(card, distance < 0 ? "left" : "right");
    return;
  }
  card.style.removeProperty("--swipe-x");
  card.style.removeProperty("--swipe-turn");
  delete card.dataset.swipeSide;
}

app.addEventListener("pointerup", releaseSwipe);
app.addEventListener("pointercancel", releaseSwipe);
app.addEventListener("lostpointercapture", releaseSwipe);
app.addEventListener("keydown", (event) => {
  const card = event.target.closest("[data-swipe-card], [data-intro-swipe]");
  if (!card || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const left = event.key === "ArrowLeft";
  if (card.hasAttribute("data-intro-swipe")) stepJuniorIntro(left ? 1 : -1, "[data-intro-swipe]");
  else commitCardSwipe(card, left ? "left" : "right", true);
});

app.addEventListener("error", (event) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const source = image.getAttribute("src");
  if (source && /^assets\/characters\/[a-z-]+\.webp$/.test(source)) {
    image.src = source.replace(/\.webp$/, ".png");
  }
}, true);

app.addEventListener("click", (event) => {
  const control = event.target.closest("button");
  if (control?.hasAttribute("data-child-tour-version") && state.current === "K1") {
    const version = control.dataset.childTourVersion;
    if (childTourVersions.some(([key]) => key === version)) startChildTour(version);
    return;
  }
  if (control?.hasAttribute("data-identity-step") && state.parentLoggedIn && state.current === "P10") {
    state.previewIdentityStatus = control.dataset.identityStep;
    state.identityPage = state.previewIdentityStatus === "In progress" ? "details" : "";
    render();
    focusScreenHeading();
    return;
  }
  if (control?.hasAttribute("data-identity-page") && state.parentLoggedIn && state.current === "P10") {
    state.identityPage = control.dataset.identityPage;
    render();
    focusScreenHeading();
    return;
  }
  if (control?.hasAttribute("data-onboarding-preview") && state.current === "P10" && state.parentLoggedIn) {
    state.onboardingPreview = control.dataset.onboardingPreview;
    state.identityPage = "";
    state.reviewSampleProduct = false;
    render();
    focusScreenHeading();
    return;
  }
  if (control?.hasAttribute("data-dismiss-version") && state.parentLoggedIn) {
    const child = state.children.find((entry) => entry.name === control.dataset.dismissVersion);
    if (child) delete child.versionNotice;
    render();
    return;
  }
  if (control?.hasAttribute("data-jar") && state.childLoggedIn) {
    state.jarKey = control.dataset.jar;
    navigate("K7");
    return;
  }
  if (control?.hasAttribute("data-request") && state.childLoggedIn) {
    state.requestDraft = null;
    state.requestId = control.dataset.request;
    navigate("K8");
    return;
  }
  if (control?.hasAttribute("data-cancel-request") && state.childLoggedIn) {
    const request = activeChild().requests.find((item) => item.id === control.dataset.cancelRequest);
    if (request?.status === "pending") request.status = "cancelled";
    render();
    return;
  }
  if (control?.hasAttribute("data-submit-task") && state.childLoggedIn) {
    const task = activeChild().tasks.find((item) => item.id === control.dataset.submitTask);
    if (task && ["Assigned", "Returned"].includes(task.status)) {
      task.status = "Submitted";
      task.time = Date.now();
    }
    render();
    return;
  }
  if (control?.hasAttribute("data-task-template") && state.parentLoggedIn) {
    state.editTask = null;
    state.taskTemplate = control.dataset.taskTemplate;
    navigate("P6");
    return;
  }
  if (control?.hasAttribute("data-manage-task") && state.parentLoggedIn) {
    const child = state.children.find((entry) => entry.name === control.dataset.taskChild);
    const task = child?.tasks.find((entry) => entry.id === control.dataset.taskId);
    if (!task || !["Assigned", "Returned"].includes(task.status)) return;
    if (control.dataset.manageTask === "edit") {
      state.taskTemplate = "";
      state.editTask = { child, task };
      navigate("P6");
    } else if (window.confirm(`Cancel “${task.title}” for ${child.name}?`)) {
      task.status = "Cancelled";
      render();
    }
    return;
  }
  if (control?.hasAttribute("data-delete-template") && state.parentLoggedIn) {
    if (window.confirm("Remove this template from your demo task library?")) {
      state.taskLibrary = taskLibrary().filter((item) => item.id !== control.dataset.deleteTemplate);
      render();
    }
    return;
  }
  if (control?.hasAttribute("data-delete-jar") && state.parentLoggedIn) {
    const child = activeChild();
    const key = control.dataset.deleteJar;
    if (child?.customJars[key] && child.jars[key] === 0 &&
        !child.requests.some((item) => item.status === "pending" && (item.from === key || item.to === key)) &&
        window.confirm(`Remove ${jarName(child, key)}? Its history will stay in recent activity.`)) {
      child.split.spend += child.split[key];
      state.splitDraft.spend += state.splitDraft[key];
      delete child.split[key];
      delete state.splitDraft[key];
      delete child.jars[key];
      delete child.customJars[key];
      redrawJarSetup();
    }
    return;
  }
  if (control?.hasAttribute("data-game") && state.childLoggedIn) {
    state.gameIndex = Number(control.dataset.game);
    state.gameRound = 0;
    state.gameFeedback = "";
    render();
    return;
  }
  if (control?.hasAttribute("data-swipe-direction")) {
    const card = app.querySelector("[data-swipe-card]");
    if (card) commitCardSwipe(card, control.dataset.swipeDirection, event.detail === 0);
    return;
  }
  if (control?.hasAttribute("data-game-answer")) {
    answerGame(control.dataset.gameAnswer);
    return;
  }
  const go = event.target.closest("[data-go]");
  if (go) {
    navigate(go.dataset.go);
    return;
  }

  const avatar = event.target.closest("[data-avatar]");
  if (avatar) {
    state.childDraft.avatar = avatar.dataset.avatar;
    render();
    return;
  }

  const setupChild = event.target.closest("[data-setup-child]");
  if (setupChild) {
    selectChild(setupChild.dataset.setupChild);
    navigate("P11");
    return;
  }

  const selectOption = event.target.closest("[data-select-value]");
  if (selectOption) {
    state.selections[selectOption.dataset.selectId] = selectOption.dataset.selectValue;
    if (selectOption.dataset.selectId === "topupChild") selectChild(selectOption.dataset.selectValue);
    state.openSelect = null;
    render();
    return;
  }

  const amount = event.target.closest("[data-amount]");
  if (amount) {
    state.addMoneyAmount = Number(amount.dataset.amount);
    state.paymentState = "idle";
    render();
    return;
  }

  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    state[toggle.dataset.toggle] = !state[toggle.dataset.toggle];
    render();
    return;
  }

  const answer = event.target.closest("[data-answer]");
  if (answer) {
    state.tipAnswer = answer.dataset.answer;
    render();
    return;
  }

  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "toggle-guardian-pin") {
    const pin = control.form.elements.pin;
    const show = pin.type === "password";
    pin.type = show ? "text" : "password";
    control.setAttribute("aria-label", show ? "Hide guardian PIN" : "Show guardian PIN");
    return;
  }
  if (action === "choose-child-tour" && state.current === "K1") {
    app.querySelector(".child-tour-picker").showModal();
    return;
  }
  if (state.childTour && ["next-child-tour", "exit-child-tour"].includes(action)) {
    const next = action === "next-child-tour" && childTourSteps[state.childTour.step + 1];
    navigate(next ? next.code : "K1");
    if (!next) app.querySelector(".child-tour-entry").focus();
    return;
  }
  if (action === "open-discovery") {
    app.querySelector("#coincub-discovery")?.showModal();
    return;
  }
  if (action === "create-child-invitation" && state.parentLoggedIn && activeChild()) {
    let code;
    do { code = demoCode(); } while (state.children.some((child) => child.invitation?.code === code));
    activeChild().invitation = { code, expires: Date.now() + 10 * 60 * 1000 };
    render();
    return;
  }
  if (action === "top-up-this-child" && state.parentLoggedIn) {
    state.selections.topupChild = activeChild()?.name;
    navigate("P4");
    return;
  }
  if (action === "open-child-goal-settings" && state.parentLoggedIn) {
    navigate("P5");
    app.querySelector('[name="goal"]')?.focus();
    return;
  }
  if (action === "open-this-child-tasks" && state.parentLoggedIn) {
    state.taskListChild = activeChild()?.name;
    navigate("P7");
    return;
  }
  if (action === "show-all-tasks" && state.parentLoggedIn) {
    state.taskListChild = "";
    render();
    return;
  }
  if (action === "review-sample-product" || action === "edit-sample-product") {
    state.reviewSampleProduct = action === "review-sample-product";
    render();
    return;
  }
  if (action === "preview-sharia-interest" && state.parentLoggedIn) {
    state.previewShariaInterest = true;
    render();
    return;
  }
  if (action === "app-back") {
    goBack();
    return;
  }
  if (action === "read-screen") {
    readJuniorScreen(control);
    return;
  }
  if (action === "show-recipient-help") {
    state.showRecipientHelp = true;
    render();
    app.querySelector("[data-child-support='add-recipient'] select")?.focus();
    return;
  }
  if (action === "ask-guardian-help" && state.childLoggedIn) {
    const pending = activeChild().requests.find((item) => item.type === "help" && item.status === "pending");
    state.requestDraft = pending ? null : { type: "help" };
    state.requestId = pending?.id || "";
    state.requestError = "";
    navigate("K8");
    return;
  }
  if (action === "leave-game") {
    state.gameIndex = undefined;
    render();
  }
  if (action === "daily-tip") {
    state.tipIndex = dailyTipIndex();
    state.tipAnswer = "";
    navigate("K6");
  }
  if (action === "activate-child" && state.childLoggedIn) {
    if (selectedVersion() === "junior" && stepJuniorIntro(1, '[data-action="activate-child"]')) return;
    activeChild().activated = true;
    navigate("K2");
  }
  if (action === "dismiss-child-version" && state.childLoggedIn) {
    delete activeChild().childVersionNotice;
    render();
  }
  if (action === "send-request" && state.requestDraft) {
    if (!submitRequest(activeChild(), state.requestDraft)) {
      state.requestError = state.requestDraft.from ? "There isn’t enough available in this jar." : "A request like this is already waiting for your guardian.";
      render();
    }
  }

  if (action === "toggle-select") {
    const trigger = event.target.closest("[data-select-id]");
    const selectId = trigger.dataset.selectId;
    const willOpen = state.openSelect !== selectId;

    if (state.openSelect) {
      const previousTrigger = app.querySelector(`[data-select-id="${state.openSelect}"]`);
      const previousSelect = previousTrigger?.closest(".custom-select");
      const previousShell = previousSelect?.querySelector(".select-menu-shell");
      previousSelect?.classList.remove("open");
      previousTrigger?.setAttribute("aria-expanded", "false");
      previousShell?.setAttribute("aria-hidden", "true");
      previousShell?.setAttribute("inert", "");
    }

    const currentSelect = trigger.closest(".custom-select");
    const currentShell = currentSelect.querySelector(".select-menu-shell");
    currentSelect.classList.toggle("open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
    currentShell.setAttribute("aria-hidden", String(!willOpen));
    currentShell.toggleAttribute("inert", !willOpen);
    state.openSelect = willOpen ? selectId : null;

    if (willOpen) {
      window.requestAnimationFrame(() => {
        trigger.scrollIntoView({
          block: "nearest",
          behavior: "smooth"
        });
      });
    }
    return;
  }

  if (action === "mobile-menu") {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    const trigger = event.target.closest("[data-action='mobile-menu']");
    const menu = app.querySelector(".mobile-screen-menu");
    trigger.setAttribute("aria-expanded", String(state.mobileMenuOpen));
    menu.classList.toggle("open", state.mobileMenuOpen);
    menu.toggleAttribute("inert", !state.mobileMenuOpen);
    return;
  }

  if (action === "mobile-prev" || action === "mobile-next") {
    const mode = isChildScreen(state.current) ? "child" : "parent";
    const list = screens[mode];
    const currentIndex = list.findIndex(([code]) => code === state.current);
    const offset = action === "mobile-prev" ? -1 : 1;
    const nextIndex = Math.max(0, Math.min(list.length - 1, currentIndex + offset));
    navigate(list[nextIndex][0]);
    return;
  }

  if (action === "auth-mode") {
    resumeSignupDraft();
    return;
  }

  if (action === "signup-policy") {
    event.preventDefault();
    app.querySelector(event.target.closest("a").hash)?.showModal();
    return;
  }

  if (action === "resend-signup-code" || action === "change-signup-mobile") {
    showGuardianSignupStep(action === "change-signup-mobile" ? "signup-change-mobile" : state.authMode);
    return;
  }

  if (action === "forgot-guardian-pin") {
    state.authContact = app.querySelector("#guardian-auth [name='contact']")?.value || "";
    state.authMode = "recover";
    state.authError = "";
    state.recoveryNotice = "";
    render();
    return;
  }

  if (action === "demo-family") {
    if (state.childLoggedIn || state.current !== "P1" || state.authMode !== "login") return;
    const family = findGuardianFamily(demoGuardian.contact);
    state.temporaryDemo = state.temporaryDemo || state.guardianReturn ||
      Boolean(state.parentAccount && !state.demoFamily) ||
      Boolean(family && (!family.demoFamily || family.guardianAccount.pin !== demoGuardian.pin));
    if (state.temporaryDemo || (appOnly && window.parent !== window)) {
      startTemporaryDemo();
    } else if (family) {
      restoreFamily(family);
    }
    state.parentLoggedIn = true;
    state.demoFamily = true;
    state.guardianReturn = false;
    state.parentAccount ||= { ...demoGuardian };
    if (state.children.length === 0) state.children = initialChildren().map(prepareChild);
    selectChild(state.children[0].name);
    navigate("P3");
    return;
  }

  if (action === "parent-logout") {
    state.parentLoggedIn = false;
    state.childLoggedIn = false;
    navigate("P0");
    return;
  }

  if (action === "child-logout") {
    navigate("P0");
    return;
  }

  if (action === "pay") {
    const child = activeChild();
    const amount = state.addMoneyAmount;
    if (!state.parentLoggedIn || state.paymentState !== "idle" || !child || !Number.isSafeInteger(amount) || amount <= 0 ||
        Object.values(child.split).reduce((sum, pct) => sum + pct, 0) !== 100) return;
    state.payment = { child, amount, allocation: splitAmounts(child, amount), method: state.paymentMethod,
      fail: app.querySelector('[name="simulateFailure"]').checked };
    state.paymentState = "review";
    render();
    app.querySelector(".funding-status .screen-title")?.focus();
    return;
  }

  if (action === "retry-payment") {
    state.paymentState = "idle";
    state.payment = null;
    render();
    return;
  }

  if (action === "confirm-payment" && state.parentLoggedIn && state.paymentState === "review") {
    const payment = state.payment;
    state.paymentState = "loading";
    render();
    window.setTimeout(() => {
      if (state.payment !== payment) return;
      if (!state.children.includes(payment.child)) {
        state.paymentState = "idle";
        state.payment = null;
      } else if (payment.fail || payment.allocation.some(([jar]) => !jarKeys(payment.child).includes(jar))) {
        state.paymentState = "failed";
      } else {
        payment.reference = `DEMO-${Date.now()}`;
        for (const [jar, amount] of payment.allocation) {
          if (amount) record(payment.child, jar, amount, `${payment.method} top-up`, payment.reference);
        }
        state.paymentState = "success";
      }
      if (state.current === "P4") {
        render();
        app.querySelector(".funding-status .screen-title")?.focus();
      } else {
        state.paymentState = "idle";
        state.payment = null;
        saveFamily();
      }
    }, 1300);
    return;
  }

  if (action === "reset-family") {
    if (!window.confirm("Replace this family’s local demo data with the sample family?")) return;
    state.jars = { spend: 300, save: 400, give: 150, wishlist: 1000 };
    state.split = { spend: 30, save: 40, give: 10, wishlist: 20 };
    state.taskLibrary = undefined;
    state.rewardFunds = undefined;
    state.selectedChild = "Amani";
    state.children = initialChildren().map(prepareChild);
    selectChild("Amani");
    state.demoFamily = true;
    state.childDraft = { name: "", birthday: "", avatar: "lion", pin: "", holdYounger: false };
    state.childError = "";
    state.openSelect = null;
    state.selections = {
      topupChild: "Amani",
      taskJar: "Save",
      taskChild: "Amani",
      taskRepeat: "Weekly",
      language: "English",
      moveFrom: "Save",
      moveTo: "Wishlist"
    };
    state.resetMessage = true;
    render();
  }

  if (action === "tip-prev") {
    state.tipIndex = (state.tipIndex - 1 + activeTips().length) % activeTips().length;
    state.tipAnswer = "";
    render();
  }

  if (action === "tip-next") {
    state.tipIndex = (state.tipIndex + 1) % activeTips().length;
    state.tipAnswer = "";
    render();
  }
});

app.addEventListener("submit", (event) => {
  const form = event.target;
  if (form.matches("[data-identity-evidence]")) {
    event.preventDefault();
    if (state.parentLoggedIn && state.current === "P10") {
      state.previewIdentityStatus = form.dataset.identityEvidence === "missing" ? "Pending review" : "Submitted";
      state.identityPage = "";
      render();
    }
    return;
  }
  if (form.matches("[data-budget-plan]")) {
    event.preventDefault();
    if (!state.childLoggedIn || selectedVersion() !== "roar") return;
    const fields = new FormData(form);
    const budget = Object.fromEntries(budgetCategories.map(([key]) => [key, Number(fields.get(key))]));
    if (!Object.values(budget).every((amount) => Number.isSafeInteger(amount) && amount >= 0)) return;
    activeChild().budget = budget;
    state.budgetNotice = true;
    render();
    app.querySelector("[data-budget-plan] [role='status']")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (form.matches("[data-child-support]")) {
    event.preventDefault();
    if (!state.childLoggedIn) return;
    const fields = new FormData(form);
    const type = form.dataset.childSupport;
    const child = activeChild();
    if (type === "new-goal") {
      const preset = fields.get("preset");
      const title = String(preset || fields.get("title") || "").trim();
      const target = Number(fields.get("target"));
      if (!title || !Number.isSafeInteger(target) || target < 1) return;
      const icon = { Football: "⚽", Bicycle: "🚲", Books: "📚" }[preset] || fields.get("icon") || "🎯";
      state.requestDraft = { type, goal: { title, target, date: fields.get("date") || "", icon, saved: 0 } };
    } else {
      const to = fields.get("recipient");
      if (!demoRecipients.includes(to) || child.recipients.includes(to)) return;
      state.requestDraft = { type, to };
    }
    state.requestError = "";
    navigate("K8");
    return;
  }
  if (form.matches("[data-guardian-signup]")) {
    event.preventDefault();
    submitGuardianSignup(new FormData(form));
    return;
  }
  if (form.matches("[data-guardian-recovery]")) {
    event.preventDefault();
    if (state.current !== "P1" || state.authMode !== "recover") return;
    const fields = new FormData(form);
    state.authContact = String(fields.get("contact") || "").trim();
    const contact = guardianContact(state.authContact);
    const returning = state.guardianReturn;
    const family = state.childLoggedIn && ![guardianContact(state.parentAccount?.contact), state.parentAccount?.mobile].includes(contact)
      ? null : findGuardianFamily(contact, state.childLoggedIn);
    const account = family?.guardianAccount;
    const code = String(fields.get("recoveryCode") || "").trim().toUpperCase();
    const pin = String(fields.get("newPin") || "");
    if (!account?.recoveryCode || account.recoveryCode !== code) {
      state.authError = "That account and recovery code didn’t match. Check both and try again.";
    } else if (!/^\d{4}$/.test(pin) || pin !== fields.get("confirmPin")) {
      state.authError = "Enter the same four-digit PIN in both fields.";
    } else {
      if (!state.childLoggedIn) state.temporaryDemo = false;
      restoreFamily(family);
      state.guardianReturn = returning;
      account.pin = pin;
      account.recoveryCode = newRecoveryCode();
      state.parentLoggedIn = false;
      state.recoveryNotice = "PIN updated. Sign in with your new PIN and save the new recovery code from Settings.";
      navigate("P1");
      return;
    }
    render();
    return;
  }

  if (form.matches("[data-money-request], [data-inbox], [data-task-form], [data-custom-jar], [data-guardian-transfer], [data-child-settings]")) {
    event.preventDefault();
    const fields = new FormData(form);
    const text = (key) => String(fields.get(key) || "").trim();
    const number = (key) => Number(text(key));
    const fail = (message) => {
      form.querySelector("[data-form-error]")?.remove();
      const alert = document.createElement("p");
      alert.className = "status danger";
      alert.dataset.formError = "";
      alert.setAttribute("role", "alert");
      alert.textContent = message;
      form.append(alert);
    };
    const child = activeChild();
    if (form.matches("[data-money-request]") && state.childLoggedIn && child) {
      const type = form.dataset.moneyRequest;
      const from = type === "give" ? "give" : ["goal", "payment"].includes(type) ? "spend" : state.jarKey;
      const to = type === "goal" ? selectedVersion() === "junior" ? "save" : "wishlist" : text("to");
      const amount = number("amount");
      if (!Number.isSafeInteger(amount) || amount < 1 || amount > available(child, from)) return fail("Choose an amount available in this jar.");
      if (type === "move" && (!jarKeys(child).includes(to) || from === to)) return fail("Choose another jar.");
      if (type === "give" && !demoCauses.includes(to)) return fail("Choose a sample cause.");
      if (type === "payment" && (selectedVersion() === "junior" || !child.recipients.includes(to) || !demoRecipients.includes(to))) return fail("Choose a registered recipient your guardian allows.");
      if (type === "sibling" && (!["spend", "give"].includes(from) || amount >= child.largeAmount || !state.children.some((entry) => entry !== child && entry.name === to))) return fail("Choose a sibling and an amount below your guardian’s limit.");
      const goal = type === "goal" ? [child.goal, ...child.extraGoals].find((item) => item.id === text("goalId")) : null;
      if (type === "goal" && !goal) return fail("Choose an available goal.");
      state.requestDraft = { type, from, to, amount, reason: text("reason"), goalId: goal?.id, goalTitle: goal?.title };
      state.requestError = "";
      navigate("K8");
      return;
    }
    if (!state.parentLoggedIn) return;
    if (form.matches("[data-inbox]")) {
      const owner = state.children.find((entry) => entry.name === text("child"));
      const request = form.dataset.inbox === "request";
      const item = (request ? owner?.requests : owner?.tasks)?.find((entry) => entry.id === text("id"));
      if (!item || item.status !== (request ? "pending" : "Submitted")) return;
      const approve = event.submitter?.value === "approve";
      const note = text("note");
      if (request) {
        if (approve && item.from) {
          if (item.amount > owner.largeAmount && !fields.has("confirm")) return fail("Confirm the large amount first.");
          if (available(owner, item.from, item) < item.amount) return fail("There isn’t enough available in the source jar.");
          const sibling = state.children.find((entry) => entry !== owner && entry.name === item.to);
          if (item.type === "sibling" && !sibling) return fail("This sibling is no longer available.");
          if (item.type === "payment" && (!owner.recipients.includes(item.to) || !demoRecipients.includes(item.to))) return fail("This recipient is no longer allowed.");
          if (["move", "goal"].includes(item.type) && !jarKeys(owner).includes(item.to)) return fail("The destination jar is no longer available.");
          const goal = item.type === "goal" ? [owner.goal, ...owner.extraGoals].find((entry) => entry.id === (item.goalId || "main")) : null;
          if (item.type === "goal" && !goal) return fail("This goal is no longer available.");
          const label = requestLabel(owner, item);
          const reference = record(owner, item.from, -item.amount, label);
          if (["move", "goal"].includes(item.type)) {
            owner.history[0].internal = true;
            record(owner, item.to, item.amount, label, reference);
            owner.history[0].internal = true;
          }
          if (sibling && item.type === "sibling") record(sibling, "spend", item.amount, `From ${owner.name}`, reference);
          if (goal) goal.saved += item.amount;
        } else if (approve && item.type === "new-goal") {
          const goal = { ...item.goal, id: `goal-${item.id}` };
          if (versionForChild(owner) === "junior") {
            for (const pending of owner.requests) {
              if (pending.type === "goal" && pending.status === "pending") pending.status = "cancelled";
            }
            owner.goal = goal;
          } else owner.extraGoals.push(goal);
        } else if (approve && item.type === "add-recipient" && demoRecipients.includes(item.to) && !owner.recipients.includes(item.to)) {
          owner.recipients.push(item.to);
        }
        item.status = approve ? "completed" : "declined";
        item.note = note;
      } else {
        if (!approve && !note) return fail("Add a note so the child knows what to do next.");
        if (approve && item.reward > (state.rewardFunds ?? 10000)) return fail("There aren’t enough guardian demo funds for this reward.");
        if (approve && item.reward) {
          const split = item.jar === "split";
          if (!split && !jarKeys(owner).includes(item.jar)) return fail("The reward jar is no longer available.");
          state.rewardFunds = (state.rewardFunds ?? 10000) - item.reward;
          const allocations = split ? splitAmounts(owner, item.reward) : [[item.jar, item.reward]];
          for (const [jar, amount] of allocations) if (amount) record(owner, jar, amount, `Task: ${item.title}`);
        }
        item.status = approve ? "Done" : "Returned";
        item.feedback = note;
      }
      const decision = approve ? "Approved" : request ? "Declined" : "Returned";
      const label = request ? requestLabel(owner, item) : item.title;
      owner.decisions = [{ status: decision, label, time: Date.now() }, ...(owner.decisions || [])].slice(0, 30);
      state.inboxNotice = `${decision} · ${owner.name}: ${label}`;
      render();
      return;
    }
    if (form.matches("[data-task-form]")) {
      const reward = number("reward");
      const title = text("title");
      if (!title || !text("reward") || !Number.isSafeInteger(reward) || reward < 0) return fail("Enter a title and a whole reward amount, including KSh 0.");
      const template = taskLibrary().find((item) => item.id === state.taskTemplate);
      const repeat = text("repeat");
      const icon = taskPictures.some(([picture]) => picture === text("icon")) ? text("icon") : "⭐";
      if (event.submitter?.value === "yes" && template) {
        Object.assign(template, { title, reward, repeat, icon });
        navigate("P7");
        return;
      }
      const editing = state.editTask;
      const selected = editing ? [editing.child] : state.children.filter((entry) => fields.getAll("child").includes(entry.name));
      if (!selected.length) return fail("Choose at least one child.");
      if (!editing && selected.some((entry) => versionForChild(entry) === "junior" && entry.tasks.filter((task) => !["Done", "Cancelled"].includes(task.status)).length >= demoRules.juniorTaskLimit)) return fail("One child already has three active Junior jobs.");
      const jar = text("jar");
      if (jar !== "split" && selected.some((entry) => !jarKeys(entry).includes(jar))) return fail("Choose a reward jar available to every selected child.");
      const details = { title, reward, repeat, jar, icon, due: text("due"), note: text("note") };
      if (editing && ["Assigned", "Returned"].includes(editing.task.status)) Object.assign(editing.task, details);
      else if (!editing) selected.forEach((entry) => entry.tasks.push({ ...details, id: `${Date.now()}-${entry.tasks.length}`,
        templateId: template?.id, status: "Assigned" }));
      navigate("P7");
      return;
    }
    if (form.matches("[data-guardian-transfer]")) {
      const from = state.children.find((entry) => entry.name === text("from"));
      const to = state.children.find((entry) => entry.name === text("to"));
      const amount = number("amount");
      if (text("pin") !== state.parentAccount?.pin) return fail("That guardian PIN didn’t match.");
      if (!from || !to || from === to || !Number.isSafeInteger(amount) || amount < 1 || amount > available(from, "spend")) return fail("Choose two different children and an available amount.");
      const reference = record(from, "spend", -amount, `Transfer to ${to.name}`);
      record(to, "spend", amount, `Transfer from ${from.name}`, reference);
      navigate("P3");
      return;
    }
    if (!child) return;
    if (form.matches("[data-custom-jar]")) {
      const name = text("name");
      const target = number("target");
      const keys = jarKeys(child);
      if (selectedVersion() === "junior" || keys.length >= demoRules.jarLimit || !name ||
          keys.some((key) => jarName(child, key).toLowerCase() === name.toLowerCase())) return fail("Choose a unique jar name within this version’s jar limit.");
      if (text("target") && (!Number.isSafeInteger(target) || target < 1)) return fail("Enter a positive whole-shilling target.");
      const key = `custom-${Date.now()}`;
      child.customJars[key] = { name, icon: text("icon"), target };
      child.jars[key] = 0;
      child.split[key] = 0;
      state.splitDraft[key] = 0;
      redrawJarSetup();
      return;
    }
    const amount = number("allowance");
    const target = number("target");
    const large = number("large");
    const run = event.submitter?.value === "run";
    const split = Object.values(state.splitDraft);
    if (split.some((pct) => !Number.isInteger(pct) || pct < 0 || pct > 100) ||
        split.reduce((sum, pct) => sum + pct, 0) !== 100 ||
        [...app.querySelectorAll("[data-split]")].some((input) => !input.validity.valid)) return fail("Jar percentages must add up to 100%.");
    if (![amount, target, large].every(Number.isSafeInteger) || amount < 0 || target < 1 || large < 0 || !text("goal")) return fail("Enter whole amounts and a goal name.");
    if (run && (!amount || amount > (state.rewardFunds ?? 10000))) return fail("Set a positive allowance within the available guardian demo funds.");
    const holdYounger = fields.has("keepYounger");
    if (ageFromBirthday(child.birthday) === 9 && holdYounger && !child.holdYounger &&
        (child.jars.wishlist || state.splitDraft.wishlist || Object.keys(child.customJars).length ||
         child.requests.some((item) => item.status === "pending" && item.to === "wishlist"))) {
      return fail("Set the younger-version preference before using CoinCub jars or making requests into Wishlist.");
    }
    child.largeAmount = large;
    Object.assign(child.split, state.splitDraft);
    child.setupComplete = true;
    child.allowance = { amount, frequency: text("frequency"), day: text("day") };
    child.goal.title = text("goal");
    child.goal.target = target;
    child.goal.date = text("targetDate");
    child.holdYounger = holdYounger;
    updateChildVersion(child);
    if (form.querySelector('[name="recipient"]')) child.recipients = demoRecipients.filter((recipient) => fields.getAll("recipient").includes(recipient));
    if (run) {
      state.rewardFunds = (state.rewardFunds ?? 10000) - amount;
      for (const [key, value] of splitAmounts(child, amount)) if (value) record(child, key, value, "Demo allowance");
    }
    state.childSettingsNotice = run ? `Saved ${child.name}’s settings and ran the demo allowance.` : `Saved ${child.name}’s jar split, allowance and money settings.`;
    form.dataset.saved = "true";
    navigate("P3");
    return;
  }
  const resetForm = event.target.closest("[data-reset-child-pin]");
  if (resetForm) {
    event.preventDefault();
    if (!state.parentLoggedIn) return;
    const fields = new FormData(resetForm);
    const child = state.children.find((entry) => entry.name === fields.get("childName"));
    const newPin = String(fields.get("newPin") || "");
    state.pinResetChild = child?.name;
    state.pinResetError = !child || fields.get("guardianPin") !== state.parentAccount?.pin || !/^\d{4}$/.test(newPin);
    state.pinResetMessage = !child ? "Choose a child whose PIN you want to reset." :
      state.pinResetError ? "Guardian PIN did not match, or the new child PIN is not 4 digits." : `PIN updated for ${child.name}.`;
    if (!state.pinResetError) child.pin = newPin;
    render();
    return;
  }

  const childForm = event.target.closest("[data-child-form]");
  if (childForm) {
    event.preventDefault();
    const fields = new FormData(childForm);
    const firstName = String(fields.get("childName") || "").trim();
    const preferredName = String(fields.get("preferredName") || "").trim();
    const name = preferredName || firstName;
    const birthday = String(fields.get("birthday") || "");
    const pin = String(fields.get("childPin") || "");
    const version = versionForBirthday(birthday);
    const surname = String(fields.get("surname") || "").trim();
    const relationship = String(fields.get("relationship") || "");
    const consent = fields.has("consent");
    state.childDraft = { name: firstName, preferredName, surname, relationship, consent, birthday, pin, avatar: state.childDraft.avatar, holdYounger: fields.get("holdYounger") === "on" };
    state.childError = !version
      ? "Please enter a real birthday for a child aged 6 to 17."
      : state.children.some((child) => child.name.toLowerCase() === name.toLowerCase())
        ? "That name is already in this demo. Please choose another nickname."
        : !/^\d{4}$/.test(pin)
          ? "Choose exactly 4 digits for the child's PIN."
        : "";
    if (!firstName || !surname || !relationship || !consent) state.childError = "Complete the child profile and confirm guardianship.";
    if (state.children.length >= demoRules.familyLimit) state.childError = "This demo supports up to four children.";
    if (state.childError) {
      render();
      return;
    }
    const chosenVersion = versionForChild(state.childDraft);
    state.children.push(prepareChild({ ...state.childDraft, firstName, name, consentAt: Date.now(), consentVersion: "demo-v2",
      jars: defaultJars(chosenVersion), split: defaultSplit(chosenVersion), setupComplete: false }));
    selectChild(name);
    state.childDraft = { name: "", birthday: "", avatar: "lion", pin: "", holdYounger: false };
    navigate(event.submitter?.value === "another" ? "P2" : "P12");
    return;
  }

  if (form.matches("[data-child-invite]")) {
    event.preventDefault();
    const fields = new FormData(form);
    const child = state.children.find((entry) => entry.pin === fields.get("invitePin") &&
      entry.invitation?.code === fields.get("inviteCode") && entry.invitation.expires > Date.now() && versionForChild(entry));
    if (!child) {
      state.inviteError = "That code and PIN didn’t match, or the code expired. Ask your guardian for a new code.";
      render();
      app.querySelector('[name="inviteCode"]')?.focus();
      return;
    }
    state.inviteError = "";
    selectChild(child.name);
    state.activationInvite = child.invitation.code;
    state.childLoggedIn = true;
    state.guardianReturn = true;
    state.introStep = 0;
    navigate("K11");
    return;
  }
  if (form.matches("[data-child-activation]")) {
    event.preventDefault();
    if (!state.childLoggedIn || state.current !== "K11") return;
    const child = activeChild();
    if (!(state.temporaryDemo && !state.activationInvite) &&
        (!state.activationInvite || child.invitation?.code !== state.activationInvite || child.invitation.expires <= Date.now())) {
      navigate("K1");
      state.inviteError = "This invite has expired. Ask your guardian for a new code.";
      render();
      return;
    }
    const fields = new FormData(form);
    if (!Object.hasOwn(avatars, fields.get("avatar")) || !childColours.some(([key]) => key === fields.get("colour"))) return;
    child.avatar = fields.get("avatar");
    child.colour = fields.get("colour");
    if (state.activationInvite) delete child.invitation;
    state.activationInvite = "";
    state.tipIndex = dailyTipIndex();
    state.tipAnswer = "";
    state.firstChildWelcome = !child.activated && selectedVersion() !== "junior";
    if (state.firstChildWelcome) child.activated = true;
    navigate("K2");
    return;
  }
  const childLogin = event.target.closest("[data-child-login]");
  if (childLogin) {
    event.preventDefault();
    const fields = new FormData(childLogin);
    const name = String(fields.get("child") || "");
    const pin = String(fields.get("childPin") || "");
    const child = state.children.find((entry) => entry.name === name && entry.pin === pin);
    if (!child || !versionForChild(child)) {
      state.loginChild = name;
      state.childLoginError = child ? "This profile has aged out of the child demo. Ask your guardian about next steps." : "That PIN didn't match. Try again or ask your guardian.";
      render();
      return;
    }
    state.childLoginError = "";
    if (!state.parentAccount) {
      state.parentAccount = { ...demoGuardian };
      state.demoFamily = true;
    }
    selectChild(child.name);
    state.childLoggedIn = true;
    state.guardianReturn = true;
    state.tipIndex = dailyTipIndex();
    state.tipAnswer = "";
    state.introStep = 0;
    state.firstChildWelcome = !child.activated && versionForChild(child) !== "junior";
    if (state.firstChildWelcome) child.activated = true;
    navigate("K2");
    return;
  }

  if (!form.matches("[data-auth-form]")) return;
  event.preventDefault();

  const fields = new FormData(form);
  const isUnlock = form.dataset.authForm === "unlock";
  if (!isUnlock) state.authContact = String(fields.get("contact") || "").trim();
  const contact = guardianContact(isUnlock ? state.parentAccount?.contact : state.authContact);
  const family = findGuardianFamily(contact, isUnlock);
  const account = family?.guardianAccount;
  const pin = String(fields.get("pin") || "");

  state.authError = "";
  if (!isUnlock && !contact) {
    state.authError = "Please enter a valid phone number or email.";
  } else if (!/^\d{4}$/.test(pin)) {
    state.authError = "Your guardian PIN must be exactly 4 digits.";
  } else if (!account) {
    state.authError = isUnlock ? "No guardian account is available to unlock." : "No account with that phone or email was found on this preview link. Check the details or use the browser where you signed up.";
  } else if (account.pin !== pin) {
    state.authError = "That guardian PIN didn’t match. Try again or use Forgot PIN.";
  }

  if (state.authError) {
    render();
    app.querySelector(".parent-auth-form [role='alert']")?.scrollIntoView({ block: "nearest" });
    return;
  }

  if (!isUnlock) state.temporaryDemo = false;
  restoreFamily(family);
  state.parentAccount.recoveryCode ||= newRecoveryCode();
  state.recoveryNotice = "";
  state.guardianReturn = false;
  state.childLoggedIn = false;
  state.parentLoggedIn = true;
  navigate("P3");
});

app.addEventListener("change", (event) => {
  if (event.target.form?.matches("[data-child-settings]") && event.target.matches("select")) refreshAllowanceDate();
  if (event.target.name === "childProviderStatus" && state.parentLoggedIn && Object.hasOwn(childProviderStates, event.target.value)) {
    activeChild().providerStatus = event.target.value;
    render();
    app.querySelector('[name="childProviderStatus"]')?.focus();
    return;
  }
  if (event.target.name === "child" && event.target.form?.matches("[data-task-form]")) {
    const form = event.target.form;
    const names = new FormData(form).getAll("child");
    form.elements.jar.innerHTML = taskJarOptions(state.children.filter((child) => names.includes(child.name)), form.elements.jar.value);
    return;
  }
  if (event.target.name === "activeGoal") {
    state.activeGoalId = event.target.value;
    render();
    app.querySelector('[name="activeGoal"]')?.focus();
    return;
  }
  if (event.target.name === "fundingMethod") state.paymentMethod = event.target.value;
  if (["previewIdentityStatus", "previewModel", "previewProduct"].includes(event.target.name)) {
    const { name, value } = event.target;
    if (name === "previewIdentityStatus") {
      state.previewIdentityStatus = value;
      state.identityPage = "";
    }
    if (name === "previewModel") state.previewBank = value === "bank";
    if (name === "previewProduct") state.previewSharia = value === "sharia";
    render();
    (app.querySelector(`[name="${name}"]:checked`) || app.querySelector(`[name="${name}"]`))?.focus();
    return;
  }
  if (event.target.name === "topupChild" && state.paymentState !== "loading") {
    selectChild(event.target.value);
    state.selections.topupChild = event.target.value;
    state.paymentState = "idle";
    render();
  }
  if (event.target.id === "moneyAmount") {
    const typedAmount = Number(String(event.target.value).replace(/[^\d]/g, "")) || 0;
    state.addMoneyAmount = Math.max(0, typedAmount);
    state.paymentState = "idle";
    event.target.value = state.addMoneyAmount.toLocaleString();
  }

});

app.addEventListener("toggle", (event) => {
  if (!event.target.matches(".child-invite-panel") || !event.target.isConnected) return;
  const submit = app.querySelector("[data-child-entry-submit]");
  if (!submit) return;
  submit.setAttribute("form", event.target.open ? "child-invite" : "child-pin-sign-in");
  submit.textContent = event.target.open ? "Use invite" : "Sign in";
}, true);

app.addEventListener("input", (event) => {
  if (event.target.form?.matches("[data-child-invite]")) {
    const digits = event.target.value.replace(/\D/g, "");
    if (digits !== event.target.value) event.target.value = digits;
    return;
  }
  if (event.target.form?.matches("[data-child-settings]") && event.target.name === "allowance") refreshAllowanceDate();
  if (event.target.form?.matches("[data-child-form]")) {
    if (event.target.name === "childName") state.childDraft.name = event.target.value;
    if (event.target.name === "childPin") state.childDraft.pin = event.target.value;
    if (event.target.name === "holdYounger") state.childDraft.holdYounger = event.target.checked;
    if (["surname", "preferredName", "relationship"].includes(event.target.name)) state.childDraft[event.target.name] = event.target.value;
    if (event.target.name === "consent") state.childDraft.consent = event.target.checked;
    if (event.target.name === "birthday") {
      state.childDraft.birthday = event.target.value;
      app.querySelector("[data-age-preview]").textContent = `${ageFromBirthday(event.target.value) ?? "—"} years`;
    }
    app.querySelector("[data-version-preview]").textContent = versionLabel(versionForChild(state.childDraft));
    return;
  }
  if (event.target.matches("[data-split]")) {
    const number = Number(event.target.value);
    state.splitDraft[event.target.dataset.split] = Math.min(100, Math.max(0, Math.trunc(number || 0)));
    const total = Object.values(state.splitDraft).reduce((sum, value) => sum + value, 0);
    const totalLabel = app.querySelector("[data-split-total]");
    totalLabel.textContent = `${total}% ${total === 100 ? "✓" : ""}`;
    totalLabel.className = total === 100 ? "positive" : "negative";
    app.querySelector('[form="child-money-settings"]').disabled = total !== 100 || [...app.querySelectorAll("[data-split]")].some((input) => !input.validity.valid);
    return;
  }
  if (event.target.id !== "moneyAmount") return;

  const typedAmount = Number(String(event.target.value).replace(/[^\d]/g, "")) || 0;
  state.addMoneyAmount = Math.max(0, typedAmount);
  state.paymentState = "idle";

  const payButton = app.querySelector('[data-action="pay"]');
  if (payButton) {
    payButton.textContent = `Review ${formatMoney(state.addMoneyAmount)} top-up`;
    payButton.disabled = !activeChild() || !Number.isSafeInteger(state.addMoneyAmount) || state.addMoneyAmount <= 0 ||
      Object.values(state.split).reduce((sum, pct) => sum + pct, 0) !== 100;
  }

  const jarPreview = app.querySelector(".jar-preview");
  if (jarPreview) jarPreview.innerHTML = `<strong>Jar preview:</strong><br />${splitPreview()}`;
});

const previewParams = new URLSearchParams(location.search);
const appOnly = previewParams.has("app");
const desktopReview = matchMedia("(min-width: 1025px) and (hover: hover) and (pointer: fine)").matches &&
  navigator.maxTouchPoints === 0;
if (!appOnly && (desktopReview || (previewParams.has("review") && matchMedia("(min-width: 900px)").matches))) {
  startGuidedPreview();
} else {
  if (appOnly && window.parent !== window) {
    window.addEventListener("message", (event) => {
      if (event.source !== window.parent || event.origin !== location.origin) return;
      const code = event.data?.reviewNavigate;
      if (Object.hasOwn(templates, code)) navigateReviewScreen(code);
    });
  }

  const savedFamily = readSavedFamily(demoStorageKey);
  if (savedFamily) {
    const contact = guardianContact(savedFamily.guardianAccount?.contact);
    const savedAccount = contact && readSavedFamily(guardianStorageKey(contact));
    restoreFamily(savedAccount ? { ...savedAccount, guardianReturn: savedFamily.guardianReturn } : savedFamily);
  } else {
    state.children.forEach(prepareChild);
    selectChild(state.children[0].name);
  }
  render();
}
