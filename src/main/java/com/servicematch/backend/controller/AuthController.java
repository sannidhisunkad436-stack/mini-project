
package com.servicematch.backend.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.dto.LoginRequest;
import com.servicematch.backend.dto.LoginResponse;
import com.servicematch.backend.dto.RegisterRequest;
import com.servicematch.backend.model.User;
import com.servicematch.backend.security.JwtUtil;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(
            UserRepository userRepository,
            ProviderRepository providerRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.providerRepository = providerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        if (request.email() == null || request.password() == null
                || request.role() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email, password and role are required"));
        }

        Optional<User> found = userRepository.findByEmail(request.email());

        if (found.isEmpty()
                || !passwordEncoder.matches(
                        request.password(), found.get().password())
                || !found.get().role().equals(request.role())) {
            return ResponseEntity.status(401).body(
                    Map.of("message", "Invalid email, password, or role"));
        }

        User user = found.get();

        return ResponseEntity.ok(new LoginResponse(
                user.id(), user.name(), user.email(), user.role(),
                user.providerId(), jwtUtil.generateToken(user)));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        if (request.email() == null || request.email().isBlank()
                || request.password() == null || request.password().isBlank()
                || request.role() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Missing required fields: email, password, and role"));
        }

        if (!request.role().equals("customer")
                && !request.role().equals("provider")) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Role must be customer or provider"));
        }

        if (userRepository.findByEmail(request.email()).isPresent()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email already registered"));
        }

        // First save the user in PostgreSQL.
        User saved = userRepository.save(new User(
                null,
                request.name(),
                request.email(),
                passwordEncoder.encode(request.password()),
                request.role(),
                request.phone(),
                null
        ));

        Long providerId = null;

        // Then create the provider profile using the generated user ID.
        if (request.role().equals("provider")) {
            String category = (request.categories() == null
                    || request.categories().isEmpty())
                    ? "" : request.categories().get(0);

            ProviderRepository providerRepo = providerRepository;
            providerId = providerRepo.create(
                    saved.id(), request.name(), category).id();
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
                responseUser.role(),
                responseUser.providerId(),
                jwtUtil.generateToken(responseUser)
        ));
    }
}
