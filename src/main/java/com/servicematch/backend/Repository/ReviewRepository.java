package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.Review;

@Repository
public class ReviewRepository {

    private final JdbcTemplate jdbcTemplate;

    public ReviewRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean existsByRequestId(Long requestId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM reviews WHERE request_id = ?",
                Integer.class,
                requestId
        );
        return count != null && count > 0;
    }

    public Review save(Long requestId, int rating, String comment) {
        String sql = "INSERT INTO reviews (request_id, rating, comment) VALUES (?, ?, ?)";
        String cleanComment = comment == null ? "" : comment.trim();
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"review_id"});
            ps.setLong(1, requestId);
            ps.setInt(2, rating);
            ps.setString(3, cleanComment);
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("Failed to create review");
        }

        String selectSql = """
                SELECT r.review_id, r.request_id, s.provider_id, sr.customer_id,
                       u.full_name AS customer_name, r.rating, COALESCE(r.comment, '') AS comment, r.created_at
                FROM reviews r
                JOIN service_requests sr ON sr.request_id = r.request_id
                JOIN services s ON s.service_id = sr.service_id
                JOIN users u ON u.user_id = sr.customer_id
                WHERE r.review_id = ?
                """;
        return jdbcTemplate.query(selectSql, (rs, rowNum) -> mapReview(rs), generatedId.longValue())
                .stream().findFirst().orElseThrow();
    }

    public List<Review> findByProviderId(Long providerId) {
        String sql = """
                SELECT r.review_id, r.request_id, s.provider_id, sr.customer_id,
                       u.full_name AS customer_name, r.rating, COALESCE(r.comment, '') AS comment, r.created_at
                FROM reviews r
                JOIN service_requests sr ON sr.request_id = r.request_id
                JOIN services s ON s.service_id = sr.service_id
                JOIN users u ON u.user_id = sr.customer_id
                WHERE s.provider_id = ?
                ORDER BY r.created_at DESC, r.review_id DESC
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapReview(rs), providerId);
    }

    public int deleteByRequestOrReviewId(Long targetId) {
        return jdbcTemplate.update(
                "DELETE FROM reviews WHERE request_id = ? OR review_id = ?",
                targetId, targetId
        );
    }

    private Review mapReview(java.sql.ResultSet rs) throws java.sql.SQLException {
        Timestamp ts = rs.getTimestamp("created_at");
        return new Review(
                rs.getLong("review_id"),
                rs.getLong("request_id"),
                rs.getLong("provider_id"),
                rs.getLong("customer_id"),
                rs.getString("customer_name"),
                rs.getInt("rating"),
                rs.getString("comment"),
                ts == null ? "" : ts.toInstant().toString()
        );
    }
}
