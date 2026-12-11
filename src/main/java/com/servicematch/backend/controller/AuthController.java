package com.servicematch.backend.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.CategoryRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.ServiceRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.dto.LoginRequest;
import com.servicematch.backend.dto.LoginResponse;
import com.servicematch.backend.dto.RegisterRequest;
import com.servicematch.backend.model.Category;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.User;
import com.servicematch.backend.security.JwtUtil;

@RestController
@RequestMapping("/api")
public class AuthController {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^\\d{10}$");

    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final CategoryRepository categoryRepository;
    private final ServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(
            UserRepository userRepository,
            ProviderRepository providerRepository,
            CategoryRepository categoryRepository,
            ServiceRepository serviceRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.providerRepository = providerRepository;
        this.categoryRepository = categoryRepository;
        this.serviceRepository = serviceRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        if (request == null || request.email() == null || request.password() == null || request.role() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email, password and role are required"));
        }

        Optional<User> found = userRepository.findByEmail(request.email());

        if (found.isEmpty()
                || !passwordEncoder.matches(request.password(), found.get().password())
                || !found.get().role().equals(request.role())) {
            return ResponseEntity.status(401).body(
                    Map.of("message", "Invalid email, password, or role"));
        }

        User user = found.get();
        return ResponseEntity.ok(new LoginResponse(
                user.id(),
                user.name(),
                user.email(),
                user.phone() == null ? "" : user.phone(),
                user.role(),
                user.providerId(),
                jwtUtil.generateToken(user)
        ));
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (request == null || request.email() == null || request.email().isBlank()
                || request.password() == null || request.password().isBlank()
                || request.role() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Missing required fields: email, password, and role"));
        }

        if (request.name() == null || request.name().trim().length() < 2) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Full name must be at least 2 characters"));
        }

        String email = request.email().trim().toLowerCase();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid email address"));
        }

        if (request.password().length() < 6) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Password must be at least 6 characters"));
        }

        if (!"customer".equals(request.role()) && !"provider".equals(request.role())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Role must be customer or provider"));
        }

        String normalizedPhone = UserRepository.normalizePhone(request.phone());
        if ("provider".equals(request.role()) && (normalizedPhone == null || !PHONE_PATTERN.matcher(normalizedPhone).matches())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Providers must enter a valid 10-digit phone number"));
        }
        if (normalizedPhone != null && !PHONE_PATTERN.matcher(normalizedPhone).matches()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Phone number must be 10 digits"));
        }

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email already registered"));
        }
        if (normalizedPhone != null && userRepository.existsByPhone(normalizedPhone)) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Phone number already registered"));
        }

        List<Category> selectedCategories = new ArrayList<>();
        if ("provider".equals(request.role())) {
            if (request.categories() == null || request.categories().isEmpty()) {
                return ResponseEntity.badRequest().body(
                        Map.of("message", "Providers must select at least one service category"));
            }
            for (String catName : request.categories()) {
                if (catName == null || catName.isBlank()) {
                    continue;
                }
                Optional<Category> cat = categoryRepository.findByNameIgnoreCase(catName);
                if (cat.isEmpty() || !cat.get().isActive()) {
                    return ResponseEntity.badRequest().body(
                            Map.of("message", "Invalid or inactive category: " + catName));
                }
                if (selectedCategories.stream().noneMatch(c -> c.id().equals(cat.get().id()))) {
                    selectedCategories.add(cat.get());
                }
            }
            if (selectedCategories.isEmpty()) {
                return ResponseEntity.badRequest().body(
                        Map.of("message", "Providers must select at least one valid service category"));
            }
        }

        // 1. Save user in PostgreSQL
        User saved = userRepository.save(new User(
                null,
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                request.role(),
                normalizedPhone,
                null
        ));

        Long providerId = null;

        // 2. If provider, create provider profile, default services per category, and optional service area
        if ("provider".equals(request.role())) {
            String businessName = (request.businessName() != null && !request.businessName().isBlank())
                    ? request.businessName().trim()
                    : saved.name();
            int experience = (request.experience() != null && request.experience() >= 0) ? request.experience() : 0;
            int startingPrice = (request.startingPrice() != null && request.startingPrice() >= 0) ? request.startingPrice() : 0;
            String description = request.description() == null ? "" : request.description().trim();

            Provider profile = providerRepository.create(saved.id(), businessName, experience, description);
            providerId = profile.id();

            for (Category cat : selectedCategories) {
                serviceRepository.create(
                        providerId,
                        cat.id(),
                        cat.name() + " Service",
                        startingPrice,
                        description
                );
            }

            if (request.location() != null && !request.location().isBlank()) {
                providerRepository.upsertPrimaryLocation(providerId, request.location().trim());
            }
        }

        User responseUser = new User(
                saved.id(),
                saved.name(),
                saved.email(),
                saved.password(),
                saved.role(),
                saved.phone(),
                providerId
        );

        return ResponseEntity.ok(new LoginResponse(
                responseUser.id(),
                responseUser.name(),
                responseUser.email(),
                responseUser.phone() == null ? "" : responseUser.phone(),
                responseUser.role(),
                responseUser.providerId(),
                jwtUtil.generateToken(responseUser)
        ));
    }
}
