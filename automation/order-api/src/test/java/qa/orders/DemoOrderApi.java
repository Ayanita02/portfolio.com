package qa.orders;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.InetSocketAddress;
import java.util.HashMap;
import java.util.Map;

/** A small local checkout service for repeatable API tests. No real payments or customer records. */
final class DemoOrderApi implements AutoCloseable {
    private final ObjectMapper json = new ObjectMapper()
            .enable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS)
            .enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS);
    private final HttpServer server;
    private final Map<String, Order> orders = new HashMap<>();
    private int nextId = 42;

    record Order(int order_id, String currency, BigDecimal subtotal,
                 BigDecimal discount, BigDecimal total) {}

    DemoOrderApi() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/orders", this::handle);
        server.start();
    }

    int port() { return server.getAddress().getPort(); }

    private void handle(HttpExchange request) throws IOException {
        try (request) {
            String path = request.getRequestURI().getPath();
            if (path.equals("/orders") && request.getRequestMethod().equals("POST")) {
                create(request);
            } else if (path.matches("/orders/[0-9]+") && request.getRequestMethod().equals("GET")) {
                Order order = orders.get(path);
                if (order == null) send(request, 404, Map.of("error", "ORDER_NOT_FOUND"));
                else send(request, 200, order);
            } else {
                send(request, 405, Map.of("error", "METHOD_NOT_ALLOWED"));
            }
        }
    }

    private void create(HttpExchange request) throws IOException {
        JsonNode body;
        try {
            body = json.readTree(request.getRequestBody());
        } catch (JsonProcessingException invalid) {
            send(request, 400, Map.of("error", "INVALID_JSON"));
            return;
        }
        if (body == null || !body.path("subtotal").isNumber()) {
            send(request, 400, Map.of("error", "INVALID_SUBTOTAL"));
            return;
        }
        BigDecimal amount = body.get("subtotal").decimalValue();
        if (amount.signum() <= 0 || amount.scale() > 2 ||
                amount.compareTo(new BigDecimal("1000000")) > 0) {
            send(request, 400, Map.of("error", "INVALID_SUBTOTAL"));
            return;
        }
        if (!"INR".equals(body.path("currency").asText())) {
            send(request, 422, Map.of("error", "UNSUPPORTED_CURRENCY"));
            return;
        }
        BigDecimal discount = BigDecimal.ZERO;
        if (body.has("coupon")) {
            if (!"SAVE10".equalsIgnoreCase(body.path("coupon").asText().trim())) {
                send(request, 422, Map.of("error", "INVALID_COUPON"));
                return;
            }
            if (amount.compareTo(new BigDecimal("1000")) < 0) {
                send(request, 422, Map.of("error", "MINIMUM_NOT_MET"));
                return;
            }
            discount = amount.movePointLeft(1).setScale(2, RoundingMode.HALF_UP);
        }
        Order order = new Order(nextId++, "INR", amount, discount, amount.subtract(discount));
        String path = "/orders/" + order.order_id();
        orders.put(path, order);
        request.getResponseHeaders().set("Location", path);
        send(request, 201, order);
    }

    private void send(HttpExchange request, int status, Object body) throws IOException {
        byte[] bytes = json.writeValueAsBytes(body);
        request.getResponseHeaders().set("Content-Type", "application/json");
        request.sendResponseHeaders(status, bytes.length);
        request.getResponseBody().write(bytes);
    }

    @Override public void close() { server.stop(0); }
}
