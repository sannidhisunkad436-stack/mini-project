package com.servicematch.backend.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.model.ActivityLog;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.RequestRepository;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProviderRepository providers;
    private final RequestRepository requests;
    private final ActivityLogRepository logs;

    public AdminController(ProviderRepository providers, RequestRepository requests, ActivityLogRepository logs) {
        this.providers = providers;
        this.requests = requests;
        this.logs = logs;
    }

    @GetMapping("/providers")
    public List<Provider> providers() {
        return providers.findAll();
    }

    @GetMapping("/requests")
    public List<ServiceRequest> requests() {
        return requests.findAll();
    }

    @GetMapping("/activity-logs")
    public List<ActivityLog> activityLogs() {
        return logs.findAll();
    }
}