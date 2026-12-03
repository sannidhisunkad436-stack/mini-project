package com.servicematch.backend.Repository;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.ActivityLog;

@Repository
public class ActivityLogRepository {

    private final List<ActivityLog> logs = new ArrayList<>();
    private long nextId = 1;

    public void add(String action, String target, String adminName) {
        logs.add(new ActivityLog(nextId++, action, target, adminName, Instant.now().toString()));
    }

    public List<ActivityLog> findAll() {
        return logs;
    }
}