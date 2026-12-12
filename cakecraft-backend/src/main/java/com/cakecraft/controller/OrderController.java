package com.cakecraft.controller;

import com.cakecraft.service.BackendSupport;
import com.fasterxml.jackson.databind.*;
import java.math.*;
import java.time.*;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class OrderController extends BackendSupport {
    private final com.cakecraft.service.WhatsAppService whatsAppService;

    public OrderController(
            JdbcTemplate db,
            ObjectMapper json,
            com.cakecraft.service.WhatsAppService whatsAppService) {
        super(db, json);
        this.whatsAppService = whatsAppService;
    }

    @PostMapping("/orders")
    public Object order(@RequestHeader("Authorization") String h, @RequestBody Map m)
            throws Exception {
        String e = user(h);
        for (String k : List.of("name", "phone", "address", "date", "slot"))
            check(!val(m, k).isBlank(), "Missing " + k);
        check(val(m, "phone").matches("[0-9]{10}"), "Invalid phone");
        check(!LocalDate.parse(val(m, "date")).isBefore(LocalDate.now()), "Invalid date");
        List<Map> items = (List<Map>) m.get("items");
        check(items != null && !items.isEmpty(), "Empty cart");
        BigDecimal total = BigDecimal.ZERO;
        for (Map item : items) {
            int id = Integer.parseInt(val(item, "id")), qty = Integer.parseInt(val(item, "qty"));
            BigDecimal weight = new BigDecimal(val(item, "weight"));
            check(
                    qty > 0
                            && qty <= 20
                            && List.of("0.5", "1", "2").contains(weight.toPlainString()),
                    "Invalid quantity or weight");
            var cake =
                    db.queryForMap("select name,price from cc_cakes where id=? and active=1", id);
            BigDecimal price =
                    new BigDecimal(cake.get("PRICE").toString())
                            .multiply(weight)
                            .multiply(BigDecimal.valueOf(2))
                            .add(
                                    Boolean.TRUE.equals(item.get("eggless"))
                                            ? BigDecimal.valueOf(50)
                                            : BigDecimal.ZERO);
            item.put("name", cake.get("NAME"));
            item.put("unitPrice", price);
            total = total.add(price.multiply(BigDecimal.valueOf(qty)));
        }
        m.put("payment", "COD");
        String id = UUID.randomUUID().toString();
        db.update(
                "insert into cc_orders(id,email,details,total,status) values(?,?,?,?,?)",
                id,
                e,
                json.writeValueAsString(m),
                total,
                "PLACED");
        whatsAppService.notifyNewOrder(id, e, m, total);
        return Map.of("id", id, "total", total);
    }

    List<Map<String, Object>> orders(String sql, Object... args) {
        return db.query(
                sql,
                (rs, n) -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("ID", rs.getString("ID"));
                    m.put("EMAIL", rs.getString("EMAIL"));
                    m.put("DETAILS", rs.getString("DETAILS"));
                    m.put("TOTAL", rs.getBigDecimal("TOTAL"));
                    m.put("STATUS", rs.getString("STATUS"));
                    return m;
                },
                args);
    }

    @GetMapping("/orders")
    public Object mine(@RequestHeader("Authorization") String h) {
        return orders("select * from cc_orders where email=? order by created desc", user(h));
    }
}
