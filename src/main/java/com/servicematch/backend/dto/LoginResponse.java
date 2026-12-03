package com.servicematch.backend.dto;

public record LoginResponse(Long id, String name, String email, String role, Long providerId, String token) {
}
