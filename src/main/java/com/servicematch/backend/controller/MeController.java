package com.servicematch.backend.controller;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.model.User;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api")
public class MeController {

    private final UserRepository users;

    public MeController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpServletRequest request) {
        Long userId = Auth.userId(request);
        Optional<User> found = users.findById(userId);
        if (found.isEmpty()) {
            return Auth.error(401, "User not found");
        }
        User u = found.get();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("id", u.id());
        body.put("userId", u.id());
        body.put("name", u.name());
        body.put("email", u.email());
        body.put("phone", u.phone() == null ? "" : u.phone());
        body.put("role", u.role());
        body.put("providerId", u.providerId());
        return ResponseEntity.ok(body);
    }
}
