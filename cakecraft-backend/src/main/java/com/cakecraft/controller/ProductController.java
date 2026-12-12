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
public class ProductController extends BackendSupport {
    public ProductController(JdbcTemplate db, ObjectMapper json) {
        super(db, json);
    }

    @GetMapping("/cakes")
    public Object cakes() {
        return db.queryForList(
                "select id,name,category,price,image from cc_cakes where active=1 order by id");
    }
}
