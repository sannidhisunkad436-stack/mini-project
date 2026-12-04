package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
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

    public Optional<User> findByEmail(String email) {

        String sql = """
                SELECT u.user_id, u.full_name, u.email,
                       u.password_hash, u.role, u.phone,
                       p.provider_id
                FROM users u
                LEFT JOIN provider_profiles p
                    ON u.user_id = p.user_id
                WHERE LOWER(u.email) = LOWER(?)
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) ->
                new User(
                        rs.getLong("user_id"),
                        rs.getString("full_name"),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getString("role"),
                        rs.getString("phone"),
                        rs.getObject("provider_id") == null
                                ? null : rs.getLong("provider_id")
                ), email.trim()).stream().findFirst();
    }

    public Optional<User> findById(Long id) {

        String sql = """
                SELECT u.user_id, u.full_name, u.email,
                       u.password_hash, u.role, u.phone,
                       p.provider_id
                FROM users u
                LEFT JOIN provider_profiles p
                    ON u.user_id = p.user_id
                WHERE u.user_id = ?
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) ->
                new User(
                        rs.getLong("user_id"),
                        rs.getString("full_name"),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getString("role"),
                        rs.getString("phone"),
                        rs.getObject("provider_id") == null
                                ? null : rs.getLong("provider_id")
                ), id).stream().findFirst();
    }

    public User save(User user) {

        String sql = """
                INSERT INTO users
                    (full_name, email, password_hash, role, phone)
                VALUES (?, ?, ?, ?, ?)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    sql, Statement.RETURN_GENERATED_KEYS);

            ps.setString(1, user.name());
            ps.setString(2, user.email().trim().toLowerCase());
            ps.setString(3, user.password());
            ps.setString(4, user.role());
            ps.setString(5, user.phone());

            return ps;
        }, keyHolder);

        Number generatedId = keyHolder.getKey();

        if (generatedId == null) {
            throw new IllegalStateException("Failed to generate user ID");
        }

        return new User(
                generatedId.longValue(),
                user.name(),
                user.email().trim().toLowerCase(),
                user.password(),
                user.role(),
                user.phone(),
                user.providerId()
        );
    }
}
