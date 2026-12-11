package com.servicematch.backend.config;

import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.model.User;

/**
 * Bootstraps an administrator account on startup when credentials are supplied via
 * environment variables / properties (servicematch.admin.email and servicematch.admin.password).
 * Never hardcodes passwords or secrets.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminName;
    private final String adminPhone;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${servicematch.admin.email:}") String adminEmail,
            @Value("${servicematch.admin.password:}") String adminPassword,
            @Value("${servicematch.admin.name:System Admin}") String adminName,
            @Value("${servicematch.admin.phone:}") String adminPhone) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
        this.adminPhone = adminPhone;
    }

    @Override
    public void run(ApplicationArguments args) {
        bootstrapIfConfigured();
    }

    public boolean bootstrapIfConfigured() {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            log.info("Admin bootstrap skipped: SERVICEMATCH_ADMIN_EMAIL / SERVICEMATCH_ADMIN_PASSWORD not configured.");
            return false;
        }

        if (adminPassword.length() < 6) {
            log.warn("Admin bootstrap skipped: configured admin password must be at least 6 characters.");
            return false;
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();
        Optional<User> existing = userRepository.findByEmail(normalizedEmail);
        if (existing.isPresent()) {
            log.info("Admin account already exists for {}; skipping bootstrap.", normalizedEmail);
            return false;
        }

        String safeName = (adminName == null || adminName.isBlank()) ? "System Admin" : adminName.trim();
        userRepository.save(new User(
                null,
                safeName,
                normalizedEmail,
                passwordEncoder.encode(adminPassword),
                "admin",
                UserRepository.normalizePhone(adminPhone),
                null
        ));
        log.info("Bootstrapped admin account for {}.", normalizedEmail);
        return true;
    }
}
