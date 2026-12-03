package com.servicematch.backend.controller;

import java.time.Instant;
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
import com.servicematch.backend.dto.Dtos.ReportInput;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.Report;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.model.User;
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.ReportRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportRepository reports;
    private final ProviderRepository providers;
    private final RequestRepository requests;
    private final UserRepository users;
    private final ActivityLogRepository logs;

    public ReportController(ReportRepository reports, ProviderRepository providers, RequestRepository requests,
                            UserRepository users, ActivityLogRepository logs) {
        this.reports = reports;
        this.providers = providers;
        this.requests = requests;
        this.users = users;
        this.logs = logs;
    }

    // Any logged-in user can report a provider or a review
    @PostMapping
    public ResponseEntity<?> submit(@RequestBody ReportInput in, HttpServletRequest http) {
        if (in.type() == null || (!in.type().equals("provider") && !in.type().equals("review"))
                || in.targetId() == null || in.reason() == null || in.reason().isBlank()) {
            return Auth.error(400, "Type (provider or review), target and reason are required");
        }
        Long reporterId = Auth.userId(http);
        if (reports.exists(in.type(), in.targetId(), reporterId, in.reason())) {
            return Auth.error(400, "Duplicate report");
        }
        Report saved = reports.save(new Report(null, in.type(), in.targetId(), in.reason(), reporterId,
                "pending", Instant.now().toString()));
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<?> list(HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        return ResponseEntity.ok(reports.findAll());
    }

    // Admin: {"action": "dismiss"} or {"action": "removeContent"}
    @PatchMapping("/{id}")
    public ResponseEntity<?> resolve(@PathVariable Long id, @RequestBody Map<String, String> body,
                                     HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        Optional<Report> found = reports.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Report not found");
        }

        Report rep = found.get();
        String action = body.get("action");
        String adminName = users.findById(Auth.userId(http)).map(User::name).orElse("Admin");
        String target = rep.type() + " ID " + rep.targetId();

        if ("dismiss".equals(action)) {
            reports.delete(id);
            logs.add("Report dismissed", target, adminName);
            return ResponseEntity.ok(rep);
        }

        if ("removeContent".equals(action)) {
            boolean removed = false;

            if (rep.type().equals("provider")) {
                Optional<Provider> prov = providers.findById(rep.targetId());
                if (prov.isPresent()) {
                    providers.replace(prov.get().withIsActive(false));
                    removed = true;
                }
            } else if (rep.type().equals("review")) {
                Optional<ServiceRequest> found2 = requests.findById(rep.targetId());
                if (found2.isPresent() && found2.get().hasReview()) {
                    ServiceRequest req = found2.get();
                    Optional<Provider> prov = providers.findById(req.providerId());
                    if (prov.isPresent()) {
                        Provider p = prov.get();
                        int oldCount = p.totalReviews();
                        if (oldCount > 0) {
                            int newCount = oldCount - 1;
                            double newRating = newCount > 0
                                    ? (p.rating() * oldCount - req.rating()) / newCount : 0;
                            providers.replace(p.withRating(Math.round(newRating * 100.0) / 100.0, newCount));
                        }
                    }
                    requests.replace(req.withoutReview());
                    removed = true;
                }
            }

            if (!removed) {
                return Auth.error(400, "Content removal failed or nothing to remove");
            }
            reports.delete(id);
            logs.add("Content removed", target, adminName);
            return ResponseEntity.ok(rep);
        }

        return Auth.error(400, "Unsupported report action");
    }
}