package com.servicematch.backend.Repository;

import java.sql.PreparedStatement;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.Category;

@Repository
public class CategoryRepository {

    private final JdbcTemplate jdbcTemplate;

    public CategoryRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Category> findAll() {
        String sql = """
                SELECT category_id, category_name, COALESCE(description, '') AS description, is_active
                FROM categories
                ORDER BY category_id
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Category(
                rs.getLong("category_id"),
                rs.getString("category_name"),
                rs.getString("description"),
                rs.getBoolean("is_active")
        ));
    }

    public List<Category> findActive() {
        String sql = """
                SELECT category_id, category_name, COALESCE(description, '') AS description, is_active
                FROM categories
                WHERE is_active = TRUE
                ORDER BY category_id
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Category(
                rs.getLong("category_id"),
                rs.getString("category_name"),
                rs.getString("description"),
                rs.getBoolean("is_active")
        ));
    }

    public Optional<Category> findById(Long id) {
        String sql = """
                SELECT category_id, category_name, COALESCE(description, '') AS description, is_active
                FROM categories
                WHERE category_id = ?
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Category(
                rs.getLong("category_id"),
                rs.getString("category_name"),
                rs.getString("description"),
                rs.getBoolean("is_active")
        ), id).stream().findFirst();
    }

    public Optional<Category> findByNameIgnoreCase(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        String sql = """
                SELECT category_id, category_name, COALESCE(description, '') AS description, is_active
                FROM categories
                WHERE LOWER(category_name) = LOWER(?)
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new Category(
                rs.getLong("category_id"),
                rs.getString("category_name"),
                rs.getString("description"),
                rs.getBoolean("is_active")
        ), name.trim()).stream().findFirst();
    }

    public boolean existsByNameIgnoreCaseExcludingId(String name, Long excludeId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM categories WHERE LOWER(category_name) = LOWER(?) AND category_id <> ?",
                Integer.class,
                name.trim(),
                excludeId
        );
        return count != null && count > 0;
    }

    public Category save(String name, String description) {
        String sql = "INSERT INTO categories (category_name, description, is_active) VALUES (?, ?, TRUE)";
        String cleanDesc = description == null ? "" : description.trim();
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"category_id"});
            ps.setString(1, name.trim());
            ps.setString(2, cleanDesc);
            return ps;
        }, keyHolder);

        Number id = keyHolder.getKey();
        if (id == null) {
            throw new IllegalStateException("Failed to generate category ID");
        }
        return findById(id.longValue()).orElseThrow();
    }

    public Category update(Long id, String name, String description) {
        String cleanDesc = description == null ? "" : description.trim();
        jdbcTemplate.update(
                "UPDATE categories SET category_name = ?, description = ? WHERE category_id = ?",
                name.trim(), cleanDesc, id
        );
        return findById(id).orElseThrow();
    }

    public Category updateStatus(Long id, boolean isActive) {
        jdbcTemplate.update("UPDATE categories SET is_active = ? WHERE category_id = ?", isActive, id);
        return findById(id).orElseThrow();
    }
}
