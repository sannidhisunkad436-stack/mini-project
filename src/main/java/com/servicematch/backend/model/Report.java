package com.servicematch.backend.model;

public record Report(
        Long id,
        String type,
        Long targetId,
        String reason,
        Long reporterId,
        String reporter,
        Long providerId,
        Long requestId,
        String status,
        String createdAt
) {
    public Report(Long id, String type, Long targetId, String reason, Long reporterId,
                  String status, String createdAt) {
        this(id, type, targetId, reason, reporterId, "User #" + reporterId, null, null, status, createdAt);
    }
}
