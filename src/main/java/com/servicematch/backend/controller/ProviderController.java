package com.servicematch.backend.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.CategoryRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.ReviewRepository;
import com.servicematch.backend.Repository.ServiceRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.dto.Dtos.AvailabilityUpdateInput;
import com.servicematch.backend.dto.Dtos.ProviderResult;
import com.servicematch.backend.dto.Dtos.SearchRequest;
import com.servicematch.backend.dto.Dtos.ServiceAreaInput;
import com.servicematch.backend.dto.Dtos.ServiceInput;
import com.servicematch.backend.model.AvailabilitySlot;
import com.servicematch.backend.model.Category;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.ServiceItem;
import com.servicematch.backend.model.User;
import com.servicematch.backend.ranking.SearchService;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class ProviderController {

    private final ProviderRepository providers;
    private final SearchService searchService;
    private final UserRepository users;
    private final ActivityLogRepository logs;
    private final ServiceRepository services;
    private final CategoryRepository categories;
    private final ReviewRepository reviews;

    public ProviderController(ProviderRepository providers, SearchService searchService,
                              UserRepository users, ActivityLogRepository logs,
                              ServiceRepository services, CategoryRepository categories,
                              ReviewRepository reviews) {
        this.providers = providers;
        this.searchService = searchService;
        this.users = users;
        this.logs = logs;
        this.services = services;
        this.categories = categories;
        this.reviews = reviews;
    }

    @GetMapping("/providers/verified")
    public List<Provider> verified() {
        return providers.findVerifiedActive();
    }

    @PostMapping("/providers/search")
    public List<ProviderResult> search(@RequestBody SearchRequest filters) {
        return searchService.search(filters);
    }

    @GetMapping("/providers/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        Optional<Provider> found = providers.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Provider not found");
        }
        return ResponseEntity.ok(found.get());
    }

    @GetMapping("/providers/{id}/reviews")
    public ResponseEntity<?> providerReviews(@PathVariable Long id) {
        if (providers.findById(id).isEmpty()) {
            return Auth.error(404, "Provider not found");
        }
        return ResponseEntity.ok(reviews.findByProviderId(id));
    }

    @GetMapping("/providers/{id}/services")
    public ResponseEntity<?> listServices(@PathVariable Long id) {
        if (providers.findById(id).isEmpty()) {
            return Auth.error(404, "Provider not found");
        }
        return ResponseEntity.ok(services.findByProviderId(id));
    }

    @PostMapping("/providers/{id}/services")
    @Transactional
    public ResponseEntity<?> addService(@PathVariable Long id,
                                        @RequestBody ServiceInput in,
                                        HttpServletRequest http) {
        if (!canManageProvider(id, http)) {
            return Auth.error(403, "Not allowed to manage services for this provider");
        }
        if (providers.findById(id).isEmpty()) {
            return Auth.error(404, "Provider not found");
        }
        if (in == null || in.serviceName() == null || in.serviceName().isBlank()) {
            return Auth.error(400, "Service name is required");
        }
        if (in.price() == null || in.price() < 0) {
            return Auth.error(400, "Price must be 0 or greater");
        }

        Optional<Category> cat = resolveCategory(in.categoryId(), in.categoryName());
        if (cat.isEmpty() || !cat.get().isActive()) {
            return Auth.error(400, "Valid active category is required");
        }

        ServiceItem created = services.create(id, cat.get().id(), in.serviceName(), in.price(), in.description());
        return ResponseEntity.ok(created);
    }

    @PatchMapping("/services/{serviceId}")
    @Transactional
    public ResponseEntity<?> updateService(@PathVariable Long serviceId,
                                           @RequestBody ServiceInput in,
                                           HttpServletRequest http) {
        Optional<ServiceItem> existing = services.findById(serviceId);
        if (existing.isEmpty()) {
            return Auth.error(404, "Service not found");
        }
        ServiceItem current = existing.get();
        if (!canManageProvider(current.providerId(), http)) {
            return Auth.error(403, "Not allowed to edit this service");
        }
        String nextName = (in.serviceName() == null || in.serviceName().isBlank())
                ? current.serviceName() : in.serviceName().trim();
        int nextPrice = in.price() == null ? current.price() : in.price();
        if (nextPrice < 0) {
            return Auth.error(400, "Price must be 0 or greater");
        }
        String nextDesc = in.description() == null ? current.description() : in.description();

        Long nextCatId = current.categoryId();
        if (in.categoryId() != null || (in.categoryName() != null && !in.categoryName().isBlank())) {
            Optional<Category> cat = resolveCategory(in.categoryId(), in.categoryName());
            if (cat.isEmpty() || !cat.get().isActive()) {
                return Auth.error(400, "Valid active category is required");
            }
            nextCatId = cat.get().id();
        }

        return ResponseEntity.ok(services.update(serviceId, nextCatId, nextName, nextPrice, nextDesc));
    }

    @DeleteMapping("/services/{serviceId}")
    @Transactional
    public ResponseEntity<?> deleteService(@PathVariable Long serviceId, HttpServletRequest http) {
        Optional<ServiceItem> existing = services.findById(serviceId);
        if (existing.isEmpty()) {
            return Auth.error(404, "Service not found");
        }
        if (!canManageProvider(existing.get().providerId(), http)) {
            return Auth.error(403, "Not allowed to delete this service");
        }
        if (services.countRequestsReferencingService(serviceId) > 0) {
            return Auth.error(409, "Cannot delete a service that has existing service requests");
        }
        services.delete(serviceId);
        return ResponseEntity.ok(Map.of("message", "Service deleted"));
    }

    @PostMapping("/providers/{id}/areas")
    @Transactional
    public ResponseEntity<?> addArea(@PathVariable Long id,
                                     @RequestBody ServiceAreaInput in,
                                     HttpServletRequest http) {
        if (!canManageProvider(id, http)) {
            return Auth.error(403, "Not allowed to manage service areas for this provider");
        }
        if (providers.findById(id).isEmpty()) {
            return Auth.error(404, "Provider not found");
        }
        if (in == null || in.city() == null || in.city().isBlank()) {
            return Auth.error(400, "City is required");
        }
        providers.addServiceArea(id, in.city(), in.areaName(), in.pincode());
        return ResponseEntity.ok(providers.findById(id).orElseThrow());
    }

    // Role-aware: Admin updates isActive/verificationStatus; Provider updates their own profile fields
    @PatchMapping("/providers/{id}")
    @Transactional
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @RequestBody Map<String, Object> body,
                                    HttpServletRequest http) {
        Optional<Provider> found = providers.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Provider not found");
        }

        Provider p = found.get();
        String target = p.name() + " (ID: " + p.id() + ")";

        if (Auth.isAdmin(http) && (body.containsKey("isActive") || body.containsKey("verificationStatus"))) {
            Long adminId = Auth.userId(http);
            if (body.containsKey("isActive")) {
                boolean active = Boolean.TRUE.equals(body.get("isActive"));
                p = p.withIsActive(active);
                logs.add(adminId, active ? "Provider reactivated" : "Provider suspended", target);
            }
            if (body.get("verificationStatus") instanceof String s) {
                if (!s.equals("verified") && !s.equals("pending") && !s.equals("rejected")) {
                    return Auth.error(400, "Invalid verification status");
                }
                p = p.withVerificationStatus(s);
                logs.add(adminId,
                        s.equals("verified") ? "Provider Verified"
                                : (s.equals("rejected") ? "Provider Verification Rejected" : "Provider status: " + s),
                        target);
            }
            providers.replace(p);
            return ResponseEntity.ok(providers.findById(id).orElse(p));
        }

        if (!canManageProvider(id, http)) {
            return Auth.error(403, "Not allowed to update this provider profile");
        }

        // Provider self-update (FR7: verificationStatus & rating are never editable by provider)
        String businessName = body.get("businessName") instanceof String bn && !bn.isBlank()
                ? bn.trim() : p.businessName();
        String location = body.get("location") instanceof String loc ? loc.trim() : p.location();
        String description = body.get("description") instanceof String desc ? desc.trim() : p.description();

        int experience = p.experience();
        if (body.get("experience") instanceof Number n) {
            experience = n.intValue();
        }
        if (experience < 0) {
            return Auth.error(400, "Experience must be 0 or greater");
        }

        Integer startingPrice = null;
        if (body.get("startingPrice") instanceof Number n) {
            startingPrice = n.intValue();
            if (startingPrice < 0) {
                return Auth.error(400, "Starting price cannot be negative (FR27)");
            }
        }

        providers.updateProfile(id, businessName, experience, description, location);
        if (startingPrice != null) {
            services.syncBaseStartingPrice(id, startingPrice);
        }

        return ResponseEntity.ok(providers.findById(id).orElseThrow());
    }

    @PatchMapping("/providers/{id}/verification")
    @Transactional
    public ResponseEntity<?> updateVerification(@PathVariable Long id,
                                                @RequestBody Map<String, String> body,
                                                HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        Optional<Provider> found = providers.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Provider not found");
        }

        String status = body == null ? null : body.get("verificationStatus");
        if (!"verified".equals(status) && !"rejected".equals(status) && !"pending".equals(status)) {
            return Auth.error(400, "Invalid verification status");
        }

        Provider updated = found.get().withVerificationStatus(status);
        providers.replace(updated);

        String target = updated.name() + " (ID: " + updated.id() + ")";
        String action = switch (status) {
            case "verified" -> "Provider Verified";
            case "rejected" -> "Provider Verification Rejected";
            default -> "Provider status: " + status;
        };
        logs.add(Auth.userId(http), action, target);

        return ResponseEntity.ok(providers.findById(id).orElse(updated));
    }

    @PatchMapping("/providers/{id}/availability")
    @Transactional
    public ResponseEntity<?> updateAvailability(@PathVariable Long id,
                                                @RequestBody AvailabilityUpdateInput in,
                                                HttpServletRequest http) {
        if (!canManageProvider(id, http)) {
            return Auth.error(403, "Not allowed to update availability for this provider");
        }
        if (providers.findById(id).isEmpty()) {
            return Auth.error(404, "Provider not found");
        }

        List<AvailabilitySlot> slots = (in == null || in.slots() == null) ? List.of() : in.slots();
        for (AvailabilitySlot slot : slots) {
            if (slot == null || slot.date() == null || slot.date().isBlank()
                    || slot.time() == null || slot.time().isBlank()) {
                return Auth.error(400, "Each availability slot requires date (YYYY-MM-DD) and time (Morning/Afternoon/Evening)");
            }
            try {
                LocalDate.parse(slot.date().trim());
                ProviderRepository.normalizeTimeSlot(slot.time());
            } catch (Exception e) {
                return Auth.error(400, "Invalid availability slot: " + e.getMessage());
            }
        }

        providers.replaceAvailability(id, slots);
        return ResponseEntity.ok(providers.findById(id).orElseThrow());
    }

    private boolean canManageProvider(Long providerId, HttpServletRequest http) {
        if (Auth.isAdmin(http)) {
            return true;
        }
        if (!"provider".equals(Auth.role(http))) {
            return false;
        }
        Long myProviderId = users.findById(Auth.userId(http)).map(User::providerId).orElse(null);
        return providerId != null && providerId.equals(myProviderId);
    }

    private Optional<Category> resolveCategory(Long categoryId, String categoryName) {
        if (categoryId != null) {
            return categories.findById(categoryId);
        }
        if (categoryName != null && !categoryName.isBlank()) {
            return categories.findByNameIgnoreCase(categoryName);
        }
        return Optional.empty();
    }
}
