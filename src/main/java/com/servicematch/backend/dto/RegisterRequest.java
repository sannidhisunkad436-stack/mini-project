package com.servicematch.backend.dto;

import java.util.List;

public record RegisterRequest(String name, String email, String password, String role, String phone,
                              List<String> categories) {
}