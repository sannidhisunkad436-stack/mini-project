package com.servicematch.backend.controller;

import java.util.Map;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.CategoryRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.dto.Dtos.CategoryInput;
import com.servicematch.backend.model.Category;
import com.servicematch.backend.security.Auth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProviderRepository providers;
    private final RequestRepository requests;
    private final ActivityLogRepository logs;
    private final CategoryRepository categories;

    public AdminController(ProviderRepository providers, RequestRepository requests,
                           ActivityLogRepository logs, CategoryRepository categories) {
        this.providers = providers;
        this.requests = requests;
        this.logs = logs;
        this.categories = categories;
    }

    @GetMapping("/providers")
    public ResponseEntity<?> providers(HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        return ResponseEntity.ok(providers.findAll());
    }

    @GetMapping("/requests")
    public ResponseEntity<?> requests(HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        return ResponseEntity.ok(requests.findAll());
    }

    @GetMapping("/activity-logs")
    public ResponseEntity<?> activityLogs(HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        return ResponseEntity.ok(logs.findAll());
    }

    @GetMapping("/categories")
    public ResponseEntity<?> allCategories(HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        return ResponseEntity.ok(categories.findAll());
    }

    @PostMapping("/categories")
    @Transactional
    public ResponseEntity<?> addCategory(@RequestBody CategoryInput in, HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        if (in == null || in.name() == null || in.name().isBlank()) {
            return Auth.error(400, "Category name is required");
        }
        String name = in.name().trim();
        if (categories.findByNameIgnoreCase(name).isPresent()) {
            return Auth.error(409, "Category already exists");
        }
        Category saved = categories.save(name, in.description());
        logs.add(Auth.userId(http), "Category Added", saved.name() + " (ID: " + saved.id() + ")");
        return ResponseEntity.ok(saved);
    }

    @PatchMapping("/categories/{id}")
    @Transactional
    public ResponseEntity<?> updateCategory(@PathVariable Long id,
                                            @RequestBody CategoryInput in,
                                            HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        Optional<Category> existing = categories.findById(id);
        if (existing.isEmpty()) {
            return Auth.error(404, "Category not found");
        }
        if (in == null || in.name() == null || in.name().isBlank()) {
            return Auth.error(400, "Category name is required");
        }
        String name = in.name().trim();
        if (categories.existsByNameIgnoreCaseExcludingId(name, id)) {
            return Auth.error(409, "Another category with this name already exists");
        }
        Category updated = categories.update(id, name, in.description());
        logs.add(Auth.userId(http), "Category Updated", updated.name() + " (ID: " + updated.id() + ")");
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/categories/{id}/status")
    @Transactional
    public ResponseEntity<?> updateCategoryStatus(@PathVariable Long id,
                                                  @RequestBody Map<String, Object> body,
                                                  HttpServletRequest http) {
        if (!Auth.isAdmin(http)) {
            return Auth.error(403, "Admins only");
        }
        Optional<Category> existing = categories.findById(id);
        if (existing.isEmpty()) {
            return Auth.error(404, "Category not found");
        }
        if (body == null || !body.containsKey("isActive")) {
            return Auth.error(400, "isActive is required");
        }
        boolean active = Boolean.TRUE.equals(body.get("isActive"));
        Category updated = categories.updateStatus(id, active);
        logs.add(Auth.userId(http),
                active ? "Category Activated" : "Category Deactivated",
                updated.name() + " (ID: " + updated.id() + ")");
        return ResponseEntity.ok(updated);
    }
}
