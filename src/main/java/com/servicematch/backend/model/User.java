package com.servicematch.backend.model;

public record User(
        Long id,
        String name,
        String email,
        String password,
        String role,
        String phone,
        Long providerId
) {}
