package qa.orders;

import static io.restassured.RestAssured.given;
import static io.restassured.config.JsonConfig.jsonConfig;
import static io.restassured.config.RestAssuredConfig.config;
import static io.restassured.path.json.config.JsonPathConfig.NumberReturnType.BIG_DECIMAL;
import static org.hamcrest.Matchers.*;
import static org.testng.Assert.assertEquals;

import io.restassured.builder.RequestSpecBuilder;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.Map;
import org.testng.annotations.*;

public class OrderApiTest {
    private DemoOrderApi server;
    private RequestSpecification api;

    @BeforeClass
    public void startService() throws IOException {
        server = new DemoOrderApi();
        api = new RequestSpecBuilder()
                .setBaseUri("http://127.0.0.1")
                .setPort(server.port())
                .setConfig(config().jsonConfig(jsonConfig().numberReturnType(BIG_DECIMAL)))
                .setContentType(ContentType.JSON)
                .build();
    }

    @DataProvider
    public Object[][] eligibleBaskets() {
        return new Object[][] {
            {"1000", "100.00", "900.00"},
            {"1001", "100.10", "900.90"},
            {"1000.05", "100.01", "900.04"}
        };
    }

    @Test(dataProvider = "eligibleBaskets")
    public void storedOrderMatchesCheckout(String subtotal, String discount, String total) {
        Map<String, Object> basket = Map.of("subtotal", new BigDecimal(subtotal),
                                           "currency", "INR", "coupon", "SAVE10");
        Response created = given().spec(api).body(basket)
                .when().post("/orders")
                .then().log().ifValidationFails()
                .statusCode(201).contentType(ContentType.JSON)
                .body("order_id", greaterThan(0))
                .extract().response();
        int id = created.path("order_id");
        assertEquals(created.header("Location"), "/orders/" + id);
        verifyMoney(created, "total", total);

        Response stored = given().spec(api).pathParam("id", id)
                .when().get("/orders/{id}")
                .then().log().ifValidationFails()
                .statusCode(200).contentType(ContentType.JSON)
                .body("order_id", equalTo(id))
                .body("currency", equalTo("INR"))
                .extract().response();
        verifyMoney(stored, "subtotal", subtotal);
        verifyMoney(stored, "discount", discount);
        verifyMoney(stored, "total", total);
    }

    private static void verifyMoney(Response response, String field, String expected) {
        response.then().body(field, instanceOf(Number.class));
        BigDecimal actual = new BigDecimal(response.path(field).toString());
        assertEquals(actual.compareTo(new BigDecimal(expected)), 0,
                     field + " expected " + expected + " but received " + actual);
    }

    @Test
    public void fullPriceWithoutCoupon() {
        given().spec(api).body(Map.of("subtotal", 1000, "currency", "INR"))
                .when().post("/orders")
                .then().statusCode(201)
                .body("discount", equalTo(0)).body("total", equalTo(1000));
    }

    @DataProvider
    public Object[][] invalidOrders() {
        return new Object[][] {
            {"{", 400, "INVALID_JSON"},
            {Map.of("currency", "INR"), 400, "INVALID_SUBTOTAL"},
            {Map.of("subtotal", -1, "currency", "INR"), 400, "INVALID_SUBTOTAL"},
            {Map.of("subtotal", 1000, "currency", "USD"), 422, "UNSUPPORTED_CURRENCY"},
            {Map.of("subtotal", 999, "currency", "INR", "coupon", "SAVE10"), 422, "MINIMUM_NOT_MET"},
            {Map.of("subtotal", 1000, "currency", "INR", "coupon", "SAVE50"), 422, "INVALID_COUPON"}
        };
    }

    @Test(dataProvider = "invalidOrders")
    public void rejectsInvalidOrders(Object body, int status, String reason) {
        given().spec(api).body(body)
                .when().post("/orders")
                .then().log().ifValidationFails()
                .statusCode(status).contentType(ContentType.JSON)
                .body("error", equalTo(reason))
                .body("$", not(hasKey("order_id")));
    }

    @Test
    public void unknownOrderReturnsNotFound() {
        given().spec(api).when().get("/orders/0")
                .then().statusCode(404).body("error", equalTo("ORDER_NOT_FOUND"));
    }

    @AfterClass(alwaysRun = true)
    public void stopService() {
        if (server != null) server.close();
    }
}
