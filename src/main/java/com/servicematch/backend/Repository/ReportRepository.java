package com.servicematch.backend.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.Report;

@Repository
public class ReportRepository {

    private final List<Report> reports = new ArrayList<>();
    private long nextId = 1;

    public List<Report> findAll() {
        return reports;
    }

    public Optional<Report> findById(Long id) {
        return reports.stream().filter(r -> r.id().equals(id)).findFirst();
    }

    public boolean exists(String type, Long targetId, Long reporterId, String reason) {
        return reports.stream().anyMatch(r -> r.type().equals(type) && r.targetId().equals(targetId)
                && r.reporterId().equals(reporterId) && r.reason().equals(reason));
    }

    public Report save(Report report) {
        Report saved = new Report(nextId++, report.type(), report.targetId(), report.reason(),
                report.reporterId(), report.status(), report.createdAt());
        reports.add(saved);
        return saved;
    }

    public void delete(Long id) {
        reports.removeIf(r -> r.id().equals(id));
    }
}
