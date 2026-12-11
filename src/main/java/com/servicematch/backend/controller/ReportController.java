package com.servicematch.backend.controller;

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
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.ReportRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.Repository.ReviewRepository;
import com.servicematch.backend.dto.Dtos.ReportInput;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.Report;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportRepository reports;
    private final ProviderRepository providers;
    private final RequestRepository requests;
    private final ReviewRepository reviews;
    private final ActivityLogRepository logs;

    public ReportController(ReportRepository reports, ProviderRepository providers,
                            RequestRepository requests, ReviewRepository reviews,
                            ActivityLogRepository logs) {
        this.reports = reports;
        this.providers = providers;
        this.requests = requests;
        this.reviews = reviews;
        this.logs = logs;
    }

    // Any logged-in user can report a provider or a review
    @PostMapping
    @Transactional
    public ResponseEntity<?> submit(@RequestBody ReportInput in, HttpServletRequest http) {
        if (in == null || in.type() == null
                || (!"provider".equals(in.type()) && !"review".equals(in.type()))
                || in.targetId() == null || in.reason() == null || in.reason().isBlank()) {
            return Auth.error(400, "Type (provider or review), target and reason are required");
        }

        Long reporterId = Auth.userId(http);
        String reason = in.reason().trim();

        if (reports.existsPending(in.type(), in.targetId(), reporterId, reason)) {
            return Auth.error(400, "Duplicate report");
        }

        Long providerId = null;
        Long requestId = null;

        if ("provider".equals(in.type())) {
            Optional<Provider> prov = providers.findById(in.targetId());
            if (prov.isEmpty()) {
                return Auth.error(404, "Provider not found");
            }
            providerId = prov.get().id();
        } else {
            Optional<ServiceRequest> reqOpt = requests.findById(in.targetId());
            if (reqOpt.isEmpty() || !reqOpt.get().hasReview()) {
                return Auth.error(404, "Review not found for this request");
            }
            requestId = reqOpt.get().id();
            providerId = reqOpt.get().providerId();
        }

        Report saved = reports.save(in.type(), in.targetId(), reporterId, providerId, requestId, reason);
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<?> list(HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        return ResponseEntity.ok(reports.findPending());
    }

    // Admin: {"action": "dismiss"} or {"action": "removeContent"}
    @PatchMapping("/{id}")
    @Transactional
    public ResponseEntity<?> resolve(@PathVariable Long id,
                                     @RequestBody Map<String, String> body,
                                     HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        Optional<Report> found = reports.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Report not found");
        }

        Report rep = found.get();
        if (!"pending".equals(rep.status())) {
            return Auth.error(400, "Report has already been processed");
        }

        String action = body == null ? null : body.get("action");
        Long adminId = Auth.userId(http);
        String target = rep.type() + " ID " + rep.targetId();

        if ("dismiss".equals(action)) {
            reports.markResolved(id, "dismissed", adminId);
            logs.add(adminId, "Report dismissed", target);
            return ResponseEntity.ok(reports.findById(id).orElse(rep));
        }

        if ("removeContent".equals(action)) {
            boolean removed = false;

            if ("provider".equals(rep.type())) {
                Optional<Provider> prov = providers.findById(rep.targetId());
                if (prov.isPresent()) {
                    providers.replace(prov.get().withIsActive(false));
                    removed = true;
                }
            } else if ("review".equals(rep.type())) {
                int deleted = reviews.deleteByRequestOrReviewId(rep.targetId());
                removed = deleted > 0;
            }

            if (!removed) {
                return Auth.error(400, "Content removal failed or nothing to remove");
            }
            reports.markResolved(id, "resolved", adminId);
            logs.add(adminId, "Content removed", target);
            return ResponseEntity.ok(reports.findById(id).orElse(rep));
        }

        return Auth.error(400, "Unsupported report action");
    }
}
