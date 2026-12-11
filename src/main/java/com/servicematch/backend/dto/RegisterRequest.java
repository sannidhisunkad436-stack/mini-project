package com.servicematch.backend.dto;

import java.util.List;

public record RegisterRequest(
        String name,
        String email,
        String password,
        String role,
        String phone,
        List<String> categories,
        String businessName,
        String location,
        Integer experience,
        Integer startingPrice,
        String description
) {
}
