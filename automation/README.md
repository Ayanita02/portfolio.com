# Sunday Shop · QA automation

Two independent Java projects test the same checkout rule. A shopper spending ₹1,000 or more can use SAVE10 once for 10% off. The discount is rounded to the nearest paise, with half a paise rounded up. Delivery is free.

| Project | What the tests exercise | TestNG cases |
| --- | --- | ---: |
| [Checkout UI](checkout-ui/) | Selenium WebDriver types into a local checkout form in Chrome and verifies feedback, discount and payable total. | 9 |
| [Order API](order-api/) | REST Assured creates and retrieves orders over HTTP, checks the stored totals and verifies validation errors. | 11 |

[Try the interactive portfolio demos](https://ayanita02.github.io/portfolio.com/#lab) · [Browse browser tests](checkout-ui/src/test/java/qa/checkout/CouponTest.java) · [Browse API tests](order-api/src/test/java/qa/orders/OrderApiTest.java)

## Run from a terminal

Install JDK 21 and Maven 3.9+. The browser suite also needs Chrome. Maven downloads test dependencies on the first run. Selenium Manager resolves the matching driver when one is not provided.

```sh
git clone https://github.com/Ayanita02/portfolio.com.git
cd portfolio.com
mvn -f automation/checkout-ui/pom.xml clean test
mvn -f automation/order-api/pom.xml clean test
```

Each project writes its own TestNG report to `target/surefire-reports/index.html`. The tests use synthetic data. No credentials, database setup or external store is required.

## How I checked the tests

The original suites passed all 20 cases on JDK 21. I ran them again against temporary copies with one fault introduced into each application.

| Fault introduced | What the tests caught |
| --- | --- |
| Reject baskets at exactly ₹1,000 | Four UI cases failed. The page showed the minimum-spend message for a qualifying basket. |
| Save the subtotal after returning the correct discounted checkout response | Three API cases failed. The ₹1,000 order came back as ₹1,000 instead of ₹900 even though the HTTP status was 200. |

The checked-in applications contain the correct rules. Both projects are personal test examples using a local form and an in-memory service. The portfolio animations illustrate the failure scenarios separately.
