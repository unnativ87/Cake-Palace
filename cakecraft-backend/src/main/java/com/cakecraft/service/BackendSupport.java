package com.cakecraft.service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.fasterxml.jackson.databind.*;
import java.math.*;
import java.time.*;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@org.springframework.stereotype.Service
public class BackendSupport {
    protected final JdbcTemplate db;
    protected final ObjectMapper json;
    protected final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();
    protected final Algorithm alg =
            Algorithm.HMAC256(
                    Objects.requireNonNull(System.getenv("JWT_SECRET"), "Set JWT_SECRET"));

    public BackendSupport(JdbcTemplate db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    public String val(Map m, String k) {
        return Objects.toString(m.get(k), "").trim();
    }

    public void check(boolean b, String msg) {
        if (!b) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    public String user(String h) {
        try {
            return JWT.require(alg).build().verify(h.substring(7)).getSubject();
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
    }

    public void admin(String h) {
        if (!"ADMIN"
                .equals(
                        db.queryForObject(
                                "select role from cc_users where email=?", String.class, user(h))))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }
}
