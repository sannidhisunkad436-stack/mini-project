package com.servicematch.backend.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.servicematch.backend.Repository.CategoryRepository;
import com.servicematch.backend.model.Category;

@RestController
@RequestMapping("/api")
public class CategoryController {

    private final CategoryRepository categories;

    public CategoryController(CategoryRepository categories) {
        this.categories = categories;
    }

    @GetMapping("/categories")
    public List<Category> activeCategories() {
        return categories.findActive();
    }
}
