package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.sql.Types;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.User;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public static String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }

    public Optional<User> findByEmail(String email) {
        if (email == null || email.isBlank()) {
            return Optional.empty();
        }
        String sql = """
                SELECT u.user_id, u.full_name, u.email,
                       u.password_hash, u.role, u.phone,
                       p.provider_id
                FROM users u
                LEFT JOIN provider_profiles p ON u.user_id = p.user_id
                WHERE LOWER(u.email) = LOWER(?)
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> mapUser(rs), email.trim()).stream().findFirst();
    }

    public Optional<User> findById(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        String sql = """
                SELECT u.user_id, u.full_name, u.email,
                       u.password_hash, u.role, u.phone,
                       p.provider_id
                FROM users u
                LEFT JOIN provider_profiles p ON u.user_id = p.user_id
                WHERE u.user_id = ?
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> mapUser(rs), id).stream().findFirst();
    }

    public boolean existsByEmailExcludingId(String email, Long excludeUserId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE LOWER(email) = LOWER(?) AND user_id <> ?",
                Integer.class,
                email.trim(),
                excludeUserId
        );
        return count != null && count > 0;
    }

    public boolean existsByPhoneExcludingId(String phone, Long excludeUserId) {
        String normalized = normalizePhone(phone);
        if (normalized == null) {
            return false;
        }
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE phone = ? AND user_id <> ?",
                Integer.class,
                normalized,
                excludeUserId
        );
        return count != null && count > 0;
    }

    public boolean existsByPhone(String phone) {
        String normalized = normalizePhone(phone);
        if (normalized == null) {
            return false;
        }
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE phone = ?",
                Integer.class,
                normalized
        );
        return count != null && count > 0;
    }

    public User save(User user) {
        String sql = """
                INSERT INTO users (full_name, email, password_hash, role, phone)
                VALUES (?, ?, ?, ?, ?)
                """;

        String normalizedEmail = user.email().trim().toLowerCase();
        String normalizedPhone = normalizePhone(user.phone());
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"user_id"});
            ps.setString(1, user.name().trim());
            ps.setString(2, normalizedEmail);
            ps.setString(3, user.password());
            ps.setString(4, user.role());
            if (normalizedPhone == null) {
                ps.setNull(5, Types.VARCHAR);
            } else {
                ps.setString(5, normalizedPhone);
            }
            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();
        if (generatedId == null) {
            throw new IllegalStateException("Failed to generate user ID");
        }

        return new User(
                generatedId.longValue(),
                user.name().trim(),
                normalizedEmail,
                user.password(),
                user.role(),
                normalizedPhone,
                user.providerId()
        );
    }

    public User updateAccount(Long userId, String name, String email, String phone, String encodedPasswordOrNull) {
        String normalizedEmail = email.trim().toLowerCase();
        String normalizedPhone = normalizePhone(phone);

        if (encodedPasswordOrNull != null) {
            jdbcTemplate.update(
                    "UPDATE users SET full_name = ?, email = ?, phone = ?, password_hash = ? WHERE user_id = ?",
                    name.trim(), normalizedEmail, normalizedPhone, encodedPasswordOrNull, userId
            );
        } else {
            jdbcTemplate.update(
                    "UPDATE users SET full_name = ?, email = ?, phone = ? WHERE user_id = ?",
                    name.trim(), normalizedEmail, normalizedPhone, userId
            );
        }

        return findById(userId).orElseThrow(() -> new IllegalStateException("Updated user not found"));
    }

    private User mapUser(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new User(
                rs.getLong("user_id"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("password_hash"),
                rs.getString("role"),
                rs.getString("phone"),
                rs.getObject("provider_id") == null ? null : rs.getLong("provider_id")
        );
    }
}
