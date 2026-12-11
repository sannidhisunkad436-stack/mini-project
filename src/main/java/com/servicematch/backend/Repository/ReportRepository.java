package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.sql.Types;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.Report;

@Repository
public class ReportRepository {

    private final JdbcTemplate jdbcTemplate;

    public ReportRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final String BASE_SELECT = """
            SELECT r.report_id,
                   r.report_type,
                   r.target_id,
                   r.reason,
                   r.reporter_id,
                   u.full_name AS reporter_name,
                   r.provider_id,
                   r.request_id,
                   r.status,
                   r.created_at
            FROM reports r
            JOIN users u ON u.user_id = r.reporter_id
            """;

    public List<Report> findPending() {
        return jdbcTemplate.query(
                BASE_SELECT + " WHERE r.status = 'pending' ORDER BY r.report_id DESC",
                (rs, rowNum) -> mapRow(rs)
        );
    }

    public List<Report> findAll() {
        return jdbcTemplate.query(
                BASE_SELECT + " ORDER BY r.report_id DESC",
                (rs, rowNum) -> mapRow(rs)
        );
    }

    public Optional<Report> findById(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        return jdbcTemplate.query(
                BASE_SELECT + " WHERE r.report_id = ?",
                (rs, rowNum) -> mapRow(rs),
                id
        ).stream().findFirst();
    }

    public boolean existsPending(String type, Long targetId, Long reporterId, String reason) {
        Integer count = jdbcTemplate.queryForObject(
                """
                SELECT COUNT(*) FROM reports
                WHERE report_type = ? AND target_id = ? AND reporter_id = ? AND reason = ? AND status = 'pending'
                """,
                Integer.class,
                type, targetId, reporterId, reason.trim()
        );
        return count != null && count > 0;
    }

    public Report save(String type, Long targetId, Long reporterId, Long providerId, Long requestId, String reason) {
        String sql = """
                INSERT INTO reports (report_type, target_id, reporter_id, provider_id, request_id, reason, status)
                VALUES (?, ?, ?, ?, ?, ?, 'pending')
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"report_id"});
            ps.setString(1, type);
            ps.setLong(2, targetId);
            ps.setLong(3, reporterId);
            if (providerId == null) {
                ps.setNull(4, Types.INTEGER);
            } else {
                ps.setLong(4, providerId);
            }
            if (requestId == null) {
                ps.setNull(5, Types.INTEGER);
            } else {
                ps.setLong(5, requestId);
            }
            ps.setString(6, reason.trim());
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("Failed to create report");
        }
        return findById(generatedId.longValue()).orElseThrow();
    }

    public void markResolved(Long reportId, String status, Long adminId) {
        jdbcTemplate.update(
                """
                UPDATE reports
                SET status = ?, resolved_by = ?, resolved_at = CURRENT_TIMESTAMP
                WHERE report_id = ?
                """,
                status, adminId, reportId
        );
    }

    private Report mapRow(java.sql.ResultSet rs) throws java.sql.SQLException {
        Timestamp ts = rs.getTimestamp("created_at");
        long reporterId = rs.getLong("reporter_id");
        String reporterName = rs.getString("reporter_name");
        return new Report(
                rs.getLong("report_id"),
                rs.getString("report_type"),
                rs.getLong("target_id"),
                rs.getString("reason"),
                reporterId,
                reporterName + " (ID: " + reporterId + ")",
                rs.getObject("provider_id") == null ? null : rs.getLong("provider_id"),
                rs.getObject("request_id") == null ? null : rs.getLong("request_id"),
                rs.getString("status"),
                ts == null ? "" : ts.toInstant().toString()
        );
    }
}
