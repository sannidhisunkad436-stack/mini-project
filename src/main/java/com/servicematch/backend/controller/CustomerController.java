package com.servicematch.backend.controller;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.dto.Dtos.CustomerUpdateInput;
import com.servicematch.backend.model.User;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^\\d{10}$");

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public CustomerController(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateAccount(@PathVariable Long id,
                                           @RequestBody CustomerUpdateInput in,
                                           HttpServletRequest http) {
        if (!Auth.isAdmin(http) && !id.equals(Auth.userId(http))) {
            return Auth.error(403, "You can only update your own account");
        }

        Optional<User> found = users.findById(id);
        if (found.isEmpty()) {
            return Auth.error(404, "Account not found");
        }
        User current = found.get();

        String name = (in.name() == null || in.name().isBlank()) ? current.name() : in.name().trim();
        if (name.length() < 2) {
            return Auth.error(400, "Full name must be at least 2 characters");
        }

        String email = (in.email() == null || in.email().isBlank())
                ? current.email()
                : in.email().trim().toLowerCase();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return Auth.error(400, "Invalid email address");
        }
        if (users.existsByEmailExcludingId(email, id)) {
            return Auth.error(409, "Email is already in use by another account");
        }

        String phone = UserRepository.normalizePhone(in.phone());
        if (phone != null && !PHONE_PATTERN.matcher(phone).matches()) {
            return Auth.error(400, "Phone must be 10 digits");
        }
        if (phone != null && users.existsByPhoneExcludingId(phone, id)) {
            return Auth.error(409, "Phone number is already in use by another account");
        }

        String encodedNewPass = null;
        if (in.newPassword() != null && !in.newPassword().isBlank()) {
            if (in.oldPassword() == null || !passwordEncoder.matches(in.oldPassword(), current.password())) {
                return Auth.error(400, "Current password is incorrect");
            }
            if (in.newPassword().length() < 6) {
                return Auth.error(400, "New password must be at least 6 characters");
            }
            encodedNewPass = passwordEncoder.encode(in.newPassword());
        }

        User updated = users.updateAccount(id, name, email, phone, encodedNewPass);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", updated.id());
        body.put("name", updated.name());
        body.put("email", updated.email());
        body.put("phone", updated.phone() == null ? "" : updated.phone());
        body.put("role", updated.role());
        body.put("providerId", updated.providerId());
        return ResponseEntity.ok(body);
    }
}
