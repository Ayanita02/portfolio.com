# Order totals · REST Assured

**Java 21 · REST Assured · TestNG · Maven**

Does a discounted order keep its price after checkout? The suite posts an order, checks the creation response and reads the saved order back by ID. It verifies the subtotal, discount, currency and total independently of the service calculation.

[Read OrderApiTest.java](src/test/java/qa/orders/OrderApiTest.java) · [Local HTTP service](src/test/java/qa/orders/DemoOrderApi.java) · [Interactive demo](https://ayanita02.github.io/portfolio.com/#orders)

## Run all eleven cases

Install JDK 21 and Maven 3.9+. From this directory after [cloning the repository](../README.md), run the whole suite or only the create-and-retrieve cases.

```sh
mvn clean test
mvn test -Dtest=OrderApiTest#storedOrderMatchesCheckout
```

TestNG starts a Java HTTP server on an available loopback port, then shuts it down after the run. Records live in memory for the duration of the suite. No accounts, API keys, installed database or separate server process are needed. Open `target/surefire-reports/index.html` for results.

## Example exchange

Send `POST /orders` with a JSON body.

```json
{"subtotal":1000,"currency":"INR","coupon":"SAVE10"}
```

Expect HTTP 201 and a Location header. Retrieve the generated resource with `GET /orders/{id}`. For example, order 42 returns HTTP 200 and the following values.

```json
{"order_id":42,"currency":"INR","subtotal":1000,"discount":100.00,"total":900.00}
```

Tests use the actual generated ID. A successful status alone cannot prove that the stored total is correct.

## Coverage

| Cases | Scenario | Expected result |
| ---: | --- | --- |
| 3 | SAVE10 on ₹1,000, ₹1,001 and ₹1,000.05 | HTTP 201 then 200, with totals of ₹900.00, ₹900.90 and ₹900.04 |
| 1 | Coupon omitted | Full price and zero discount |
| 3 | Malformed JSON, missing subtotal or negative subtotal | HTTP 400 with the corresponding error |
| 3 | Unsupported currency, ineligible basket or invalid code | HTTP 422 with the corresponding error |
| 1 | Unknown order ID | HTTP 404 and ORDER_NOT_FOUND |

The service uses decimal arithmetic with half-up rounding. During a regression check, saving the full subtotal while returning the correct creation response caused all three discounted read-back cases to fail. The other eight passed. The corrected service passed all eleven.
