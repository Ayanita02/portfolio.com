# Coupon checkout · Selenium WebDriver

**Java 21 · Selenium WebDriver · TestNG · Maven**

What happens when a shopper applies SAVE10 to exactly ₹1,000? This suite drives a checkout form in Chrome and verifies the text and money amounts a customer sees.

[Read CouponTest.java](src/test/java/qa/checkout/CouponTest.java) · [Page object](src/test/java/qa/checkout/CheckoutPage.java) · [Checkout form](src/test/resources/checkout.html) · [Interactive demo](https://ayanita02.github.io/portfolio.com/#lab)

## Coverage

| Basket or action | Expected outcome |
| --- | --- |
| ₹999 | Minimum-spend message, ₹999.00 due |
| ₹1,000 | ₹100.00 off, ₹900.00 due |
| ₹1,001 | ₹100.10 off, ₹900.90 due |
| ₹1,000.05 | Discount rounds up to ₹100.01, leaving ₹900.04 |
| Lowercase code with surrounding spaces | Same discount as SAVE10 |
| Unknown or blank code | Distinct validation messages, full price retained |
| Apply twice | The discount applies once |
| Reduce a discounted basket to ₹999 | The old discount clears before the next submission |

## Run all nine cases

With JDK 21, Maven 3.9+ and Chrome installed, run from this directory after [cloning the repository](../README.md).

```sh
mvn clean test
```

To watch the browser or run one method, use either of these commands.

```sh
mvn test -Dheaded=true
mvn test -Dtest=CouponTest#editingBasketRemovesOldDiscount
```

Selenium Manager can download ChromeDriver on first use. For an existing Chrome for Testing installation, pass `-Dchrome.binary=/path/to/chrome` and `-Dwebdriver.chrome.driver=/path/to/chromedriver` with matching versions.

## Test design

The [page object](src/test/java/qa/checkout/CheckoutPage.java) owns the locators and waits. Each case opens a fresh copy of the local form. A TestNG data provider supplies seven independent sets of inputs and expected values. Two more tests cover changes to an existing basket.

Open `target/surefire-reports/index.html` after running the suite. Failed cases save browser screenshots under `target/screenshots/`. The test run closes the driver even after a failure.

During a regression check, changing the minimum-spend condition to reject ₹1,000 caused four failures and four screenshots. All nine cases passed with the inclusive boundary restored.
