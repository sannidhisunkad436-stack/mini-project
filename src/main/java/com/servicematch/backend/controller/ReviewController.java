package com.servicematch.backend.controller;

import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.dto.Dtos.ReviewInput;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class ReviewController {

    private final RequestRepository requests;
    private final ProviderRepository providers;

    public ReviewController(RequestRepository requests, ProviderRepository providers) {
        this.requests = requests;
        this.providers = providers;
    }

    // One review (1-5) per completed request, by the customer who made it
    @PostMapping("/reviews")
    public ResponseEntity<?> submit(@RequestBody ReviewInput in, HttpServletRequest http) {
        if (!"customer".equals(Auth.role(http))) {
            return Auth.error(403, "Only customers can review");
        }
        if (in.requestId() == null || in.rating() == null || in.rating() < 1 || in.rating() > 5) {
            return Auth.error(400, "Request id and a rating from 1 to 5 are required");
        }

        Optional<ServiceRequest> found = requests.findById(in.requestId());
        if (found.isEmpty()) {
            return Auth.error(404, "Request not found");
        }

        ServiceRequest r = found.get();
        if (!r.customerId().equals(Auth.userId(http))) {
            return Auth.error(403, "Not your request");
        }
        if (!"completed".equals(r.status())) {
            return Auth.error(400, "Can only review completed requests");
        }
        if (r.hasReview()) {
            return Auth.error(400, "Request already has a review");
        }

        String comment = in.comment() == null ? "" : in.comment();
        requests.replace(r.withReview(in.rating(), comment));

        Optional<Provider> prov = providers.findById(r.providerId());
        if (prov.isPresent()) {
            Provider p = prov.get();
            int n = p.totalReviews();
            double avg = (p.rating() * n + in.rating()) / (n + 1);
            providers.replace(p.withRating(Math.round(avg * 100.0) / 100.0, n + 1));
        }

        return ResponseEntity.ok(Map.of("requestId", r.id(), "rating", in.rating(), "comment", comment));
    }
}