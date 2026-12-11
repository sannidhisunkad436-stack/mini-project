package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.ServiceRequest;

@Repository
public class RequestRepository {

    private final JdbcTemplate jdbcTemplate;

    public RequestRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final String BASE_SELECT = """
            SELECT sr.request_id,
                   sr.customer_id,
                   cu.full_name AS customer_name,
                   p.provider_id,
                   pu.full_name AS provider_name,
                   sr.service_id,
                   s.service_name,
                   sr.scheduled_date,
                   COALESCE(sr.preferred_time, '') AS preferred_time,
                   sr.address,
                   sr.service_mode,
                   COALESCE(sr.description, '') AS description,
                   sr.status,
                   sr.request_date,
                   rev.review_id,
                   rev.rating,
                   COALESCE(rev.comment, '') AS comment
            FROM service_requests sr
            JOIN users cu ON cu.user_id = sr.customer_id
            JOIN services s ON s.service_id = sr.service_id
            JOIN provider_profiles p ON p.provider_id = s.provider_id
            JOIN users pu ON pu.user_id = p.user_id
            LEFT JOIN reviews rev ON rev.request_id = sr.request_id
            """;

    public List<ServiceRequest> findAll() {
        return jdbcTemplate.query(BASE_SELECT + " ORDER BY sr.request_id DESC", (rs, rowNum) -> mapRow(rs));
    }

    public Optional<ServiceRequest> findById(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        return jdbcTemplate.query(BASE_SELECT + " WHERE sr.request_id = ?", (rs, rowNum) -> mapRow(rs), id)
                .stream().findFirst();
    }

    public List<ServiceRequest> findByCustomerId(Long customerId) {
        return jdbcTemplate.query(
                BASE_SELECT + " WHERE sr.customer_id = ? ORDER BY sr.request_id DESC",
                (rs, rowNum) -> mapRow(rs),
                customerId
        );
    }

    public List<ServiceRequest> findByProviderId(Long providerId) {
        return jdbcTemplate.query(
                BASE_SELECT + " WHERE p.provider_id = ? ORDER BY sr.request_id DESC",
                (rs, rowNum) -> mapRow(rs),
                providerId
        );
    }

    public boolean hasAcceptedBookingConflict(Long providerId, LocalDate date, String timeSlot, Long excludeRequestId) {
        String sql = """
                SELECT COUNT(*)
                FROM service_requests sr
                JOIN services s ON s.service_id = sr.service_id
                WHERE s.provider_id = ?
                  AND sr.status = 'accepted'
                  AND sr.scheduled_date::date = ?
                  AND COALESCE(sr.preferred_time, '') = ?
                  AND sr.request_id <> ?
                """;
        Integer count = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                providerId,
                java.sql.Date.valueOf(date),
                timeSlot == null ? "" : timeSlot,
                excludeRequestId == null ? -1L : excludeRequestId
        );
        return count != null && count > 0;
    }

    public ServiceRequest create(Long customerId, Long serviceId, LocalDate preferredDate,
                                 String preferredTime, String location, String serviceMode, String description) {
        String sql = """
                INSERT INTO service_requests
                    (customer_id, service_id, scheduled_date, preferred_time, status, address, service_mode, description)
                VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)
                """;

        LocalTime slotTime = switch (preferredTime) {
            case "Morning" -> LocalTime.of(9, 0);
            case "Afternoon" -> LocalTime.of(14, 0);
            case "Evening" -> LocalTime.of(18, 0);
            default -> LocalTime.of(9, 0);
        };
        Timestamp scheduledTs = Timestamp.valueOf(LocalDateTime.of(preferredDate, slotTime));
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"request_id"});
            ps.setLong(1, customerId);
            ps.setLong(2, serviceId);
            ps.setTimestamp(3, scheduledTs);
            ps.setString(4, preferredTime);
            ps.setString(5, location.trim());
            ps.setString(6, serviceMode);
            ps.setString(7, description.trim());
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("Failed to create service request");
        }
        return findById(generatedId.longValue()).orElseThrow();
    }

    public ServiceRequest updateStatus(Long requestId, String status) {
        jdbcTemplate.update("UPDATE service_requests SET status = ? WHERE request_id = ?", status, requestId);
        return findById(requestId).orElseThrow();
    }

    private ServiceRequest mapRow(java.sql.ResultSet rs) throws java.sql.SQLException {
        Timestamp scheduled = rs.getTimestamp("scheduled_date");
        Timestamp reqDate = rs.getTimestamp("request_date");
        String prefDate = scheduled == null ? "" : scheduled.toLocalDateTime().toLocalDate().toString();
        String submittedOn = reqDate == null ? "" : reqDate.toLocalDateTime().toLocalDate().toString();

        String prefTime = rs.getString("preferred_time");
        if ((prefTime == null || prefTime.isBlank()) && scheduled != null) {
            int hour = scheduled.toLocalDateTime().getHour();
            prefTime = hour < 12 ? "Morning" : (hour < 17 ? "Afternoon" : "Evening");
        }

        boolean hasReview = rs.getObject("review_id") != null;
        Integer rating = rs.getObject("rating") == null ? null : rs.getInt("rating");

        return new ServiceRequest(
                rs.getLong("request_id"),
                rs.getLong("customer_id"),
                rs.getString("customer_name"),
                rs.getLong("provider_id"),
                rs.getString("provider_name"),
                rs.getLong("service_id"),
                rs.getString("service_name"),
                prefDate,
                prefTime,
                rs.getString("address"),
                rs.getString("service_mode"),
                rs.getString("description"),
                rs.getString("status"),
                submittedOn,
                hasReview,
                rating,
                hasReview ? rs.getString("comment") : null
        );
    }
}
