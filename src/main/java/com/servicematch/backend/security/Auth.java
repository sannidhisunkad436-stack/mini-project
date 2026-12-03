package com.servicematch.backend.security;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import jakarta.servlet.http.HttpServletRequest;

public final class Auth {

    private Auth() {
    }

    public static Long userId(HttpServletRequest r) {
        return (Long) r.getAttribute("userId");
    }

    public static String role(HttpServletRequest r) {
        return (String) r.getAttribute("role");
    }

    public static boolean isAdmin(HttpServletRequest r) {
        return "admin".equals(role(r));
    }

    public static ResponseEntity<Map<String, String>> error(int status, String message) {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }
}