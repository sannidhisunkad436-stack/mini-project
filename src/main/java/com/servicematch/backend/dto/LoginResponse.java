package com.servicematch.backend.dto;

public record LoginResponse(
        Long id,
        String name,
        String email,
        String phone,
        String role,
        Long providerId,
        String token
) {
}
