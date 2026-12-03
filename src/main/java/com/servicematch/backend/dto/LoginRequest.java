package com.servicematch.backend.dto;

public record LoginRequest(String email, String password, String role) {
}