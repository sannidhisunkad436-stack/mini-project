package com.servicematch.backend.model;

public record Review(
        Long id,
        Long requestId,
        Long providerId,
        Long customerId,
        String customerName,
        int rating,
        String comment,
        String createdAt
) {
}
