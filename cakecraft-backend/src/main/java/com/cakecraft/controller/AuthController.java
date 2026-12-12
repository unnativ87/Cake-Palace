package com.cakecraft.controller;

import com.auth0.jwt.JWT;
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
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AuthController extends BackendSupport {
    public AuthController(JdbcTemplate db, ObjectMapper json) {
        super(db, json);
    }

    @PostMapping("/signup")
    public Object signup(@RequestBody Map m) {
        String e = val(m, "email").toLowerCase(), p = val(m, "password");
        check(
                e.matches("[^@ ]+@[^@ ]+\\.[^@ ]+") && p.length() >= 8,
                "Valid email and 8 character password required");
        check(
                db.queryForObject("select count(*) from cc_users where email=?", Integer.class, e)
                        == 0,
                "Email already registered");
        db.update("insert into cc_users values(?,?,?)", e, bcrypt.encode(p), "CUSTOMER");
        return Map.of("ok", true);
    }

    @PostMapping("/login")
    public Object login(@RequestBody Map m) {
        String e = val(m, "email").toLowerCase();
        var r = db.queryForList("select pass,role from cc_users where email=?", e);
        if (r.isEmpty() || !bcrypt.matches(val(m, "password"), r.getFirst().get("PASS").toString()))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return Map.of(
                "token",
                JWT.create()
                        .withSubject(e)
                        .withExpiresAt(Instant.now().plusSeconds(28800))
                        .sign(alg),
                "role",
                r.getFirst().get("ROLE"));
    }
}
