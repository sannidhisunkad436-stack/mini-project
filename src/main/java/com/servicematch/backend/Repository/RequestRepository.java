package com.servicematch.backend.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.ServiceRequest;

@Repository
public class RequestRepository {

    private final List<ServiceRequest> requests = new ArrayList<>();
    private long nextId = 5;

    public RequestRepository() {
        requests.add(seed(1, 101, "Priya Sharma", 1, "Ramesh Kumar", "Pipe Repair", "2026-12-05", "Morning",
                "Hubballi", "Kitchen tap is leaking and needs immediate repair.", "pending", "2026-11-25"));
        requests.add(seed(2, 101, "Priya Sharma", 2, "Suresh Patil", "Mathematics Tutoring", "2026-11-20",
                "Afternoon", "Dharwad", "Need 10 sessions of class 12 maths coaching for board exam preparation.",
                "completed", "2026-11-01"));
        requests.add(seed(3, 101, "Priya Sharma", 3, "Mahesh Sharma", "Laptop Repair", "2026-12-02", "Evening",
                "Hubballi", "Laptop screen is cracked. Need replacement.", "accepted", "2026-11-24"));
        requests.add(seed(4, 102, "Rohit Desi", 1, "Ramesh Kumar", "Bathroom Plumbing", "2026-12-06",
                "Afternoon", "Hubballi", "Complete bathroom plumbing overhaul for new flat.", "pending",
                "2026-11-26"));
    }

    private ServiceRequest seed(long id, long customerId, String customerName, long providerId,
                                String providerName, String service, String date, String time, String location,
                                String description, String status, String submittedOn) {
        return new ServiceRequest(id, customerId, customerName, providerId, providerName, service, date, time,
                location, "On-site", description, status, submittedOn, false, null, null);
    }

    public List<ServiceRequest> findAll() {
        return requests;
    }

    public Optional<ServiceRequest> findById(Long id) {
        return requests.stream().filter(r -> r.id().equals(id)).findFirst();
    }

    public List<ServiceRequest> findByCustomerId(Long customerId) {
        return requests.stream().filter(r -> r.customerId().equals(customerId)).toList();
    }

    public List<ServiceRequest> findByProviderId(Long providerId) {
        return requests.stream().filter(r -> r.providerId().equals(providerId)).toList();
    }

    public ServiceRequest save(ServiceRequest request) {
        ServiceRequest saved = request.withId(nextId++);
        requests.add(saved);
        return saved;
    }

    public void replace(ServiceRequest updated) {
        for (int i = 0; i < requests.size(); i++) {
            if (requests.get(i).id().equals(updated.id())) {
                requests.set(i, updated);
                return;
            }
        }
    }
}