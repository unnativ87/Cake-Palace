package com.cakecraft.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class WhatsAppService {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppService.class);

    private final ObjectMapper json;

    private final HttpClient client =
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    public WhatsAppService(ObjectMapper json) {
        this.json = json;
    }

    public void notifyNewOrder(String orderId, String email, Map order, BigDecimal total) {

        if (!"true".equalsIgnoreCase(System.getenv("WHATSAPP_ENABLED"))) {
            return;
        }

        try {
            String token = System.getenv("WHATSAPP_ACCESS_TOKEN");
            String phoneId = System.getenv("WHATSAPP_PHONE_NUMBER_ID");
            String recipient = System.getenv("WHATSAPP_RECIPIENT");

            if (token == null
                    || token.isBlank()
                    || phoneId == null
                    || phoneId.isBlank()
                    || recipient == null
                    || recipient.isBlank()) {
                log.warn("WhatsApp configuration is incomplete");
                return;
            }

            StringBuilder message = new StringBuilder();

            message.append("*CAKE PALACE - NEW ORDER*\n\n");
            message.append("Order ID: ").append(orderId).append("\n");
            message.append("Customer: ").append(order.get("name")).append("\n");
            message.append("Phone: ").append(order.get("phone")).append("\n");
            message.append("Email: ").append(email).append("\n\n");

            message.append("*Order Details*\n");

            List<Map> items = (List<Map>) order.get("items");

            for (Map item : items) {
                message.append("\nCake: ").append(item.get("name"));
                message.append("\nWeight: ").append(item.get("weight")).append(" kg");
                message.append("\nQuantity: ").append(item.get("qty"));
                message.append("\nEggless: ")
                        .append(Boolean.TRUE.equals(item.get("eggless")) ? "Yes" : "No");
                message.append("\nCake Message: ").append(item.getOrDefault("message", ""));
                message.append("\n");
            }

            message.append("\n*Delivery Details*\n");
            message.append("Address: ").append(order.get("address")).append("\n");
            message.append("Date: ").append(order.get("date")).append("\n");
            message.append("Time Slot: ").append(order.get("slot")).append("\n");
            message.append("\n*Total Amount: INR ").append(total).append("*\n");
            message.append("Payment: Cash on Delivery\n");
            message.append("Status: PLACED\n\n");
            message.append("Please check your admin dashboard.");

            Map<String, Object> payload =
                    Map.of(
                            "messaging_product", "whatsapp",
                            "recipient_type", "individual",
                            "to", recipient,
                            "type", "text",
                            "text", Map.of("preview_url", false, "body", message.toString()));

            HttpRequest request =
                    HttpRequest.newBuilder()
                            .uri(
                                    URI.create(
                                            "https://graph.facebook.com/v23.0/"
                                                    + phoneId
                                                    + "/messages"))
                            .timeout(Duration.ofSeconds(10))
                            .header("Authorization", "Bearer " + token)
                            .header("Content-Type", "application/json")
                            .POST(
                                    HttpRequest.BodyPublishers.ofString(
                                            json.writeValueAsString(payload)))
                            .build();

            client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                    .whenComplete(
                            (response, error) -> {
                                if (error != null) {
                                    log.warn("WhatsApp notification failed for order {}", orderId);
                                } else if (response.statusCode() >= 200
                                        && response.statusCode() < 300) {
                                    log.info(
                                            "WhatsApp notification accepted for order {}", orderId);
                                } else {
                                    log.warn(
                                            "WhatsApp API failed for order {}. HTTP status: {}",
                                            orderId,
                                            response.statusCode());
                                }
                            });

        } catch (Exception ex) {
            log.warn("WhatsApp notification could not be initiated for order {}", orderId);
        }
    }
}
