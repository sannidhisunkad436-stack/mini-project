package com.servicematch.backend.config;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableJson(HttpMessageNotReadableException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid or malformed request body"));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid parameter: " + ex.getName()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgument(IllegalArgumentException ex) {
        String msg = (ex.getMessage() == null || ex.getMessage().isBlank()) ? "Invalid input" : ex.getMessage();
        return ResponseEntity.badRequest().body(Map.of("message", msg));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDataIntegrity(DataIntegrityViolationException ex) {
        String raw = ex.getMostSpecificCause() != null ? ex.getMostSpecificCause().getMessage() : "";
        String lower = raw == null ? "" : raw.toLowerCase();
        if (lower.contains("users_email_key")) {
            return ResponseEntity.status(409).body(Map.of("message", "Email already registered"));
        }
        if (lower.contains("users_phone_key")) {
            return ResponseEntity.status(409).body(Map.of("message", "Phone number already registered"));
        }
        if (lower.contains("categories_category_name_key")) {
            return ResponseEntity.status(409).body(Map.of("message", "Category already exists"));
        }
        if (lower.contains("reviews_request_id_key")) {
            return ResponseEntity.status(409).body(Map.of("message", "Request already has a review"));
        }
        if (lower.contains("uq_reports_pending_duplicate")) {
            return ResponseEntity.status(409).body(Map.of("message", "Duplicate report"));
        }
        return ResponseEntity.status(409).body(Map.of("message", "Database constraint violation"));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGeneric(Exception ex) {
        return ResponseEntity.status(500).body(Map.of("message", "Internal server error"));
    }
}
