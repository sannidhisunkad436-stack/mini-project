package com.servicematch.backend.Repository;

import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Time;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.AvailabilitySlot;
import com.servicematch.backend.model.Provider;

@Repository
public class ProviderRepository {

    private final JdbcTemplate jdbcTemplate;

    public ProviderRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Provider> findAll() {
        return findWhere("");
    }

    public List<Provider> findVerifiedActive() {
        return findWhere("WHERE p.verification_status = 'verified' AND p.is_active = TRUE");
    }

    public Optional<Provider> findById(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        return findWhere("WHERE p.provider_id = ?", id).stream().findFirst();
    }

    public Optional<Provider> findByExactNameOrBusiness(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        String trimmed = name.trim();
        return findWhere(
                "WHERE LOWER(u.full_name) = LOWER(?) OR LOWER(COALESCE(p.business_name, '')) = LOWER(?)",
                trimmed, trimmed
        ).stream().findFirst();
    }

    private List<Provider> findWhere(String whereClause, Object... params) {
        String sql = """
                SELECT p.provider_id,
                       u.full_name,
                       COALESCE(NULLIF(BTRIM(p.business_name), ''), u.full_name) AS business_name,
                       p.experience_years,
                       p.verification_status,
                       p.is_active,
                       COALESCE(p.description, '') AS description,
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
                """ + whereClause + """
                
                ORDER BY p.provider_id
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Long id = rs.getLong("provider_id");
            String name = rs.getString("full_name");
            String businessName = rs.getString("business_name");

            List<String> serviceNames = jdbcTemplate.queryForList(
                    "SELECT service_name FROM services WHERE provider_id = ? ORDER BY service_id",
                    String.class, id);

            List<String> categories = jdbcTemplate.queryForList(
                    """
                    SELECT DISTINCT c.category_name
                    FROM services s
                    JOIN categories c ON c.category_id = s.category_id
                    WHERE s.provider_id = ? AND c.is_active = TRUE
                    ORDER BY c.category_name
                    """, String.class, id);

            List<String> rawAreas = jdbcTemplate.query(
                    "SELECT city, area_name FROM service_areas WHERE provider_id = ? ORDER BY area_id",
                    (ars, i) -> {
                        String city = ars.getString("city");
                        String area = ars.getString("area_name");
                        if (area != null && !area.isBlank() && !area.equalsIgnoreCase(city)) {
                            return area + ", " + city;
                        }
                        return city;
                    }, id);

            Set<String> uniqueAreas = new LinkedHashSet<>();
            for (String a : rawAreas) {
                if (a != null && !a.isBlank()) {
                    uniqueAreas.add(a);
                }
            }
            List<String> areas = new ArrayList<>(uniqueAreas);

            String primaryCity = jdbcTemplate.query(
                    "SELECT city FROM service_areas WHERE provider_id = ? ORDER BY area_id LIMIT 1",
                    (crs, i) -> crs.getString("city"), id).stream().findFirst().orElse("");

            List<AvailabilitySlot> slots = jdbcTemplate.query(
                    """
                    SELECT available_date, time_slot, day_of_week,
                           start_time::text || ' - ' || end_time::text AS time_range
                    FROM availability
                    WHERE provider_id = ?
                    ORDER BY available_date NULLS LAST, availability_id
                    """,
                    (avRs, i) -> {
                        Date avDate = avRs.getDate("available_date");
                        String slot = avRs.getString("time_slot");
                        if (avDate != null && slot != null && !slot.isBlank()) {
                            return new AvailabilitySlot(avDate.toLocalDate().toString(), slot);
                        }
                        return new AvailabilitySlot(
                                avRs.getString("day_of_week"),
                                avRs.getString("time_range")
                        );
                    }, id);

            Set<String> dateSet = new LinkedHashSet<>();
            Set<String> timeSet = new LinkedHashSet<>();
            for (AvailabilitySlot s : slots) {
                if (s.date() != null && !s.date().isBlank()) {
                    dateSet.add(s.date());
                }
                if (s.time() != null && !s.time().isBlank()) {
                    timeSet.add(s.time());
                }
            }

            Integer price = jdbcTemplate.queryForObject(
                    "SELECT COALESCE(MIN(price), 0)::integer FROM services WHERE provider_id = ?",
                    Integer.class, id);

            int experience = rs.getInt("experience_years");
            double avgRating = Math.round(rs.getDouble("rating") * 100.0) / 100.0;

            return new Provider(
                    id,
                    name,
                    businessName,
                    categories.isEmpty() ? "" : categories.get(0),
                    serviceNames,
                    primaryCity,
                    areas,
                    experience,
                    experience + (experience == 1 ? " Year" : " Years"),
                    price == null ? 0 : price,
                    rs.getString("description"),
                    rs.getString("verification_status"),
                    rs.getBoolean("is_active"),
                    avgRating,
                    rs.getInt("total_reviews"),
                    new ArrayList<>(dateSet),
                    new ArrayList<>(timeSet),
                    categories,
                    slots
            );
        }, params);
    }

    public void replace(Provider updated) {
        jdbcTemplate.update(
                """
                UPDATE provider_profiles
                SET verification_status = ?, experience_years = ?, description = ?,
                    business_name = ?, is_active = ?
                WHERE provider_id = ?
                """,
                updated.verificationStatus(),
                updated.experience(),
                updated.description() == null ? "" : updated.description(),
                updated.businessName() == null ? updated.name() : updated.businessName(),
                updated.isActive() != null ? updated.isActive() : Boolean.TRUE,
                updated.id()
        );
    }

    public void updateProfile(Long providerId, String businessName, int experienceYears,
                              String description, String location) {
        jdbcTemplate.update(
                """
                UPDATE provider_profiles
                SET business_name = ?, experience_years = ?, description = ?
                WHERE provider_id = ?
                """,
                businessName.trim(),
                Math.max(0, experienceYears),
                description == null ? "" : description.trim(),
                providerId
        );

        if (location != null && !location.isBlank()) {
            upsertPrimaryLocation(providerId, location.trim());
        }
    }

    public void upsertPrimaryLocation(Long providerId, String location) {
        List<Long> existingIds = jdbcTemplate.queryForList(
                "SELECT area_id FROM service_areas WHERE provider_id = ? ORDER BY area_id LIMIT 1",
                Long.class, providerId
        );
        if (existingIds.isEmpty()) {
            addServiceArea(providerId, location, location, null);
        } else {
            // Avoid violating unique_provider_area if another row already has that combination
            Integer dupCount = jdbcTemplate.queryForObject(
                    """
                    SELECT COUNT(*) FROM service_areas
                    WHERE provider_id = ? AND LOWER(city) = LOWER(?) AND LOWER(area_name) = LOWER(?) AND area_id <> ?
                    """,
                    Integer.class, providerId, location, location, existingIds.get(0)
            );
            if (dupCount == null || dupCount == 0) {
                jdbcTemplate.update(
                        "UPDATE service_areas SET city = ?, area_name = ? WHERE area_id = ?",
                        location, location, existingIds.get(0)
                );
            }
        }
    }

    public void addServiceArea(Long providerId, String city, String areaName, String pincode) {
        String cleanCity = city.trim();
        String cleanArea = (areaName == null || areaName.isBlank()) ? cleanCity : areaName.trim();
        String cleanPin = (pincode == null || pincode.isBlank()) ? null : pincode.trim();

        Integer count = jdbcTemplate.queryForObject(
                """
                SELECT COUNT(*) FROM service_areas
                WHERE provider_id = ? AND LOWER(city) = LOWER(?) AND LOWER(area_name) = LOWER(?)
                  AND COALESCE(pincode, '') = COALESCE(?, '')
                """,
                Integer.class, providerId, cleanCity, cleanArea, cleanPin
        );
        if (count == null || count == 0) {
            jdbcTemplate.update(
                    "INSERT INTO service_areas (provider_id, city, area_name, pincode) VALUES (?, ?, ?, ?)",
                    providerId, cleanCity, cleanArea, cleanPin
            );
        }
    }

    public void replaceAvailability(Long providerId, List<AvailabilitySlot> slots) {
        jdbcTemplate.update("DELETE FROM availability WHERE provider_id = ?", providerId);

        if (slots == null || slots.isEmpty()) {
            return;
        }

        String insertSql = """
                INSERT INTO availability (provider_id, day_of_week, start_time, end_time, available_date, time_slot)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT DO NOTHING
                """;

        for (AvailabilitySlot slot : slots) {
            if (slot == null || slot.date() == null || slot.date().isBlank()
                    || slot.time() == null || slot.time().isBlank()) {
                continue;
            }
            LocalDate localDate = LocalDate.parse(slot.date().trim());
            String timeSlot = normalizeTimeSlot(slot.time());
            String dayOfWeek = localDate.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
            Time[] range = timeRangeForSlot(timeSlot);

            jdbcTemplate.update(
                    insertSql,
                    providerId,
                    dayOfWeek,
                    range[0],
                    range[1],
                    Date.valueOf(localDate),
                    timeSlot
            );
        }
    }

    public static String normalizeTimeSlot(String timeSlot) {
        if (timeSlot == null) {
            throw new IllegalArgumentException("Time slot is required");
        }
        String trimmed = timeSlot.trim();
        return switch (trimmed.toLowerCase(Locale.ENGLISH)) {
            case "morning" -> "Morning";
            case "afternoon" -> "Afternoon";
            case "evening" -> "Evening";
            default -> throw new IllegalArgumentException("Time slot must be Morning, Afternoon, or Evening");
        };
    }

    private static Time[] timeRangeForSlot(String slot) {
        return switch (slot) {
            case "Morning" -> new Time[]{Time.valueOf("09:00:00"), Time.valueOf("12:00:00")};
            case "Afternoon" -> new Time[]{Time.valueOf("12:00:00"), Time.valueOf("17:00:00")};
            case "Evening" -> new Time[]{Time.valueOf("17:00:00"), Time.valueOf("21:00:00")};
            default -> throw new IllegalArgumentException("Unsupported time slot: " + slot);
        };
    }

    public Provider create(Long userId, String businessName, int experienceYears, String description) {
        String sql = """
                INSERT INTO provider_profiles
                    (user_id, business_name, experience_years, verification_status, is_active, description)
                VALUES (?, ?, ?, 'pending', TRUE, ?)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"provider_id"});
            ps.setLong(1, userId);
            ps.setString(2, businessName == null ? "" : businessName.trim());
            ps.setInt(3, Math.max(0, experienceYears));
            ps.setString(4, description == null ? "" : description.trim());
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("Could not create provider profile");
        }

        return findById(generatedId.longValue())
                .orElseThrow(() -> new IllegalStateException("Provider profile was not found"));
    }

    // Backward-compatible signature
    public Provider create(Long userId, String name, String category) {
        return create(userId, name, 0, "");
    }
}
