
package com.servicematch.backend.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import com.servicematch.backend.model.Provider;

@Repository
public class ProviderRepository {

    private final JdbcTemplate jdbcTemplate;

    public ProviderRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Provider> findAll() {
        String sql = """
                SELECT p.provider_id, u.full_name,
                       p.experience_years, p.verification_status,
                       p.description,
                       COALESCE((
                           SELECT AVG(r.rating)
                           FROM reviews r
                           JOIN service_requests sr ON sr.request_id = r.request_id
                           JOIN services s ON s.service_id = sr.service_id
                           WHERE s.provider_id = p.provider_id
                       ), 0) AS rating,
                       (
                           SELECT COUNT(*)
                           FROM reviews r
                           JOIN service_requests sr ON sr.request_id = r.request_id
                           JOIN services s ON s.service_id = sr.service_id
                           WHERE s.provider_id = p.provider_id
                       ) AS total_reviews
                FROM provider_profiles p
                JOIN users u ON u.user_id = p.user_id
                ORDER BY p.provider_id
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Long id = rs.getLong("provider_id");
            String name = rs.getString("full_name");

            List<String> serviceNames = jdbcTemplate.queryForList(
                    "SELECT service_name FROM services WHERE provider_id = ?",
                    String.class, id);

            List<String> categories = jdbcTemplate.queryForList(
                    """
                    SELECT DISTINCT c.category_name
                    FROM services s
                    JOIN categories c ON c.category_id = s.category_id
                    WHERE s.provider_id = ?
                    """, String.class, id);

            List<String> areas = jdbcTemplate.queryForList(
                    "SELECT DISTINCT city FROM service_areas WHERE provider_id = ?",
                    String.class, id);

            List<String> dates = jdbcTemplate.queryForList(
                    "SELECT DISTINCT day_of_week FROM availability WHERE provider_id = ?",
                    String.class, id);

            List<String> times = jdbcTemplate.queryForList(
                    """
                    SELECT start_time::text || ' - ' || end_time::text
                    FROM availability WHERE provider_id = ?
                    """, String.class, id);

            Integer price = jdbcTemplate.queryForObject(
                    """
                    SELECT COALESCE(MIN(price), 0)::integer
                    FROM services WHERE provider_id = ?
                    """, Integer.class, id);

            int experience = rs.getInt("experience_years");

            return new Provider(
                    id,
                    name,
                    name,
                    categories.isEmpty() ? "" : categories.get(0),
                    serviceNames,
                    areas.isEmpty() ? "" : areas.get(0),
                    areas,
                    experience,
                    experience + (experience == 1 ? " Year" : " Years"),
                    price == null ? 0 : price,
                    rs.getString("description"),
                    rs.getString("verification_status"),
                    true,
                    rs.getDouble("rating"),
                    rs.getInt("total_reviews"),
                    dates,
                    times
            );
        });
    }

    public List<Provider> findVerifiedActive() {
        return findAll().stream()
                .filter(p -> "verified".equals(p.verificationStatus())
                        && Boolean.TRUE.equals(p.isActive()))
                .toList();
    }

    public Optional<Provider> findById(Long id) {
        return findAll().stream()
                .filter(p -> p.id().equals(id))
                .findFirst();
    }

    public void replace(Provider updated) {
        jdbcTemplate.update(
                """
                UPDATE provider_profiles
                SET verification_status = ?, experience_years = ?, description = ?
                WHERE provider_id = ?
                """,
                updated.verificationStatus(),
                updated.experience(),
                updated.description(),
                updated.id()
        );
    }

    // Creates a provider profile for an already-saved user.
    public Provider create(Long userId, String name, String category) {
        String sql = """
                INSERT INTO provider_profiles
                    (user_id, experience_years, verification_status, description)
                VALUES (?, 0, 'pending', ?)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            var ps = connection.prepareStatement(
                    sql, new String[]{"provider_id"});
            ps.setLong(1, userId);
            ps.setString(2, "");
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();

        if (generatedId == null) {
            throw new IllegalStateException("Could not create provider profile");
        }

        return findById(generatedId.longValue())
                .orElseThrow(() ->
                        new IllegalStateException("Provider profile was not found"));
    }
}
