package com.servicematch.backend.security;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final JwtUtil jwtUtil;

    public AuthInterceptor(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    private static boolean isPublicProviderGet(HttpServletRequest request) {
        if (!"GET".equalsIgnoreCase(request.getMethod())) {
            return false;
        }
        String uri = request.getRequestURI();
        return uri != null && uri.matches("^/api/providers/\\d+(?:/services|/reviews)?$");
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod()) || isPublicProviderGet(request)) {
            return true;
        }

        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            return reject(response, 401, "Login required");
        }

        Claims claims;
        try {
            claims = jwtUtil.parse(header.substring(7).trim());
        } catch (Exception e) {
            return reject(response, 401, "Invalid or expired token");
        }

        Object rawUserId = claims.get("userId");
        Object rawRole = claims.get("role");
        if (!(rawUserId instanceof Number) || !(rawRole instanceof String role) || role.isBlank()) {
            return reject(response, 401, "Invalid token claims");
        }

        Long userId = ((Number) rawUserId).longValue();

        if (request.getRequestURI().startsWith("/api/admin") && !"admin".equals(role)) {
            return reject(response, 403, "Admins only");
        }

        request.setAttribute("userId", userId);
        request.setAttribute("role", role);
        return true;
    }

    private boolean reject(HttpServletResponse response, int status, String message) throws Exception {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        String safe = message == null ? "" : message.replace("\\", "\\\\").replace("\"", "\\\"");
        response.getWriter().write("{\"message\":\"" + safe + "\"}");
        return false;
    }
}
