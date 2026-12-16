const screens = {
  parent: [
    ["P1", "Welcome, sign up and log in"],
    ["P2", "Add a child"],
    ["P3", "Parent dashboard"],
    ["P4", "Add money"],
    ["P5", "Jars setup and allocation"],
    ["P6", "Create a task"],
    ["P7", "Approve tasks"],
    ["P8", "Settings and controls"]
  ],
  child: [
    ["K1", "Switch to child"],
    ["K2", "Child home with jars"],
    ["K3", "My tasks"],
    ["K4", "Savings goal"],
    ["K5", "Give jar"],
    ["K6", "Money tips"],
    ["K7", "Jar detail and move money"]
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

const state = {
  current: "P1",
  previewMode: "parent",
  mobileMenuOpen: false,
  authMode: "signup",
  parentName: "Grace",
  authError: "",
  selectedChild: "Amani",
  selectedAvatar: "lion",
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
  pinLength: 0,
  addMoneyAmount: 1000,
  paymentMethod: "M-Pesa",
  paymentState: "idle",
  taskWaiting: true,
  taskApproved: false,
  taskMarkedDone: false,
  saveApproval: true,
  spendMoves: true,
  resetMessage: false,
  giftComplete: false,
  goalContribution: 1000,
  goalReached: false,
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
  return name === "Baraka" ? avatars.elephant : avatars[state.selectedAvatar];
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

const app = document.querySelector("#app");

function formatMoney(value) {
  return `KSh ${Math.max(0, value).toLocaleString("en-KE")}`;
}

function totalBalance() {
  return Object.values(state.jars).reduce((sum, amount) => sum + amount, 0);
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

function navigate(code) {
  state.current = code;
  state.previewMode = isChildScreen(code) ? "child" : "parent";
  state.openSelect = null;
  state.mobileMenuOpen = false;
  render();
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
        <button class="${mode === "parent" ? "active" : ""}" data-go="P3">Parent</button>
        <button class="${mode === "child" ? "active" : ""}" data-go="K2">Child</button>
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
    <nav class="bottom-nav" aria-label="Parent navigation">
      ${nav
        .map(
          ([key, icon, label, target]) => `
            <button class="nav-button ${active === key ? "active" : ""}" data-go="${target}">
              <span aria-hidden="true">${icon}</span><span>${label}</span>
            </button>`
        )
        .join("")}
    </nav>`;
}

function childNav(active) {
  const nav = [
    ["jars", "◫", "Jars", "K2"],
    ["tasks", "✓", "Tasks", "K3"],
    ["goals", "◎", "Goals", "K4"],
    ["tips", "✦", "Tips", "K6"]
  ];
  return `
    <nav class="bottom-nav" aria-label="Child navigation">
      ${nav
        .map(
          ([key, icon, label, target]) => `
            <button class="nav-button ${active === key ? "active" : ""}" data-go="${target}">
              <span aria-hidden="true">${icon}</span><span>${label}</span>
            </button>`
        )
        .join("")}
    </nav>`;
}

function phoneShell(content, nav = "", child = false) {
  return `
    <div>
      <div class="phone ${child ? "child-mode" : ""}">
        ${content}
        ${nav}
      </div>
      <p class="phone-caption">
        Interactive design concept only. Original CoinCub animal concepts and the supplied
        CoinCub Junior logo are shown here.
      </p>
    </div>`;
}

function P1() {
  const isSignup = state.authMode === "signup";
  return phoneShell(`
    <section class="screen">
      <img class="app-logo welcome-logo" src="assets/coincub-logo-transparent.png" alt="CoinCub Junior logo" />
      <h2 class="screen-title">Welcome to CoinCub</h2>
      <p class="screen-subtitle">Money skills, the fun way.</p>
      <div class="stack">
        <form class="stack parent-auth-form" data-auth-form="${state.authMode}">
          ${
            isSignup
              ? `<label><span class="label">Full name</span><input class="input" name="parentName" type="text" autocomplete="name" placeholder="Grace Wanjiku" required maxlength="80" /></label>`
              : ""
          }
          <label><span class="label">Phone or email</span><input class="input" name="contact" type="text" autocomplete="username" placeholder="0700 000 000 or name@example.com" required /></label>
          <label><span class="label">4-digit parent PIN</span><input class="input" name="pin" type="password" inputmode="numeric" autocomplete="${isSignup ? "new-password" : "current-password"}" placeholder="Enter 4 digits" pattern="[0-9]{4}" minlength="4" maxlength="4" required title="Enter exactly 4 digits" /></label>
          ${
            isSignup
              ? `<label><span class="label">Confirm parent PIN</span><input class="input" name="confirmPin" type="password" inputmode="numeric" autocomplete="new-password" placeholder="Repeat your PIN" pattern="[0-9]{4}" minlength="4" maxlength="4" required title="Enter exactly 4 digits" /></label>`
              : ""
          }
          ${state.authError ? `<div class="status danger" role="alert">${escapeHtml(state.authError)}</div>` : ""}
          <button class="button full" type="submit">${isSignup ? "Create account" : "Log in"}</button>
        </form>
        <div class="button-grid auth-actions">
          <button class="button outline" type="button" data-action="auth-mode">${isSignup ? "Log in" : "Sign up"}</button>
          <button class="button secondary" type="button" data-go="P3">Use family</button>
        </div>
        <div class="status warning">Use made-up details only. Accounts and PINs are not saved.</div>
        <div class="welcome-friends" aria-label="Friendly CoinCub animal characters">
          <img src="assets/characters/elephant.webp" alt="" />
          <img src="assets/characters/lion-cub.webp" alt="CoinCub lion cub waving hello" />
        </div>
      </div>
    </section>`);
}

function P2() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Add a child</h2>
      <p class="screen-subtitle">Create a safe space just for them.</p>
      <div class="stack">
        <label><span class="label">First name or nickname</span><input class="input" value="Amani" /></label>
        <label><span class="label">Age</span><input class="input" type="number" value="8" min="6" max="18" /></label>
        <div>
          <span class="label">Choose an avatar</span>
          <div class="avatar-picker">
            ${Object.entries(avatars)
              .map(
                ([key, avatar]) => `
                  <button class="animal-choice ${state.selectedAvatar === key ? "active" : ""}" data-avatar="${key}" aria-pressed="${state.selectedAvatar === key}">
                    <img src="${avatar.src}" alt="" /><span>${avatar.label}</span>
                  </button>`
              )
              .join("")}
          </div>
        </div>
        <label><span class="label">Child PIN</span><input class="input" type="password" value="1111" maxlength="4" /></label>
        <div class="card flat row between">
          <div><span class="eyebrow">App mode</span><div><strong>Junior</strong> · ages 6 to 13</div></div>
          <span class="badge">Junior</span>
        </div>
        <button class="button full" data-go="P5">Save child</button>
        <button class="button outline full">+ Add another child</button>
      </div>
    </section>`,
    parentNav("home")
  );
}

function childSummary(name, age, emoji, amount, waiting) {
  const avatar = avatarForChild(name);
  return `
    <button class="card child-summary child-${name.toLowerCase()} row start" style="width:100%;text-align:left;border:0" data-go="P5">
      <span class="avatar character-avatar"><img src="${avatar.src}" alt="" /></span>
      <span class="grow">
        <span class="row between"><strong>${name} (${age})</strong><span class="amount small">${formatMoney(amount)}</span></span>
        <span class="small-copy muted">${waiting ? `${waiting} item waiting for you` : "Everything is up to date"}</span>
        <span class="jar-mini-bars" aria-label="Jar balances">
          <span style="--size:3;--colour:var(--spend)"></span>
          <span style="--size:4;--colour:var(--save)"></span>
          <span style="--size:1.5;--colour:var(--give)"></span>
          <span style="--size:10;--colour:var(--wishlist)"></span>
        </span>
      </span>
    </button>`;
}

function P3() {
  const waiting = (state.taskWaiting && !state.taskApproved ? 1 : 0) + (state.saveApproval ? 1 : 0);
  return phoneShell(
    `<section class="screen with-nav">
      <div class="row between dashboard-heading">
        <div>
          <span class="eyebrow">Family overview</span>
          <h2 class="screen-title" style="text-align:left;margin:0">Hi, ${escapeHtml(state.parentName)} 👋</h2>
        </div>
        ${waiting ? `<span class="badge">${waiting} waiting</span>` : `<span class="badge">All done</span>`}
      </div>
      <div class="stack">
        ${childSummary("Amani", 8, "🦁", totalBalance(), waiting)}
        ${childSummary("Baraka", 11, "🐘", 2400, 0)}
        <div class="button-grid">
          <button class="button" data-go="P4">+ Add money</button>
          <button class="button secondary" data-go="P6">New task</button>
        </div>
        <button class="button outline full" data-go="K1">Switch to child →</button>
        ${
          state.saveApproval
            ? `<div class="card approval-card">
                <div class="row between"><strong>Money move</strong><span class="badge">Approval</span></div>
                <p class="small-copy">Amani wants to move KSh 50 from Save to Wishlist.</p>
                <div class="button-grid">
                  <button class="button small" data-action="approve-move">Approve</button>
                  <button class="button danger small" data-action="reject-move">Not now</button>
                </div>
              </div>`
            : ""
        }
        <div>
          <div class="row between" style="margin:3px 2px 8px"><strong>Recent activity</strong><span class="small-copy muted">Last 5</span></div>
          <div class="activity-list">
            <div class="activity-row"><span>Top-up to Amani</span><span class="positive">+1,000</span></div>
            <div class="activity-row"><span>Task reward · tidy room</span><span class="positive">+20</span></div>
            <div class="activity-row"><span>Moved to Wishlist</span><span class="negative">−50</span></div>
          </div>
        </div>
      </div>
    </section>`,
    parentNav("home")
  );
}

function splitPreview() {
  const amount = state.addMoneyAmount;
  return Object.entries(state.split)
    .map(([key, pct]) => `${key[0].toUpperCase() + key.slice(1)} ${Math.floor((amount * pct) / 100)}`)
    .join(" • ");
}

function P4() {
  let paymentContent = "";
  if (state.paymentState === "loading") {
    paymentContent = `<div class="status warning">Waiting for ${state.paymentMethod}<span class="loading-dots"></span></div>`;
  } else if (state.paymentState === "success") {
    paymentContent = `<div class="celebration"><span class="emoji">🎉</span><strong>Money added!</strong><span class="small-copy">Ref CC-0001 · No real money moved.</span></div>`;
  }

  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Add money</h2>
      <p class="screen-subtitle">Add money across the jars.</p>
      <div class="stack">
        <div><span class="label">For</span>${customSelect("topupChild", ["Amani", "Baraka"], "Choose child")}</div>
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
        <div class="card flat stack">
          <div class="row between">
            <strong>M-Pesa</strong>
            <button class="toggle ${state.paymentMethod === "M-Pesa" ? "on" : ""}" data-method="M-Pesa" aria-label="Choose M-Pesa"></button>
          </div>
          <div class="row between">
            <strong>Bank transfer</strong>
            <button class="toggle ${state.paymentMethod === "Bank transfer" ? "on" : ""}" data-method="Bank transfer" aria-label="Choose bank transfer"></button>
          </div>
        </div>
        <div class="status info jar-preview"><strong>Jar preview:</strong><br />${splitPreview()}</div>
        <button class="button full" data-action="pay" ${state.paymentState === "loading" ? "disabled" : ""}>
          ${state.paymentState === "success" ? "Add another top-up" : `Pay ${formatMoney(state.addMoneyAmount)}`}
        </button>
        ${paymentContent}
      </div>
    </section>`,
    parentNav("money")
  );
}

function P5() {
  const total = Object.values(state.split).reduce((sum, amount) => sum + amount, 0);
  const rows = [
    ["spend", "Spend", "var(--spend)"],
    ["save", "Save", "var(--save)"],
    ["give", "Give", "var(--give)"],
    ["wishlist", "Wishlist", "var(--wishlist)"]
  ];
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Amani’s jars</h2>
      <p class="screen-subtitle">Choose where new money should go.</p>
      <div class="stack">
        <div class="card stack">
          ${rows
            .map(
              ([key, name, colour]) => `
                <label class="split-row">
                  <span class="colour-dot" style="--dot:${colour}"></span>
                  <span><strong>${name}</strong><br /><span class="small-copy muted">${formatMoney(state.jars[key])}</span></span>
                  <input class="percentage-input" data-split="${key}" type="number" value="${state.split[key]}" min="0" max="100" aria-label="${name} allocation percentage" />
                </label>`
            )
            .join("")}
          <div class="row between" style="padding-top:5px;border-top:1px solid #e6e9ef">
            <strong>Total</strong><strong class="${total === 100 ? "positive" : "negative"}">${total}% ${total === 100 ? "✓" : ""}</strong>
          </div>
        </div>
        <div class="button-grid">
          <button class="button outline">+ Add jar</button>
          <button class="button" ${total !== 100 ? "disabled" : ""}>Save split</button>
        </div>
        <div class="card flat">
          <div class="row between"><div><strong>Custom jars</strong><div class="small-copy muted">Up to 8 jars per child</div></div><span class="badge">0 of 4 added</span></div>
        </div>
        <button class="button secondary full" data-go="P3">Done</button>
      </div>
    </section>`,
    parentNav("money")
  );
}

function P6() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">New task</h2>
      <p class="screen-subtitle">A little job, praise and a reward.</p>
      <div class="stack">
        <label><span class="label">Task title</span><input class="input" value="Help with supper" /></label>
        <label><span class="label">Optional note</span><textarea class="textarea">Help set the table before dinner.</textarea></label>
        <div class="field-grid">
          <label><span class="label">Reward</span><input class="input" value="50" type="number" /></label>
          <div><span class="label">Into jar</span>${customSelect("taskJar", ["Save", "Spend", "Give", "Wishlist"], "Choose reward jar")}</div>
        </div>
        <div class="field-grid">
          <div><span class="label">For</span>${customSelect("taskChild", ["Amani", "Baraka", "All children"], "Choose child")}</div>
          <div><span class="label">Repeat</span>${customSelect("taskRepeat", ["Weekly", "Once", "Daily"], "Choose repeat schedule")}</div>
        </div>
        <div><span class="label">Quick ideas</span><div class="chips"><button class="chip">Reading</button><button class="chip">Homework</button><button class="chip">Tidy room</button></div></div>
        <button class="button full" data-action="save-task">Save task</button>
      </div>
    </section>`,
    parentNav("tasks")
  );
}

function P7() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Waiting for you</h2>
      <p class="screen-subtitle">Check completed tasks and cheer them on.</p>
      <div class="stack">
        ${
          state.taskApproved
            ? `<div class="celebration"><span class="emoji">⭐</span><strong>Reward approved</strong><span class="small-copy">${formatMoney(30)} was added to Save.</span></div>
               <div class="status success">You’re all caught up. The dashboard badge is clear.</div>`
            : `<div class="card">
                <div class="row between"><span class="badge">Today</span><strong>${formatMoney(30)}</strong></div>
                <h3 style="margin:10px 0 3px;color:var(--navy)">Read for 20 minutes</h3>
                <p class="small-copy muted" style="margin:0 0 12px">Amani · Reward goes to Save</p>
                <label><span class="label">Praise (optional)</span><input class="input" value="Well done! Keep it up." /></label>
                <div class="button-grid" style="margin-top:10px">
                  <button class="button" data-action="approve-task">Approve</button>
                  <button class="button danger" data-action="send-back">Send back</button>
                </div>
              </div>`
        }
      </div>
    </section>`,
    parentNav("tasks")
  );
}

function P8() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Settings</h2>
      <p class="screen-subtitle">Simple guidance and controls for Amani.</p>
      <div class="stack">
        <div class="card stack">
          <div class="row between"><div><strong>Ask before Save is used</strong><div class="small-copy muted">Moves wait for you</div></div><button class="toggle ${state.saveApproval ? "on" : ""}" data-toggle="saveApproval"></button></div>
          <div class="row between"><div><strong>Child can move Spend</strong><div class="small-copy muted">Within their own jars</div></div><button class="toggle ${state.spendMoves ? "on" : ""}" data-toggle="spendMoves"></button></div>
          <button class="button outline full">Reset Amani’s PIN</button>
        </div>
        <div class="card">
          <span class="eyebrow">Weekly pocket money</span>
          <div class="row between" style="margin:5px 0 10px"><strong>KSh 200 · Friday</strong><span class="badge">Scheduled</span></div>
          <button class="button small full">Run pocket money now</button>
        </div>
        <div><span class="label">Language</span>${customSelect(
          "language",
          [
            "English",
            { value: "Kiswahili", label: "Kiswahili · coming later", disabled: true }
          ],
          "Choose language"
        )}</div>
        <div class="status info">Try talking about one money choice together each week.</div>
        <div class="button-grid compact-actions">
          <button class="button danger" data-action="reset-family">Reset data</button>
          <button class="button outline" data-go="P1">Log out</button>
        </div>
        ${state.resetMessage ? `<div class="status success">Family restored to its original state.</div>` : ""}
      </div>
    </section>`,
    parentNav("settings")
  );
}

function K1() {
  const amaniAvatar = avatarForChild("Amani");
  return phoneShell(
    `<section class="screen">
      <h2 class="screen-title" style="margin-top:12px">Who is using CoinCub?</h2>
      <p class="screen-subtitle">Pick your animal, then enter your secret PIN.</p>
      <div class="row" style="justify-content:center;margin-bottom:16px">
        <button class="avatar-button ${state.selectedChild === "Amani" ? "selected" : ""}" data-profile="Amani" aria-pressed="${state.selectedChild === "Amani"}"><span class="avatar character-avatar"><img src="${amaniAvatar.src}" alt="" /></span><strong>Amani</strong></button>
        <button class="avatar-button ${state.selectedChild === "Baraka" ? "selected" : ""}" data-profile="Baraka" aria-pressed="${state.selectedChild === "Baraka"}"><span class="avatar character-avatar"><img src="${avatars.elephant.src}" alt="" /></span><strong>Baraka</strong></button>
      </div>
      <div class="pin-dots" aria-label="${state.pinLength} PIN digits entered">
        ${[0, 1, 2, 3].map((i) => `<span class="pin-dot ${i < state.pinLength ? "filled" : ""}"></span>`).join("")}
      </div>
      <div class="pin-pad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="pin-key" data-pin="${n}">${n}</button>`).join("")}
        <span></span><button class="pin-key" data-pin="0">0</button><button class="pin-key" data-action="pin-delete">⌫</button>
      </div>
      <button class="button outline full" style="margin-top:18px" data-action="back-parent">Back to parent</button>
    </section>`,
    "",
    true
  );
}

function jarCard(key, icon, name) {
  const colours = {
    spend: "var(--spend)",
    save: "var(--save)",
    give: "var(--give)",
    wishlist: "var(--wishlist)"
  };
  const target = key === "give" ? "K5" : "K7";
  return `
    <button class="jar-card" style="--jar:${colours[key]}" data-go="${target}">
      <span class="jar-icon">${icon}</span>
      <span class="jar-name">${name}</span>
      <span class="jar-value">${formatMoney(state.jars[key]).replace("KSh ", "")}</span>
    </button>`;
}

function K2() {
  const activeAvatar = avatarForChild();
  return phoneShell(
    `<section class="screen with-nav">
      <div class="cub-hero">
        <div class="cub-copy">
          <span class="eyebrow">Your cub is proud of you</span>
          <h2 class="screen-title">Habari,<br />${state.selectedChild}!</h2>
          <span class="cub-message">Ready for a money adventure?</span>
        </div>
        <div class="cub-character"><img src="${activeAvatar.src}" alt="${activeAvatar.alt} welcoming ${state.selectedChild}" /></div>
      </div>
      <div class="stack">
        <div class="hero-balance balance-card"><span class="amount">${formatMoney(totalBalance())}</span><span class="muted">in all your jars</span></div>
        <div class="jar-grid">
          ${jarCard("spend", "🛍️", "Spend")}
          ${jarCard("save", "🌱", "Save")}
          ${jarCard("give", "💜", "Give")}
          ${jarCard("wishlist", "⭐", "Wishlist")}
        </div>
        ${
          state.taskApproved
            ? `<div class="celebration"><span class="emoji">🎉</span><strong>Well done, Amani!</strong><span class="small-copy">Your Save jar just grew.</span></div>`
            : ""
        }
        <button class="card highlight" style="text-align:left" data-go="K6">
          <span class="eyebrow">Tip of the day</span>
          <div class="row between"><strong>Save a little first, then spend.</strong><span>→</span></div>
        </button>
        <button class="button secondary full" data-go="K7">Move money</button>
      </div>
    </section>`,
    childNav("jars"),
    true
  );
}

function K3() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">My tasks</h2>
      <p class="screen-subtitle">Small jobs, big proud moments.</p>
      <div class="stack">
        <div class="character-strip task-strip">
          <div><span class="eyebrow">Today’s helper</span><strong>You’ve got this!</strong></div>
          <img src="assets/characters/elephant.webp" alt="A friendly elephant holding a savings jar" />
        </div>
        <span class="eyebrow">To do</span>
        ${
          !state.taskMarkedDone
            ? `<div class="card">
                <div class="row between"><strong>Help with supper</strong><span class="badge">KSh 50</span></div>
                <p class="small-copy muted">The reward goes into Save.</p>
                <button class="button full" data-action="mark-done">I did it!</button>
              </div>`
            : `<div class="status success">Nice work! “Help with supper” is waiting for a parent.</div>`
        }
        <span class="eyebrow">Waiting for Mum</span>
        <div class="card flat"><strong>Read for 20 minutes</strong><div class="small-copy muted">KSh 30 · waiting</div></div>
        <span class="eyebrow">Done</span>
        <div class="activity-list">
          <div class="activity-row"><span>Tidy room · “Great job!”</span><span class="positive">+20</span></div>
        </div>
      </div>
    </section>`,
    childNav("tasks"),
    true
  );
}

function K4() {
  const progress = Math.min(100, Math.round((state.goalContribution / 2000) * 100));
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">My goal</h2>
      <p class="screen-subtitle">Save a little at a time for something special.</p>
      <div class="stack">
        <div class="card soft-blue" style="text-align:center">
          <div class="goal-character"><img src="assets/characters/giraffe.webp" alt="A cheerful giraffe celebrating a savings goal" /></div>
          <h3 style="color:var(--navy);margin:12px 0 4px;font-size:21px">New bicycle</h3>
          <div class="amount">${formatMoney(state.goalContribution)}</div>
          <div class="muted">of KSh 2,000 · ${progress}%</div>
          <div class="progress" style="margin:13px 0 8px"><span style="width:${progress}%"></span></div>
          <div class="small-copy muted">${Math.max(0, Math.ceil((2000 - state.goalContribution) / 50))} more KSh 50 tasks could get you there!</div>
        </div>
        ${
          state.goalReached
            ? `<div class="celebration"><span class="emoji">🏆</span><strong>You reached your goal!</strong><span class="small-copy">Amazing saving. Ask a parent what happens next.</span></div>`
            : `<button class="button full" data-action="add-goal">Add KSh 250 from Spend</button>`
        }
        <div class="status info">Goal money stays in your Wishlist jar. No shops or links are used.</div>
      </div>
    </section>`,
    childNav("goals"),
    true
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
        <div class="card soft-purple stack">
          <span class="eyebrow">Choose a sample cause</span>
          <button class="chip active" style="text-align:left">📚 School library</button>
          <button class="chip" style="text-align:left">🤝 Place of worship</button>
          <button class="chip" style="text-align:left">🏡 Help a neighbour</button>
        </div>
        <div><span class="label">How much?</span><div class="chips"><button class="chip">KSh 20</button><button class="chip active">KSh 50</button><button class="chip">KSh 100</button></div></div>
        <button class="button full" data-action="give" ${state.jars.give < 50 ? "disabled" : ""}>Give KSh 50</button>
        ${
          state.giftComplete
            ? `<div class="celebration"><span class="emoji">💜</span><strong>Asante!</strong><span class="small-copy">Giving makes your heart big.</span></div>`
            : `<div class="status warning">These are examples only. No real charity or payment is involved.</div>`
        }
      </div>
    </section>`,
    childNav("jars"),
    true
  );
}

function K6() {
  const tip = tips[state.tipIndex];
  const activeAvatar = avatarForChild();
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Money tips</h2>
      <p class="screen-subtitle">One small idea for today.</p>
      <div class="stack">
        <div class="tip-card">
          <span class="tip-illustration"><img src="${activeAvatar.src}" alt="" /></span>
          <h3>${tip.title}</h3>
          <p>${tip.text}</p>
          <strong>${tip.question}</strong>
          <div class="button-grid" style="width:100%">
            ${tip.options.map((option) => `<button class="button ${state.tipAnswer === option ? "" : "outline"}" data-answer="${option}">${option}</button>`).join("")}
          </div>
          ${state.tipAnswer ? `<div class="status success" style="width:100%">Good thinking! Talking about money helps us learn.</div>` : ""}
        </div>
        <div class="row between">
          <button class="button outline small" data-action="tip-prev">← Back</button>
          <span class="badge">Card ${state.tipIndex + 1} of 10</span>
          <button class="button outline small" data-action="tip-next">Next →</button>
        </div>
      </div>
    </section>`,
    childNav("tips"),
    true
  );
}

function K7() {
  return phoneShell(
    `<section class="screen with-nav">
      <h2 class="screen-title">Save jar</h2>
      <p class="screen-subtitle">Every little bit is a step forward.</p>
      <div class="stack">
        <div class="hero-balance jar-balance-card" style="border-top:6px solid var(--save)"><span class="amount">${formatMoney(state.jars.save)}</span><span class="muted">in Save</span></div>
        <div>
          <div class="row between" style="margin:2px 2px 8px"><strong>Jar history</strong><span class="small-copy muted">Adds up to your balance</span></div>
          <div class="activity-list">
            <div class="activity-row"><span>Top-up split · 40%</span><span class="positive">+400</span></div>
            <div class="activity-row"><span>Supper reward</span><span class="positive">+50</span></div>
            <div class="activity-row"><span>Moved to Wishlist</span><span class="negative">−50</span></div>
          </div>
        </div>
        <div class="card stack">
          <span class="eyebrow">Move money</span>
          <div class="field-grid">
            <div><span class="label">From</span>${customSelect("moveFrom", ["Save"], "Choose source jar")}</div>
            <div><span class="label">To</span>${customSelect("moveTo", ["Wishlist", "Spend", "Give"], "Choose destination jar")}</div>
          </div>
          <label><span class="label">Amount</span><input class="input" type="number" value="50" /></label>
          <button class="button full" data-action="request-move">${state.saveApproval ? "Ask a parent to move it" : "Move KSh 50"}</button>
        </div>
        ${
          state.saveApproval
            ? `<div class="status warning">Your parent checks money leaving Save. That helps keep your goal safe.</div>`
            : ""
        }
      </div>
    </section>`,
    childNav("jars"),
    true
  );
}

const templates = { P1, P2, P3, P4, P5, P6, P7, P8, K1, K2, K3, K4, K5, K6, K7 };

function sideNavigation() {
  return Object.entries(screens)
    .map(
      ([mode, list]) => `
        <div class="screen-group">
          <div class="screen-group-title">${mode} screens <span>${list.length}</span></div>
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

function render() {
  const activeScreen = templates[state.current] || P3;
  app.innerHTML = `
    <div class="prototype-layout">
      <aside class="prototype-panel">
        <div class="brand-lockup">
          <img class="app-logo sidebar-logo" src="assets/coincub-logo.png" alt="CoinCub Junior logo" />
          <div><h1>CoinCub Junior</h1><p>Local visual prototype</p></div>
        </div>
        <p class="panel-kicker">Prototype 1 · Design preview</p>
        <h2>Learn money skills through colourful jars.</h2>
        <p class="panel-copy">Explore the parent and child experiences using the screen list below. Actions inside the phone are clickable.</p>
        <div class="mode-note"><strong>No real money or data.</strong><br />This browser prototype is for understanding the layout and flows—not the production Android app.</div>
        ${sideNavigation()}
      </aside>
      <section class="preview-area">
        <header class="preview-toolbar">
          <div><h2>${state.current} · ${screenName(state.current)}</h2><p>${isChildScreen(state.current) ? "Child experience · warm, simple and encouraging" : "Parent experience · calm, clear and in control"}</p></div>
          <div class="view-switch" aria-label="Switch preview">
            <button class="${state.previewMode === "parent" ? "active" : ""}" data-go="P3">Parent</button>
            <button class="${state.previewMode === "child" ? "active" : ""}" data-go="K2">Child</button>
          </div>
        </header>
        ${mobileReviewNavigation()}
        <div class="preview-stage">${activeScreen()}</div>
      </section>
    </div>`;
}

app.addEventListener("click", (event) => {
  const go = event.target.closest("[data-go]");
  if (go) {
    navigate(go.dataset.go);
    return;
  }

  const avatar = event.target.closest("[data-avatar]");
  if (avatar) {
    state.selectedAvatar = avatar.dataset.avatar;
    render();
    return;
  }

  const profile = event.target.closest("[data-profile]");
  if (profile) {
    state.selectedChild = profile.dataset.profile;
    state.pinLength = 0;
    render();
    return;
  }

  const selectOption = event.target.closest("[data-select-value]");
  if (selectOption) {
    state.selections[selectOption.dataset.selectId] = selectOption.dataset.selectValue;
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

  const method = event.target.closest("[data-method]");
  if (method) {
    state.paymentMethod = method.dataset.method;
    render();
    return;
  }

  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    state[toggle.dataset.toggle] = !state[toggle.dataset.toggle];
    render();
    return;
  }

  const pin = event.target.closest("[data-pin]");
  if (pin) {
    state.pinLength = Math.min(4, state.pinLength + 1);
    if (state.pinLength === 4) {
      window.setTimeout(() => {
        state.pinLength = 0;
        navigate("K2");
      }, 250);
    } else {
      render();
    }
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
    state.authMode = state.authMode === "signup" ? "login" : "signup";
    state.authError = "";
    render();
    return;
  }

  if (action === "pay") {
    if (state.paymentState === "success") {
      state.paymentState = "idle";
      render();
      return;
    }
    state.paymentState = "loading";
    render();
    window.setTimeout(() => {
      for (const [jar, percentage] of Object.entries(state.split)) {
        state.jars[jar] += Math.floor((state.addMoneyAmount * percentage) / 100);
      }
      state.paymentState = "success";
      render();
    }, 1300);
  }

  if (action === "save-task") {
    state.taskMarkedDone = false;
    state.taskWaiting = true;
    navigate("P3");
  }

  if (action === "approve-task") {
    if (!state.taskApproved) state.jars.save += 30;
    state.taskApproved = true;
    state.taskWaiting = false;
    render();
  }

  if (action === "send-back") {
    state.taskWaiting = false;
    navigate("P3");
  }

  if (action === "mark-done") {
    state.taskMarkedDone = true;
    state.taskWaiting = true;
    render();
  }

  if (action === "reset-family") {
    state.jars = { spend: 300, save: 400, give: 150, wishlist: 1000 };
    state.split = { spend: 30, save: 40, give: 10, wishlist: 20 };
    state.taskWaiting = true;
    state.taskApproved = false;
    state.taskMarkedDone = false;
    state.saveApproval = true;
    state.spendMoves = true;
    state.giftComplete = false;
    state.goalContribution = 1000;
    state.goalReached = false;
    state.selectedChild = "Amani";
    state.selectedAvatar = "lion";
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

  if (action === "give" && state.jars.give >= 50) {
    state.jars.give -= 50;
    state.giftComplete = true;
    render();
  }

  if (action === "add-goal") {
    state.goalContribution = Math.min(2000, state.goalContribution + 250);
    state.goalReached = state.goalContribution >= 2000;
    render();
  }

  if (action === "request-move") {
    if (state.saveApproval) {
      navigate("K2");
    } else if (state.jars.save >= 50) {
      state.jars.save -= 50;
      state.jars.wishlist += 50;
      render();
    }
  }

  if (action === "approve-move") {
    if (state.jars.save >= 50) {
      state.jars.save -= 50;
      state.jars.wishlist += 50;
    }
    state.saveApproval = false;
    render();
  }

  if (action === "reject-move") {
    state.saveApproval = false;
    render();
  }

  if (action === "pin-delete") {
    state.pinLength = Math.max(0, state.pinLength - 1);
    render();
  }

  if (action === "back-parent") {
    state.pinLength = 0;
    navigate("P3");
  }

  if (action === "tip-prev") {
    state.tipIndex = (state.tipIndex - 1 + tips.length) % tips.length;
    state.tipAnswer = "";
    render();
  }

  if (action === "tip-next") {
    state.tipIndex = (state.tipIndex + 1) % tips.length;
    state.tipAnswer = "";
    render();
  }
});

app.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-auth-form]");
  if (!form) return;
  event.preventDefault();

  const fields = new FormData(form);
  const isSignup = form.dataset.authForm === "signup";
  const name = String(fields.get("parentName") || "").trim();
  const contact = String(fields.get("contact") || "").trim();
  const phone = contact.replace(/\D/g, "");
  const pin = String(fields.get("pin") || "");
  const confirmation = String(fields.get("confirmPin") || "");

  state.authError = "";
  if (isSignup && !name) {
    state.authError = "Please enter your full name.";
  } else if (!(contact.includes("@")
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
    : /^[\d\s()+-]+$/.test(contact) && phone.length >= 9 && phone.length <= 15)) {
    state.authError = "Please enter a valid phone number or email.";
  } else if (!/^\d{4}$/.test(pin)) {
    state.authError = "Your parent PIN must be exactly 4 digits.";
  } else if (isSignup && pin !== confirmation) {
    state.authError = "The PINs do not match. Please try again.";
  }

  if (state.authError) {
    render();
    app.querySelector(".parent-auth-form [role='alert']")?.scrollIntoView({ block: "nearest" });
    return;
  }

  if (isSignup) {
    state.parentName = name.split(/\s+/)[0];
  }
  navigate(isSignup ? "P2" : "P3");
});

app.addEventListener("change", (event) => {
  if (event.target.id === "moneyAmount") {
    const typedAmount = Number(String(event.target.value).replace(/[^\d]/g, "")) || 0;
    state.addMoneyAmount = Math.max(0, typedAmount);
    state.paymentState = "idle";
    event.target.value = state.addMoneyAmount.toLocaleString();
  }

  if (event.target.matches("[data-split]")) {
    state.split[event.target.dataset.split] = Math.max(0, Number(event.target.value || 0));
    render();
  }
});

app.addEventListener("input", (event) => {
  if (event.target.id !== "moneyAmount") return;

  const typedAmount = Number(String(event.target.value).replace(/[^\d]/g, "")) || 0;
  state.addMoneyAmount = Math.max(0, typedAmount);
  state.paymentState = "idle";

  const payButton = app.querySelector('[data-action="pay"]');
  if (payButton) payButton.textContent = `Pay ${formatMoney(state.addMoneyAmount)}`;

  const jarPreview = app.querySelector(".jar-preview");
  if (jarPreview) jarPreview.innerHTML = `<strong>Jar preview:</strong><br />${splitPreview()}`;
});

render();
