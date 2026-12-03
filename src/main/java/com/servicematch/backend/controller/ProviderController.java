package com.servicematch.backend.controller;

import java.util.List;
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
import com.servicematch.backend.dto.Dtos.ProviderResult;
import com.servicematch.backend.dto.Dtos.SearchRequest;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.User;
import com.servicematch.backend.ranking.SearchService;
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/providers")
public class ProviderController {

    private final ProviderRepository providers;
    private final SearchService searchService;
    private final UserRepository users;
    private final ActivityLogRepository logs;

    public ProviderController(ProviderRepository providers, SearchService searchService,
         UserRepository users, ActivityLogRepository logs) {
        this.providers = providers;
        this.searchService = searchService;
        this.users = users;
        this.logs = logs;
    }

    @GetMapping("/verified")
    public List<Provider> verified() {
        return providers.findVerifiedActive();
    }

    @PostMapping("/search")
    public List<ProviderResult> search(@RequestBody SearchRequest filters) {
        return searchService.search(filters);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        Optional<Provider> found = providers.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Provider not found");
        }
        return ResponseEntity.ok(found.get());
    }

    // Admin only: suspend/reactivate ({"isActive": true/false}) or verify ({"verificationStatus": "verified"})
    @PatchMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Map<String, Object> body,
                                    HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        Optional<Provider> found = providers.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Provider not found");
        }

        String adminName = users.findById(Auth.userId(http)).map(User::name).orElse("Admin");
        Provider p = found.get();
        String target = p.name() + " (ID: " + p.id() + ")";

        if (body.containsKey("isActive")) {
            boolean active = Boolean.TRUE.equals(body.get("isActive"));
            p = p.withIsActive(active);
            logs.add(active ? "Provider reactivated" : "Provider suspended", target, adminName);
        }

        if (body.get("verificationStatus") instanceof String s
                && (s.equals("verified") || s.equals("pending") || s.equals("rejected"))) {
            p = p.withVerificationStatus(s);
            logs.add(s.equals("verified") ? "Provider Verified" : "Provider status: " + s, target, adminName);
        }

        providers.replace(p);
        return ResponseEntity.ok(p);
    }
}