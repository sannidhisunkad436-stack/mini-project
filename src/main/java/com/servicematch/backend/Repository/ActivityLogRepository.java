package com.servicematch.backend.Repository;

import java.sql.Timestamp;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.ActivityLog;

@Repository
public class ActivityLogRepository {

    private final JdbcTemplate jdbcTemplate;

    public ActivityLogRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void add(Long adminId, String action, String target, String description) {
        if (adminId == null) {
            throw new IllegalArgumentException("adminId is required for activity log");
        }
        String safeAction = action != null && action.length() > 50 ? action.substring(0, 50) : action;
        String desc = (description == null || description.isBlank()) ? target : description;
        jdbcTemplate.update(
                "INSERT INTO admin_actions (admin_id, action_type, target, action_description) VALUES (?, ?, ?, ?)",
                adminId, safeAction, target, desc
        );
    }

    public void add(Long adminId, String action, String target) {
        add(adminId, action, target, target);
    }

    public List<ActivityLog> findAll() {
        String sql = """
                SELECT a.action_id,
                       a.action_type,
                       COALESCE(NULLIF(a.target, ''), a.action_description, '') AS target,
                       u.full_name AS admin_name,
                       a.created_at
                FROM admin_actions a
                JOIN users u ON u.user_id = a.admin_id
                ORDER BY a.created_at DESC, a.action_id DESC
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Timestamp ts = rs.getTimestamp("created_at");
            return new ActivityLog(
                    rs.getLong("action_id"),
                    rs.getString("action_type"),
                    rs.getString("target"),
                    rs.getString("admin_name"),
                    ts == null ? "" : ts.toInstant().toString()
            );
        });
    }
}
