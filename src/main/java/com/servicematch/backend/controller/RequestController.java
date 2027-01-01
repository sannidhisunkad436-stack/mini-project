package com.servicematch.backend.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.Repository.ServiceRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.dto.Dtos.ServiceRequestInput;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.ServiceItem;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.model.User;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class RequestController {

    private final RequestRepository requests;
    private final ProviderRepository providers;
    private final UserRepository users;
    private final ServiceRepository services;

    public RequestController(RequestRepository requests, ProviderRepository providers,
                             UserRepository users, ServiceRepository services) {
        this.requests = requests;
        this.providers = providers;
        this.users = users;
        this.services = services;
    }

    @PostMapping("/requests")
    @Transactional
    public ResponseEntity<?> create(@RequestBody ServiceRequestInput in, HttpServletRequest http) {
        if (!"customer".equals(Auth.role(http))) {
            return Auth.error(403, "Only customers can send service requests");
        }
        if (in == null || in.service() == null || in.service().isBlank()
                || in.preferredDate() == null || in.preferredDate().isBlank()
                || in.description() == null || in.description().isBlank()) {
            return Auth.error(400, "Missing required fields");
        }

        Optional<Provider> provOpt = Optional.empty();
        if (in.providerId() != null) {
            provOpt = providers.findById(in.providerId());
        } else if (in.providerName() != null && !in.providerName().isBlank()) {
            provOpt = providers.findByExactNameOrBusiness(in.providerName());
        }

        if (provOpt.isEmpty() || !"verified".equals(provOpt.get().verificationStatus())
                || !Boolean.TRUE.equals(provOpt.get().isActive())) {
            return Auth.error(400, "Provider not available");
        }
        Provider prov = provOpt.get();

        LocalDate preferredDate;
        try {
            preferredDate = LocalDate.parse(in.preferredDate().trim());
        } catch (Exception e) {
            return Auth.error(400, "preferredDate must be in YYYY-MM-DD format");
        }
        if (preferredDate.isBefore(LocalDate.now())) {
            return Auth.error(400, "Cannot book a service for a past date");
        }

        String preferredTime;
        try {
            preferredTime = ProviderRepository.normalizeTimeSlot(
                    (in.preferredTime() == null || in.preferredTime().isBlank()) ? "Morning" : in.preferredTime());
        } catch (IllegalArgumentException e) {
            return Auth.error(400, e.getMessage());
        }

        String location = (in.location() == null || in.location().isBlank())
                ? (prov.location() == null || prov.location().isBlank() ? "Not specified" : prov.location())
                : in.location().trim();

        String serviceMode = (in.serviceMode() == null || in.serviceMode().isBlank())
                ? "On-site" : in.serviceMode().trim();
        if (!"On-site".equals(serviceMode) && !"Remote".equals(serviceMode)) {
            return Auth.error(400, "serviceMode must be On-site or Remote");
        }

        User customer = users.findById(Auth.userId(http)).orElse(null);
        if (customer == null) {
            return Auth.error(401, "Login required");
        }

        Long serviceId = resolveServiceId(prov.id(), in.serviceId(), in.service());
        if (serviceId == null) {
            return Auth.error(400, "Provider has no active services configured");
        }

        ServiceRequest saved = requests.create(
                customer.id(), serviceId, preferredDate, preferredTime, location, serviceMode, in.description());
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/customers/{id}/requests")
    public ResponseEntity<?> forCustomer(@PathVariable Long id, HttpServletRequest http) {
        if (!Auth.isAdmin(http) && !id.equals(Auth.userId(http))) {
            return Auth.error(403, "Not your requests");
        }
        return ResponseEntity.ok(requests.findByCustomerId(id));
    }

    @GetMapping("/providers/{id}/requests")
    public ResponseEntity<?> forProvider(@PathVariable Long id, HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            if (!"provider".equals(Auth.role(http))) {
                return Auth.error(403, "Providers only");
            }
            Long myProviderId = users.findById(Auth.userId(http)).map(User::providerId).orElse(null);
            if (!id.equals(myProviderId)) {
                return Auth.error(403, "Not your requests");
            }
        }
        return ResponseEntity.ok(requests.findByProviderId(id));
    }

    @PatchMapping("/requests/{id}")
    @Transactional
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                          @RequestBody Map<String, String> body,
                                          HttpServletRequest http) {
        Optional<ServiceRequest> found = requests.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Request not found");
        }

        ServiceRequest r = found.get();
        String next = body == null ? null : body.get("status");
        String role = Auth.role(http);

        if ("customer".equals(role)) {
            if (!r.customerId().equals(Auth.userId(http))) {
                return Auth.error(403, "Not your request");
            }
            if (!"pending".equals(r.status()) || !"cancelled".equals(next)) {
                return Auth.error(400, "Customers can only cancel pending requests");
            }
            return ResponseEntity.ok(requests.updateStatus(id, next));
        }

        if (!"provider".equals(role)) {
            return Auth.error(403, "Providers only");
        }

        Long myProviderId = users.findById(Auth.userId(http)).map(User::providerId).orElse(null);
        if (!r.providerId().equals(myProviderId)) {
            return Auth.error(403, "Not your request");
        }

        boolean allowed =
                ("pending".equals(r.status()) && ("accepted".equals(next) || "rejected".equals(next)))
                || ("accepted".equals(r.status()) && "completed".equals(next));
        if (!allowed) {
            return Auth.error(400, "Invalid status change");
        }

        // FR21: Prevent overlapping accepted bookings for the same provider, date, and time slot
        if ("accepted".equals(next)) {
            LocalDate date = LocalDate.parse(r.preferredDate());
            if (requests.hasAcceptedBookingConflict(r.providerId(), date, r.preferredTime(), r.id())) {
                return ResponseEntity.status(409).body(Map.of(
                        "message",
                        "Cannot accept request: you already have an accepted booking on "
                                + r.preferredDate() + " (" + r.preferredTime() + ")."
                ));
            }
        }

        return ResponseEntity.ok(requests.updateStatus(id, next));
    }

    private Long resolveServiceId(Long providerId, Long requestedServiceId, String serviceName) {
        if (requestedServiceId != null) {
            Optional<ServiceItem> item = services.findById(requestedServiceId);
            if (item.isPresent() && item.get().providerId().equals(providerId)) {
                return item.get().id();
            }
            return null;
        }
        Optional<ServiceItem> byName = services.findByProviderAndNameIgnoreCase(providerId, serviceName);
        if (byName.isPresent()) {
            return byName.get().id();
        }
        List<ServiceItem> all = services.findByProviderId(providerId);
        return all.isEmpty() ? null : all.get(0).id();
    }
}
