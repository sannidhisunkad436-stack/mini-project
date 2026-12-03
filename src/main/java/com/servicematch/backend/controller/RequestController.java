package com.servicematch.backend.controller;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.dto.Dtos.ServiceRequestInput;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.model.User;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class RequestController {

    private final RequestRepository requests;
    private final ProviderRepository providers;
    private final UserRepository users;

    public RequestController(RequestRepository requests, ProviderRepository providers, UserRepository users) {
        this.requests = requests;
        this.providers = providers;
        this.users = users;
    }

    // Customer sends a new request to a provider
    @PostMapping("/requests")
    public ResponseEntity<?> create(@RequestBody ServiceRequestInput in, HttpServletRequest http) {
        if (!"customer".equals(Auth.role(http))) {
            return Auth.error(403, "Only customers can send service requests");
        }
        if (in.providerId() == null || in.service() == null || in.service().isBlank()
                || in.preferredDate() == null || in.preferredDate().isBlank()
                || in.description() == null || in.description().isBlank()) {
            return Auth.error(400, "Missing required fields");
        }

        Optional<Provider> prov = providers.findById(in.providerId());
        if (prov.isEmpty() || !"verified".equals(prov.get().verificationStatus())
                || !Boolean.TRUE.equals(prov.get().isActive())) {
            return Auth.error(400, "Provider not available");
        }

        User customer = users.findById(Auth.userId(http)).orElse(null);
        if (customer == null) {
            return Auth.error(401, "Login required");
        }

        ServiceRequest saved = requests.save(new ServiceRequest(null, customer.id(), customer.name(),
                prov.get().id(), prov.get().name(), in.service(), in.preferredDate(), in.preferredTime(),
                in.location(), in.serviceMode(), in.description(), "pending", LocalDate.now().toString(),
                false, null, null));
        return ResponseEntity.ok(saved);
    }

    // Customer dashboard: my requests
    @GetMapping("/customers/{id}/requests")
    public ResponseEntity<?> forCustomer(@PathVariable Long id, HttpServletRequest http) {
        if (!Auth.isAdmin(http) && !id.equals(Auth.userId(http))) {
            return Auth.error(403, "Not your requests");
        }
        return ResponseEntity.ok(requests.findByCustomerId(id));
    }

    // Provider dashboard: requests sent to me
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

    // Provider accepts/rejects (pending) or completes (accepted) a request
    @PatchMapping("/requests/{id}")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body,
                                          HttpServletRequest http) {
        if (!"provider".equals(Auth.role(http))) {
            return Auth.error(403, "Providers only");
        }
        Optional<ServiceRequest> found = requests.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Request not found");
        }

        ServiceRequest r = found.get();
        Long myProviderId = users.findById(Auth.userId(http)).map(User::providerId).orElse(null);
        if (!r.providerId().equals(myProviderId)) {
            return Auth.error(403, "Not your request");
        }

        String next = body.get("status");
        boolean allowed =
                ("pending".equals(r.status()) && ("accepted".equals(next) || "rejected".equals(next)))
                || ("accepted".equals(r.status()) && "completed".equals(next));
        if (!allowed) {
            return Auth.error(400, "Invalid status change");
        }

        ServiceRequest updated = r.withStatus(next);
        requests.replace(updated);
        return ResponseEntity.ok(updated);
    }
}