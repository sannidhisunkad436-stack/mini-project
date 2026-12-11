package com.servicematch.backend.model;

public record ServiceItem(
        Long id,
        Long providerId,
        Long categoryId,
        String categoryName,
        String serviceName,
        int price,
        String description
) {
}
