package com.servicematch.backend.model;

public record ActivityLog(Long id, String action, String target, String adminName, String timestamp) {
}