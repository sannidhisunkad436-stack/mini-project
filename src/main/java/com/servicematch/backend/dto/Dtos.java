package com.servicematch.backend.dto;

import java.util.List;
import com.servicematch.backend.model.AvailabilitySlot;
import com.servicematch.backend.model.Provider;

public final class Dtos {

    private Dtos() {
    }

    public record SearchRequest(String keyword, String category, String location, String budget,
                                String date, String time) {
    }

    public record ScoreItem(String label, String weight, double score, double contribution) {
    }

    public record RankingScore(double total, String note, List<ScoreItem> breakdown) {
    }

    public record ProviderResult(
            Long id, String name, String businessName, String category, List<String> categories,
            List<String> serviceKeywords, String location, List<String> serviceArea,
            int experience, String experienceLabel, int startingPrice, String description,
            String verificationStatus, Boolean isActive, double rating, int totalReviews,
            List<String> availableDates, List<String> availableTimes,
            List<AvailabilitySlot> availableSlots, RankingScore rankingScore) {

        public static ProviderResult from(Provider p, RankingScore rs) {
            return new ProviderResult(
                    p.id(), p.name(), p.businessName(), p.category(), p.categories(),
                    p.serviceKeywords(), p.location(), p.serviceArea(),
                    p.experience(), p.experienceLabel(), p.startingPrice(), p.description(),
                    p.verificationStatus(), p.isActive(), p.rating(), p.totalReviews(),
                    p.availableDates(), p.availableTimes(), p.availableSlots(), rs
            );
        }
    }

    public record ServiceRequestInput(
            Long providerId,
            String providerName,
            Long serviceId,
            String service,
            String preferredDate,
            String preferredTime,
            String location,
            String serviceMode,
            String description
    ) {
    }

    public record ReviewInput(Long requestId, Integer rating, String comment) {
    }

    public record ReportInput(String type, Long targetId, String reason) {
    }

    public record CategoryInput(String name, String description) {
    }

    public record ServiceInput(Long categoryId, String categoryName, String serviceName,
                               Integer price, String description) {
    }

    public record CustomerUpdateInput(String name, String email, String phone,
                                      String oldPassword, String newPassword) {
    }

    public record AvailabilityUpdateInput(List<AvailabilitySlot> slots) {
    }

    public record ServiceAreaInput(String city, String areaName, String pincode) {
    }
}
