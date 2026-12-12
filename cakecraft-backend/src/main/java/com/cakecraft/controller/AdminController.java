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
public class AdminController extends BackendSupport {
    public AdminController(JdbcTemplate db, ObjectMapper json) {
        super(db, json);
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

    @GetMapping("/admin/orders")
    public Object all(@RequestHeader("Authorization") String h) {
        admin(h);
        return orders("select * from cc_orders order by created desc");
    }

    @PutMapping("/admin/orders/{id}")
    public Object status(
            @RequestHeader("Authorization") String h, @PathVariable String id, @RequestBody Map m) {
        admin(h);
        String s = val(m, "status");
        check(
                List.of(
                                "PLACED",
                                "CONFIRMED",
                                "BAKING",
                                "OUT_FOR_DELIVERY",
                                "DELIVERED",
                                "CANCELLED")
                        .contains(s),
                "Invalid status");
        db.update("update cc_orders set status=? where id=?", s, id);
        return Map.of("ok", true);
    }

    @PostMapping("/admin/cakes")
    public Object add(@RequestHeader("Authorization") String h, @RequestBody Map m) {
        admin(h);
        BigDecimal price = new BigDecimal(val(m, "price"));
        check(
                price.signum() > 0 && !val(m, "name").isBlank() && !val(m, "category").isBlank(),
                "Invalid cake");
        db.update(
                "insert into cc_cakes(name,category,price,image) values(?,?,?,?)",
                val(m, "name"),
                val(m, "category"),
                price,
                val(m, "image"));
        return Map.of("ok", true);
    }

    @DeleteMapping("/admin/cakes/{id}")
    public Object remove(@RequestHeader("Authorization") String h, @PathVariable int id) {
        admin(h);
        db.update("update cc_cakes set active=0 where id=?", id);
        return Map.of("ok", true);
    }
}
