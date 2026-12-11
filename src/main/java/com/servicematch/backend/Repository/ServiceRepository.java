package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.ServiceItem;

@Repository
public class ServiceRepository {

    private final JdbcTemplate jdbcTemplate;

    public ServiceRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ServiceItem> findByProviderId(Long providerId) {
        String sql = """
                SELECT s.service_id, s.provider_id, s.category_id, c.category_name,
                       s.service_name, s.price::integer AS price, COALESCE(s.description, '') AS description
                FROM services s
                JOIN categories c ON c.category_id = s.category_id
                WHERE s.provider_id = ?
                ORDER BY s.service_id
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapService(rs), providerId);
    }

    public Optional<ServiceItem> findById(Long serviceId) {
        String sql = """
                SELECT s.service_id, s.provider_id, s.category_id, c.category_name,
                       s.service_name, s.price::integer AS price, COALESCE(s.description, '') AS description
                FROM services s
                JOIN categories c ON c.category_id = s.category_id
                WHERE s.service_id = ?
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapService(rs), serviceId).stream().findFirst();
    }

    public Optional<ServiceItem> findByProviderAndNameIgnoreCase(Long providerId, String serviceName) {
        if (serviceName == null || serviceName.isBlank()) {
            return Optional.empty();
        }
        String sql = """
                SELECT s.service_id, s.provider_id, s.category_id, c.category_name,
                       s.service_name, s.price::integer AS price, COALESCE(s.description, '') AS description
                FROM services s
                JOIN categories c ON c.category_id = s.category_id
                WHERE s.provider_id = ? AND LOWER(s.service_name) = LOWER(?)
                ORDER BY s.service_id
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapService(rs), providerId, serviceName.trim())
                .stream().findFirst();
    }

    public ServiceItem create(Long providerId, Long categoryId, String serviceName, int price, String description) {
        String sql = """
                INSERT INTO services (provider_id, category_id, service_name, price, description)
                VALUES (?, ?, ?, ?, ?)
                """;
        String cleanDesc = description == null ? "" : description.trim();
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"service_id"});
            ps.setLong(1, providerId);
            ps.setLong(2, categoryId);
            ps.setString(3, serviceName.trim());
            ps.setInt(4, Math.max(0, price));
            ps.setString(5, cleanDesc);
            return ps;
        }, keyHolder);

        Number id = keyHolder.getKey();
        if (id == null) {
            throw new IllegalStateException("Failed to generate service ID");
        }
        return findById(id.longValue()).orElseThrow();
    }

    public ServiceItem update(Long serviceId, Long categoryId, String serviceName, int price, String description) {
        String cleanDesc = description == null ? "" : description.trim();
        jdbcTemplate.update(
                "UPDATE services SET category_id = ?, service_name = ?, price = ?, description = ? WHERE service_id = ?",
                categoryId, serviceName.trim(), Math.max(0, price), cleanDesc, serviceId
        );
        return findById(serviceId).orElseThrow();
    }

    public void delete(Long serviceId) {
        jdbcTemplate.update("DELETE FROM services WHERE service_id = ?", serviceId);
    }

    public int countRequestsReferencingService(Long serviceId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM service_requests WHERE service_id = ?",
                Integer.class,
                serviceId
        );
        return count == null ? 0 : count;
    }

    public void syncBaseStartingPrice(Long providerId, int startingPrice) {
        List<ServiceItem> existing = findByProviderId(providerId);
        if (existing.isEmpty()) {
            Long fallbackCatId = jdbcTemplate.query(
                    "SELECT category_id FROM categories WHERE is_active = TRUE ORDER BY category_id LIMIT 1",
                    (rs, rowNum) -> rs.getLong("category_id")
            ).stream().findFirst().orElse(null);

            if (fallbackCatId != null) {
                create(providerId, fallbackCatId, "General Service", startingPrice, "");
            }
            return;
        }

        if (existing.size() == 1) {
            jdbcTemplate.update("UPDATE services SET price = ? WHERE service_id = ?", startingPrice, existing.get(0).id());
        } else {
            // Update the lowest-priced service so MIN(price) matches the provider's startingPrice
            ServiceItem lowest = existing.stream()
                    .min((a, b) -> Integer.compare(a.price(), b.price()))
                    .orElse(existing.get(0));
            jdbcTemplate.update("UPDATE services SET price = ? WHERE service_id = ?", startingPrice, lowest.id());
        }
    }

    private ServiceItem mapService(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new ServiceItem(
                rs.getLong("service_id"),
                rs.getLong("provider_id"),
                rs.getLong("category_id"),
                rs.getString("category_name"),
                rs.getString("service_name"),
                rs.getInt("price"),
                rs.getString("description")
        );
    }
}
