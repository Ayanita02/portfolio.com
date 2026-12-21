# Ayanita Malik · Software Test Engineer

[Interactive portfolio](https://ayanita02.github.io/portfolio.com/) · [Résumé (PDF)](https://ayanita02.github.io/portfolio.com/qa-portfolio/Ayanita-Malik-Software-Test-Engineer.pdf) · [LinkedIn](https://www.linkedin.com/in/ayanitamalik)

I’ve tested 15+ websites and reported 500+ defects. These two personal automation projects follow a shopper’s order from the first coupon check to the saved total.

## Featured QA projects

### [01 · Checkout UI automation](https://github.com/Ayanita02/Automation-Testing-Project)

**Java · Selenium WebDriver · TestNG · Maven** &nbsp; · &nbsp; 9 test cases

Does a basket worth exactly ₹1,000 qualify for 10% off? Selenium drives a checkout form in Chrome and checks the discount, total and error messages. The suite also covers duplicate coupon attempts, cart edits and rounding.

[Read the Selenium tests](https://github.com/Ayanita02/Automation-Testing-Project/blob/main/src/test/java/qa/checkout/CouponTest.java) · [View the page object](https://github.com/Ayanita02/Automation-Testing-Project/blob/main/src/test/java/qa/checkout/CheckoutPage.java) · [Run locally](https://github.com/Ayanita02/Automation-Testing-Project/blob/main/README.md) · [Try the demo](https://ayanita02.github.io/portfolio.com/#lab)

### [02 · Order API automation](https://github.com/Ayanita02/API-Testing-Project)

**Java · REST Assured · TestNG · Maven** &nbsp; · &nbsp; 11 test cases

Can an order return HTTP 200 and still have the wrong total? The suite creates an order, retrieves it by ID and checks that the saved amount is ₹900 after the discount. It also checks invalid requests, unsupported currencies and missing orders.

[Read the API tests](https://github.com/Ayanita02/API-Testing-Project/blob/main/src/test/java/qa/orders/OrderApiTest.java) · [View the local service](https://github.com/Ayanita02/API-Testing-Project/blob/main/src/test/java/qa/orders/DemoOrderApi.java) · [Run locally](https://github.com/Ayanita02/API-Testing-Project/blob/main/README.md) · [Try the demo](https://ayanita02.github.io/portfolio.com/#orders)

## Test results

All **20 TestNG cases passed** locally. To check that the tests could catch regressions, I ran them against temporary copies with two deliberate bugs. Rejecting an eligible ₹1,000 basket triggered four UI failures. Saving the original price triggered three API failures.

[See the test setup and results](automation/README.md) · [Explore my sample bug reports](https://ayanita02.github.io/portfolio.com/#work)
