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
  mysql: [
    "MySQL",
    "For a database check, I’d look up the saved order by ID and compare the amount with the checkout total. For this example, order #42 should show ₹900 after the discount.",
    "See the order checks",
    "sql",
  ],
  azure: [
    "Azure DevOps",
    "Where would these tests fit into a release? This sample pipeline shows how I’d run API and browser tests after a code change and share failures with the team.",
    "Explore the pipeline",
    "pipeline",
  ],
  jira: [
    "Jira",
    "I document defects with steps to reproduce, expected and actual behaviour, severity, priority and evidence. The sample board follows each issue through retesting and closure.",
    "See the board",
    "#work",
  ],
  postman: [
    "Postman",
    "I use Postman to inspect REST API requests and responses. In this checkout example, a 200 OK response still contains a business logic error.",
    "Try the API example",
    "#work",
  ],
  selenium: [
    "Selenium",
    "I automate repeatable browser checks with Selenium WebDriver and Java in personal projects. The coupon limit is a good candidate for a regression test.",
    "View the Selenium test",
    "code",
  ],
  java: [
    "Java",
    "I write Selenium tests in Java for personal projects. Here’s a short example of how I’d check the discounted total after the customer applies SAVE10.",
    "View the Selenium test",
    "code",
  ],
  postgres: [
    "SQL · PostgreSQL",
    "I use SQL to check whether saved order details match the checkout. For order #42, I’d look for the correct currency and a ₹900 total after the discount.",
    "View the order checks",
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
        '</p></div></div><button class="pill" data-go="1">Check the API</button>',
      "<h3>Postman example</h3><p>Simulated request and response before the fix</p><pre>" +
        s[4] +
        "\n" +
        s[5] +
        "\n\n" +
        s[6] +
        "\n" +
        s[7] +
        "</pre><p>" +
        s[8] +
        '</p><button class="pill" data-go="2">Review the fix</button>',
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
// A shorter response can move the new heading above a sticky header.
// Measure the live header, including when the device has just rotated.
function revealIssue(focusTab = false) {
  const tabs = $(".tabs");
  if (focusTab) $(".tabs .chosen").focus({ preventScroll: true });
  const top = tabs.getBoundingClientRect().top;
  const safe = $("header").getBoundingClientRect().bottom + 12;
  if (top < safe || top > Math.max(safe, innerHeight * .42)) {
    window.scrollBy({ top: top - safe, behavior: "instant" });
  }
}
function jump(i, v) {
  draw(i, v);
  dialog.close();
  revealIssue(true);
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
all(".ticket").forEach((b, i) => (b.onclick = () => {
  draw(i, 0);
  revealIssue();
}));
all(".tabs button").forEach((b, v) => (b.onclick = () => {
  draw(selected, v);
  revealIssue();
}));
$("#panel").onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.go) {
    draw(selected, +b.dataset.go);
    revealIssue(true);
    return;
  }
  if (b.id === "reset") {
    done[selected] = false;
    draw(selected, 0);
    revealIssue(true);
  }
  if (b.id === "run") {
    b.disabled = true;
    b.textContent = "Checking…";
    let i = selected;
    setTimeout(
      () => {
        done[i] = true;
        if (i === selected) {
          const visible = b.isConnected && b.getBoundingClientRect().bottom > 0 &&
            b.getBoundingClientRect().top < innerHeight && !dialog.open;
          draw(selected, view);
          if (visible) revealIssue(true);
        }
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
      const logo = b.querySelector("img, svg").cloneNode(true);
      logo.setAttribute("class", "toolLogo");
      open(logo.outerHTML + "<h2>" + title + "</h2><p>" + desc + "</p>" + button);
      if ($("#example"))
        $("#example").onclick = () => {
          if (link === "#work") return jump(0, k === "postman" ? 1 : 0);
          if (link === "#process") {
            dialog.close();
            $("#process").scrollIntoView();
          } else {
            const target = link === "pipeline" ? $("#pipeline") : link === "sql" ? $("#api-example") : $("#snippet");
            target.click();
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
      const expected = [0, 100, 100.1][i],
        actual = (fixed ? n >= 1000 : n > 1000) ? n / 10 : 0,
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
    suiteLabel("Run 3 tests", "Coupon boundary checks");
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
// Browser checks use local sample responses. The code pop-ups show equivalent examples.
const orderChecks = [
  ["HTTP", 200],
  ["Order ID", 42],
  ["Currency", "INR"],
  ["Total", 900],
];
const orderButton = $("#check-order");
let sampleKey = "before";
function renderOrder(actual) {
  const results = $("#checks");
  results.replaceChildren();
  let passed = 0;
  orderChecks.forEach(([label, expected], i) => {
    const row = document.createElement("div");
    const matches = actual && actual[i] === expected;
    const showValue = (value) =>
      i === 3 && typeof value === "number" ? money(value) : String(value ?? "Missing");
    const cells = [
      label,
      showValue(expected),
      actual ? showValue(actual[i]) : "—",
      actual ? (matches ? "✓ Pass" : "× Fail") : "—",
    ];
    cells.forEach((value, k) => {
      const cell = document.createElement(["b", "span", "span", "strong"][k]);
      cell.textContent = value;
      if (k === 3 && actual) cell.className = matches ? "yes" : "no";
      row.append(cell);
    });
    if (actual) row.className = matches ? "tested" : "tested picked";
    results.append(row);
    if (matches) passed++;
  });
  const failed = orderChecks.length - passed;
  $("#order-result").textContent = actual
    ? failed
      ? passed + " passed · " + failed + " failed"
      : "4 passed · Total matches checkout."
    : "4 order checks";
}
all("[data-order]").forEach((button) => {
  button.onclick = () => {
    sampleKey = button.dataset.order;
    all("[data-order]").forEach((b) => b.setAttribute("aria-pressed", b === button));
    const file = "order-" + sampleKey + ".json";
    $("#sample").href = "qa-portfolio/" + file;
    $("#sample").textContent = file + " ↗";
    renderOrder();
  };
});
orderButton.onclick = async () => {
  const url = $("#sample").href;
  orderButton.disabled = true;
  renderOrder();
  $("#order-result").textContent = "Checking order…";
  try {
    const response = await fetch(url, { cache: "no-store" });
    const body = await response.json();
    if (url === $("#sample").href)
      renderOrder([response.status, body.order_id, body.currency, body.total]);
  } catch {
    if (url === $("#sample").href)
      $("#order-result").textContent = "Couldn’t load the sample. Please retry.";
  } finally {
    orderButton.disabled = false;
  }
};
renderOrder();

function showCode(kind, heading, explanation, blocks) {
  open('<div class="script">' + kind + "</div><h2>" + heading + "</h2><p>" + explanation + "</p>");
  for (const [label, code] of blocks) {
    const title = document.createElement("h3");
    title.textContent = label;
    const pre = document.createElement("pre");
    pre.textContent = code;
    inside.append(title, pre);
  }
}
$("#snippet").onclick = () =>
  showCode(
    "Browser automation",
    "Coupon boundary test",
    "My Selenium suite opens a local checkout form in Chrome. This test runs once per row of basket values and coupon codes. The Gherkin scenario below describes the rule in plain English.",
    [
      [
        "CouponTest.java · TestNG",
        `@Test(dataProvider = "couponCases")
public void verifiesPriceAndFeedback(String amount, String code, String message,
                                     String discount, String total) {
    page.basket(amount).coupon(code).apply();
    assertEquals(page.message(), message, "Coupon feedback");
    assertEquals(page.discount(), discount, "Discount");
    assertEquals(page.total(), total, "Payable total");
}`,
      ],
      [
        "Cucumber · Gherkin scenario",
        `Scenario: Coupon applies at the minimum spend
  Given the basket contains two ₹500 mugs
  And delivery is free
  When I apply the coupon "SAVE10"
  Then the discount should be ₹100
  And the amount due should be ₹900`,
      ],
    ],
  );
$("#api-example").onclick = () =>
  showCode(
    "Order verification",
    "One order, two checks",
    "The REST Assured suite creates an order, then reads it back from a local Java service. This excerpt checks the stored amounts. The SQL is a separate example of how I’d check a PostgreSQL record.",
    [
      [
        "OrderApiTest.java · REST Assured",
        `Response stored = given().spec(api).pathParam("id", id)
        .when().get("/orders/{id}")
        .then().log().ifValidationFails()
        .statusCode(200).contentType(ContentType.JSON)
        .body("order_id", equalTo(id))
        .body("currency", equalTo("INR"))
        .extract().response();
verifyMoney(stored, "subtotal", subtotal);
verifyMoney(stored, "discount", discount);
verifyMoney(stored, "total", total);`,
      ],
      [
        "PostgreSQL · Expected result is true",
        `SELECT order_id, currency, total,
       (currency = 'INR' AND total = 900)
           AS matches_checkout
FROM orders
WHERE order_id = 42;`,
      ],
    ],
  );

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
    '<div class="script">Git &amp; Azure DevOps</div><h2>A sample CI pipeline</h2><p>Here’s how I’d organise checks in continuous integration. Choose a step to explore it.</p><div id="pipes"><button>Build</button><button>API</button><button>Browser</button><button>Report</button></div><p aria-live="polite" id="explain"></p>',
  );
  let pipe = all("#pipes button");
  pipe.forEach(
    (b, i) =>
      (b.onclick = () => {
        pipe.forEach((x) => x.setAttribute("aria-pressed", b === x));
        $("#explain").textContent = [
          "On a Git push, an Azure DevOps pipeline could build the Java project with Maven and run unit tests for the discount calculation.",
          "Run REST Assured tests against the test environment. Check response status, JSON structure and discount values for each basket.",
          "Use Selenium WebDriver and a data-driven TestNG test to check that the browser shows the same prices as the API.",
          "Save failures with screenshots and test logs. A failed checkout check should flag the build for review before deployment.",
        ][i];
      }),
  );
  pipe[0].click();
};

// Career timeline and education notes.
const notes = [
  [
    "From design to release",
    "I tested 15+ websites in an Agile/Scrum team, including online stores, B2B sites and blogs. I turned requirements and Figma designs into test cases, then ran smoke, functional and regression checks across browsers and devices.",
    "I reported 500+ defects with screenshots or recordings and followed fixes through 5–20 retest rounds per site. For WooCommerce, I checked payments, order status and emails. I also verified HubSpot form mapping and chatbot flows.",
    "I led a team of 5–6 and shared release risks with developers, designers and clients.",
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
  [
    "Higher secondary",
    "I completed my higher secondary education at Sankrail Abhoy Charan High School in Howrah in 2021 under the West Bengal Council of Higher Secondary Education (WBCHSE).",
    "That same year, I started my Bachelor of Computer Applications at Seacom Engineering College.",
  ],
];
function historyNote(i) {
  all("[data-stop]").forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  const t = notes[i];
  $("#memory").innerHTML =
    '<div class="show"><div class="script">' +
    t[0] +
    "</div>" +
    t
      .slice(1)
      .map((paragraph) => "<p>" + paragraph + "</p>")
      .join("") +
    (i === 2
      ? '<a class="pill" target="_blank" rel="noopener" href="https://github.com/Ayanita02/Python_Diwali_Sales_Analysis">View Python project</a>'
      : '<button class="pill">View my Resume</button>') +
    "</div>";
  if (i !== 2) $("#memory button").onclick = () => $(".openResume").click();
}
all("[data-stop]").forEach((b, i) => (b.onclick = () => historyNote(i)));
historyNote(0);
