const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));

// Checkout examples. Each row holds the report, expected and actual result, API sample, and retest.
const cases = [
  [
    "Valid coupon rejected",
    "Add two ₹500 mugs. Apply SAVE10, which offers 10% off orders of ₹1,000 or more.",
    "₹100 off at exactly ₹1,000.",
    "“Invalid coupon” appears. No discount is applied.",
    "POST /coupons/validate",
    '{ "subtotal": 1000, "code": "SAVE10" }',
    "200 OK",
    '{ "eligible": false, "discount": 0 }',
    "The service rejected the boundary value. I’d check the eligibility rule with the developer.",
    "Test the coupon at ₹999, ₹1,000 and ₹1,001.",
    "₹999 is rejected. ₹1,000 and ₹1,001 qualify. The original basket gets ₹100 off.",
  ],
  [
    "Unexpected delivery fee",
    "Leave the coupon unapplied. Choose free delivery for a ₹1,000 basket and check the total.",
    "₹1,000 with no delivery fee.",
    "The total shows ₹1,050 despite the “Free” label.",
    "GET /cart/42/summary",
    "Cart 42 · Free delivery · No coupon",
    "200 OK",
    '{ "subtotal": 1000, "shipping": 0, "total": 1000 }',
    "The API returns ₹1,000. I’d attach the response and a screenshot so the team can trace the extra ₹50 in the interface.",
    "Switch from paid delivery to free delivery and back.",
    "The total changes from ₹1,050 to ₹1,000 and back. It matches the selected option.",
  ],
  [
    "Payment amount mismatch",
    "With SAVE10 rejected, compare the order total against the amount on the payment button.",
    "The total and the payment button both show ₹1,000.",
    "The total says ₹1,050 while the button says ₹1,000.",
    "GET /checkout/42/quote",
    "Cart 42 · Payment preview",
    "200 OK",
    '{ "currency": "INR", "payable": 1000 }',
    "The payment amount matches the API. I’d link this issue to QA-02 and check whether fixing the displayed total resolves both.",
    "Check the total and payment button before and after applying SAVE10.",
    "Both amounts are ₹1,000 before the coupon and ₹900 after the discount.",
  ],
];

// Toolkit pop-up content and links.
const skills = {
  jira: [
    "Jira",
    "I’m practising how to log defects in Jira. This sample board shows the reproduction steps, expected result, actual result and retest for each checkout issue.",
    "See the board",
    "#work",
  ],
  postman: [
    "Postman",
    "I’m practising REST API testing in Postman. In the checkout example, I compare the response body with what a shopper sees.",
    "Try the API example",
    "#work",
  ],
  selenium: [
    "Selenium",
    "I automate repeatable browser checks with Selenium WebDriver and Java in personal projects. The coupon limit is a good candidate for a regression test.",
    "See a practice snippet",
    "code",
  ],
  java: [
    "Java",
    "I write Selenium tests in Java for personal projects. Here’s a short example of how I’d check the discounted total after the customer applies SAVE10.",
    "See a practice snippet",
    "code",
  ],
  python: [
    "Python",
    "Before I moved into testing, I used Python to explore sales data. My Diwali sales project is available on GitHub.",
    "View Python project",
    "https://github.com/Ayanita02/Python_Diwali_Sales_Analysis",
  ],
  mysql: [
    "MySQL",
    "I’m practising SQL in MySQL. For a checkout test, I’d compare the saved order total with the amount shown to the customer.",
    "See a sample query",
    "sql",
  ],
  figma: [
    "Figma",
    "I compare a working page with its design, looking at spacing, typography, error states and behaviour at smaller screen sizes.",
    "See my testing process",
    "#process",
  ],
};
let selected = 0,
  view = 0,
  done = [false, false, false],
  dialog = $("dialog"),
  inside = $("#inside"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");

// Render the selected issue and its current report, API test, or retest tab.
function draw(i = selected, v = 0) {
  selected = i;
  view = v;
  const s = cases[i],
    panel = $("#panel"),
    ok = done[i];
  all(".ticket").forEach((a, j) => {
    a.classList.toggle("selected", i === j);
    a.setAttribute("aria-pressed", i === j);
    a.querySelector("span").textContent = "QA-0" + (j + 1) + (done[j] ? " ✓" : "");
  });
  all(".tabs button").forEach((a, j) => {
    a.classList.toggle("chosen", v === j);
    a.setAttribute("aria-pressed", v === j);
  });
  const tag =
    '<div class="status"><small>QA-0' +
    (i + 1) +
    ' · High priority</small><strong class="' +
    (ok ? "done" : "") +
    '">' +
    (ok ? "Closed" : "Open") +
    "</strong></div>";
  panel.innerHTML =
    tag +
    [
      "<h3>" +
        s[0] +
        "</h3><p>" +
        s[1] +
        '</p><div class="compare"><div><b>Expected</b><p>' +
        s[2] +
        "</p></div><div><b>Actual</b><p>" +
        s[3] +
        '</p></div></div><button class="next" data-go="1">Check the API</button>',
      "<h3>Postman practice</h3><p>Simulated request and response before the fix</p><pre>" +
        s[4] +
        "\n" +
        s[5] +
        "\n\n" +
        s[6] +
        "\n" +
        s[7] +
        "</pre><p>" +
        s[8] +
        '</p><button class="next" data-go="2">Review the fix</button>',
      "<h3>" +
        (ok ? "Retest passed" : "Retest the fix") +
        "</h3><p>" +
        s[9] +
        "</p>" +
        (ok
          ? "<p>" + s[10] + '</p><button class="next" id="reset">Reset this example</button>'
          : '<button class="pill" id="run">Run simulated retest</button>'),
    ][v];
  panel.classList.remove("show");
  void panel.offsetHeight;
  panel.classList.add("show");
}

// Shared dialog for checkout markers, tools, documents, and résumé.
function open(content) {
  inside.innerHTML = content;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.setAttribute("aria-label", inside.querySelector("h2").textContent);
}
function jump(i, v) {
  draw(i, v);
  dialog.close();
  $(".workspace").scrollIntoView({ block: "start" });
  $(".tabs .chosen").focus({ preventScroll: true });
}
all(".pin").forEach(
  (b, i) =>
    (b.onclick = () => {
      let s = cases[i];
      open(
        '<div class="script">Checkout notes · QA-0' +
          (i + 1) +
          "</div><h2>" +
          s[0] +
          "</h2><p>" +
          s[1] +
          "</p><h3>Expected</h3><p>" +
          s[2] +
          "</p><h3>What happened</h3><p>" +
          s[3] +
          '</p><button class="pill" id="issue">Open sample issue</button>',
      );
      $("#issue").onclick = () => jump(i, 0);
    }),
);
all(".ticket").forEach((b, i) => (b.onclick = () => draw(i, 0)));
all(".tabs button").forEach((b, v) => (b.onclick = () => draw(selected, v)));
$("#panel").onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.go) {
    draw(selected, +b.dataset.go);
    $(".tabs .chosen").focus({ preventScroll: true });
    return;
  }
  if (b.id === "reset") {
    done[selected] = false;
    draw(selected, 0);
  }
  if (b.id === "run") {
    b.disabled = true;
    b.textContent = "Checking…";
    let i = selected;
    setTimeout(
      () => {
        done[i] = true;
        draw(selected, view);
      },
      reduce.matches ? 0 : 650,
    );
  }
};
all("[data-tool]").forEach(
  (b) =>
    (b.onclick = () => {
      let k = b.dataset.tool,
        [title, desc, label, link] = skills[k],
        button = link.startsWith("http")
          ? '<a class="pill" href="' + link + '" target="_blank" rel="noopener">' + label + "</a>"
          : '<button class="pill" id="example">' + label + "</button>";
      open(
        '<img class="toolLogo" src="' +
          b.querySelector("img").src +
          '" alt=""><h2>' +
          title +
          "</h2><p>" +
          desc +
          "</p>" +
          button,
      );
      if ($("#example"))
        $("#example").onclick = () => {
          if (link === "#work") jump(0, k === "postman" ? 1 : 0);
          else if (link === "#process") {
            dialog.close();
            $("#process").scrollIntoView();
          } else {
            let pre = document.createElement("pre");
            pre.textContent =
              link === "sql"
                ? "SELECT order_id, total\nFROM orders\nWHERE order_id = 42;"
                : 'String total = driver.findElement(\n    By.id("order-total")\n).getText();\nassertEquals("₹900", total);';
            $("#example").replaceWith(pre);
          }
        };
    }),
);
$("#matrix").onclick = () =>
  open(
    '<div class="script">Test documentation</div><h2>Coupon limits</h2><p>Apply SAVE10 once to each basket. Delivery is free. Check the discount before paying.</p><pre>Basket     Discount    Result\n₹999       ₹0          Reject\n₹1,000     ₹100        Apply\n₹1,001     ₹100.10     Apply</pre><p>Sample test data for the ₹1,000 threshold.</p>',
  );
all(".openResume").forEach(
  (b) =>
    (b.onclick = () => {
      open($("#resume").innerHTML);
      $("#print").onclick = () => window.print();
    }),
);
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
      dialog.close();
  }
};

// Theme preference, mobile navigation, and scroll animations.
function theme() {
  let night = document.documentElement.dataset.theme === "dark";
  $(".mode").setAttribute("aria-pressed", night);
  $(".mode").setAttribute("aria-label", "Switch to " + (night ? "light" : "dark") + " theme");
}
$(".mode").onclick = () => {
  let root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  theme();
  try {
    localStorage.setItem("ayanitaTheme", root.dataset.theme);
  } catch {}
};
theme();
draw();
function toggle(on) {
  $("nav").classList.toggle("open", on);
  $("#menu").setAttribute("aria-expanded", on);
}
document.addEventListener("click", (e) =>
  toggle(!!e.target.closest("#menu") && !$("nav").classList.contains("open")),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
function scrollPage() {
  $(".reading").style.transform =
    "scaleX(" +
    Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) +
    ")";
  let current = "home";
  for (let s of all("main section[id]"))
    if (s.getBoundingClientRect().top < innerHeight * 0.37) current = s.id;
  all("nav a").forEach((a) => a.classList.toggle("current", a.hash === "#" + current));
  $(".scene").style.setProperty(
    "--dy",
    (!reduce.matches && innerWidth > 735 ? Math.min(scrollY * 0.07, 45) : 0) + "px",
  );
}
addEventListener("scroll", scrollPage, { passive: true });
scrollPage();
let watch = new IntersectionObserver((items) =>
  items.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.remove("wait");
      watch.unobserve(e.target);
    }
  }),
);
all(".reveal").forEach((e) => {
  if (e.getBoundingClientRect().top > innerHeight) e.classList.add("wait");
  watch.observe(e);
});

// Local simulation only. The original discount check uses > and the fix uses >=.
const baskets = [999, 1000, 1001];
const money = (n) =>
  "₹" +
  n.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
const discount = (n) => (n >= 1000 ? n / 10 : 0);
let chosen = 1000,
  phase = "start",
  progress = 0;
function basket(n) {
  chosen = n;
  all("[data-amount]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.amount) === n));
  all("#rows>div").forEach((r, i) => r.classList.toggle("picked", baskets[i] === n));
  const d = discount(n);
  $(".what").innerHTML =
    "<strong>" +
    ["Just below the limit", "Exactly on the limit", "Just above the limit"][n - 999] +
    "</strong><p>" +
    (d
      ? "Take " + money(d) + " off. The shopper should pay " + money(n - d) + "."
      : "The coupon shouldn’t apply. The shopper pays ₹999.") +
    "</p>";
}
function suiteRows() {
  let fixed = ["fixing", "pass"].includes(phase);
  $("#rows").innerHTML = baskets
    .map((n, i) => {
      const expected = discount(n),
        actual = fixed || n > 1000 ? expected : 0,
        ran = i < progress;
      return (
        '<div class="' +
        (ran ? "tested " : "") +
        (n === chosen ? "picked" : "") +
        '"><b>' +
        money(n) +
        "</b><span>" +
        money(expected) +
        "</span><span>" +
        (ran ? money(actual) : "—") +
        '</span><strong class="' +
        (ran ? (expected === actual ? "yes" : "no") : "") +
        '">' +
        (ran
          ? expected === actual
            ? "✓ Pass"
            : "× Fail"
          : i === progress && $("#suite").disabled
            ? "…"
            : "—") +
        "</strong></div>"
      );
    })
    .join("");
}
function suiteLabel(a, b) {
  $("#suite span").textContent = a;
  $("#counts").textContent = b;
}
$("#suite").onclick = async function () {
  if (phase === "pass") {
    phase = "start";
    progress = 0;
    suiteLabel("Run 3 tests", "Practice simulation");
    suiteRows();
    return;
  }
  this.disabled = true;
  phase = phase === "fail" ? "fixing" : "running";
  progress = 0;
  suiteRows();
  for (let i = 0; i < 3; i++) {
    suiteLabel("Testing…", "Checking " + money(baskets[i]));
    await new Promise((r) => setTimeout(r, reduce.matches ? 0 : 490));
    progress++;
    suiteRows();
  }
  this.disabled = false;
  if (phase === "running") {
    phase = "fail";
    basket(1000);
    suiteLabel("Retest fix", "2 passed · 1 failed. The shop used > instead of ≥.");
  } else {
    phase = "pass";
    suiteLabel("Reset demo", "3 passed. The new rule includes ₹1,000.");
  }
};
all("[data-amount]").forEach((b) => (b.onclick = () => basket(+b.dataset.amount)));
suiteRows();
basket(1000);
$("#snippet").onclick = () => {
  open(
    '<div class="script">Automation practice</div><h2>Checking the total</h2><p>This Java example starts with a ₹1,000 basket and SAVE10 already entered. The Selenium test waits for the checkout to update before checking the total with JUnit.</p><pre></pre><p>The browser simulation illustrates the results. This snippet is a learning example.</p>',
  );
  $("#inside pre").textContent =
    'driver.findElement(By.id("apply")).click();\n\nWebDriverWait wait = new WebDriverWait(\n    driver, Duration.ofSeconds(5));\nwait.until(ExpectedConditions\n    .visibilityOfElementLocated(\n        By.id("discount-applied")));\n\nString total = driver.findElement(\n    By.id("order-total")).getText();\nassertEquals("₹900", total);';
};

// Testing stages and expandable QA notes.
const stageBtns = all(".track button"),
  steps = all(".stages details");
function focusStep(i) {
  stageBtns.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  $(".track").style.setProperty("--stage", Math.max(0, i) / 3);
}
stageBtns.forEach(
  (b, i) =>
    (b.onclick = () => {
      steps.forEach((t, j) => (t.open = j === i));
      focusStep(i);
      if (innerWidth <= 735) steps[i].scrollIntoView({ block: "nearest" });
    }),
);
steps.forEach(
  (t, i) =>
    (t.ontoggle = () => {
      if (t.open) {
        steps.forEach((x) => {
          if (x !== t) x.open = false;
        });
        focusStep(i < 4 ? i : -1);
      } else if (!steps.some((x) => x.open)) focusStep(-1);
    }),
);
focusStep(0);
$("#trace").onclick = () =>
  open(
    '<div class="script">Requirements traceability</div><h2>From rule to retest</h2><p><b>Story SHOP-12</b> · As a shopper I get 10% off when my basket reaches ₹1,000.</p><h3>Test case TC-02</h3><p>Add two ₹500 mugs, choose free delivery and apply SAVE10. Expect ₹100 off and a ₹900 total.</p><h3>Defect QA-01</h3><p>The discount was rejected at the exact limit. I’d link the test result, screenshot and response body to this issue.</p><h3>Retest</h3><p>Verify ₹900, then rerun the adjacent values. Record the build, result and evidence against TC-02.</p>',
  );
$("#pipeline").onclick = () => {
  open(
    '<div class="script">Automation roadmap</div><h2>A sample CI pipeline</h2><p>Here’s how I’d organise checks in continuous integration. Choose a step to explore it.</p><div id="pipes"><button>Build</button><button>API</button><button>Browser</button><button>Report</button></div><p aria-live="polite" id="explain"></p>',
  );
  let pipe = all("#pipes button");
  pipe.forEach(
    (b, i) =>
      (b.onclick = () => {
        pipe.forEach((x) => x.setAttribute("aria-pressed", b === x));
        $("#explain").textContent = [
          "On a Git push, a workflow could build the Java project with Maven and run unit tests for the discount calculation.",
          "Run a Postman collection against the test environment. Check response status, JSON structure and discount values for each basket.",
          "Use Selenium WebDriver and a data-driven JUnit test to check that the browser shows the same prices as the API.",
          "Save failures with screenshots and test logs. A failed checkout check should flag the build for review before deployment.",
        ][i];
      }),
  );
  pipe[0].click();
};

// Career timeline and education notes.
const notes = [
  [
    "What I did",
    "I tested checkout, order emails and CRM integrations across 15+ websites. I reported 500+ defects, worked with designers and developers to investigate them and retested fixes across browsers and devices.",
    "I also led a team of 5–6 and worked directly with clients.",
  ],
  [
    "Where I started",
    "I joined i-SmokeStack as a trainee. After three months, I moved into a full-time role.",
    "Working across operations, marketing and testing helped me see a website from both sides of the checkout.",
  ],
  [
    "Where I studied",
    "I completed my BCA at Seacom Engineering College, affiliated with West Bengal University of Technology, in 2024.",
    "My interest in data led me to explore Diwali sales with Python.",
  ],
];
function historyNote(i) {
  all("[data-stop]").forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  const t = notes[i];
  $("#memory").innerHTML =
    '<div class="show"><div class="script">' +
    t[0] +
    "</div><p>" +
    t[1] +
    "</p><p>" +
    t[2] +
    "</p>" +
    (i === 2
      ? '<a class="next" target="_blank" rel="noopener" href="https://github.com/Ayanita02/Python_Diwali_Sales_Analysis">View Python project</a>'
      : '<button class="next">View my Resume</button>') +
    "</div>";
  if (i !== 2) $("#memory button").onclick = () => $(".openResume").click();
}
all("[data-stop]").forEach((b, i) => (b.onclick = () => historyNote(i)));
historyNote(0);
