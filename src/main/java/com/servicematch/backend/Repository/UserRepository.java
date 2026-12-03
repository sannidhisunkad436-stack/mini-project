package com.servicematch.backend.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.User;

@Repository
public class UserRepository {

    private final List<User> users = new ArrayList<>();
    private long nextId = 202;

    public UserRepository(PasswordEncoder encoder) {
        users.add(new User(101L, "Priya Sharma", "priya@example.com", encoder.encode("password123"), "customer", "9876543210", null));
        users.add(new User(201L, "Ramesh Kumar", "ramesh@example.com", encoder.encode("password123"), "provider", "9988776655", 1L));
        users.add(new User(1L, "Admin User", "admin@servicematch.com", encoder.encode("admin123"), "admin", "0000000000", null));
    }

    public Optional<User> findByEmail(String email) {
        return users.stream()
                .filter(u -> u.email().equalsIgnoreCase(email.trim()))
                .findFirst();
    }

    public Optional<User> findById(Long id) {
        return users.stream().filter(u -> u.id().equals(id)).findFirst();
    }

    public User save(User user) {
        User saved = new User(nextId++, user.name(), user.email().trim().toLowerCase(),
                user.password(), user.role(), user.phone(), user.providerId());
        users.add(saved);
        return saved;
    }
}