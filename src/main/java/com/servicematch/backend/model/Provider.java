package com.servicematch.backend.model;

import java.util.List;

public record Provider(
        Long id,
        String name,
        String businessName,
        String category,
        List<String> serviceKeywords,
        String location,
        List<String> serviceArea,
        int experience,
        String experienceLabel,
        int startingPrice,
        String description,
        String verificationStatus,
        Boolean isActive,
        double rating,
        int totalReviews,
        List<String> availableDates,
        List<String> availableTimes
) {
    public Provider withIsActive(boolean active) {
        return new Provider(id, name, businessName, category, serviceKeywords, location, serviceArea,
                experience, experienceLabel, startingPrice, description, verificationStatus, active,
                rating, totalReviews, availableDates, availableTimes);
    }

    public Provider withVerificationStatus(String status) {
        return new Provider(id, name, businessName, category, serviceKeywords, location, serviceArea,
                experience, experienceLabel, startingPrice, description, status, isActive,
                rating, totalReviews, availableDates, availableTimes);
    }

    public Provider withRating(double newRating, int newTotal) {
        return new Provider(id, name, businessName, category, serviceKeywords, location, serviceArea,
                experience, experienceLabel, startingPrice, description, verificationStatus, isActive,
                newRating, newTotal, availableDates, availableTimes);
    }
}