package com.servicematch.backend.model;

public record ServiceRequest(
        Long id,
        Long customerId,
        String customerName,
        Long providerId,
        String providerName,
        String service,
        String preferredDate,
        String preferredTime,
        String location,
        String serviceMode,
        String description,
        String status,
        String submittedOn,
        boolean hasReview,
        Integer rating,
        String comment
) {
    public ServiceRequest withId(Long newId) {
        return new ServiceRequest(newId, customerId, customerName, providerId, providerName, service,
                preferredDate, preferredTime, location, serviceMode, description, status, submittedOn,
                hasReview, rating, comment);
    }

    public ServiceRequest withStatus(String newStatus) {
        return new ServiceRequest(id, customerId, customerName, providerId, providerName, service,
                preferredDate, preferredTime, location, serviceMode, description, newStatus, submittedOn,
                hasReview, rating, comment);
    }

    public ServiceRequest withReview(int newRating, String newComment) {
        return new ServiceRequest(id, customerId, customerName, providerId, providerName, service,
                preferredDate, preferredTime, location, serviceMode, description, status, submittedOn,
                true, newRating, newComment);
    }

    public ServiceRequest withoutReview() {
        return new ServiceRequest(id, customerId, customerName, providerId, providerName, service,
                preferredDate, preferredTime, location, serviceMode, description, status, submittedOn,
                false, null, "");
    }
}