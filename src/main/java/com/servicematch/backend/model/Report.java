package com.servicematch.backend.model;

public record Report(Long id, String type, Long targetId, String reason, Long reporterId,
                     String status, String createdAt) {
}