package com.servicematch.backend.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import com.servicematch.backend.model.Provider;

@Repository
public class ProviderRepository {

    private final List<Provider> providers = new ArrayList<>();
    private long nextId = 9;

    public ProviderRepository() {
        providers.add(p(1, "Ramesh Kumar", "Ramesh Home Solutions", "Home Services",
                List.of("plumber", "plumbing", "pipe", "tap", "leak", "water", "repair"),
                "Hubballi", List.of("Hubballi", "Dharwad"), 5, 1500,
                "Expert plumber for residential and commercial plumbing repairs.", "verified", 4.5, 28,
                List.of("2026-12-01", "2026-12-02", "2026-12-05", "2026-12-06", "2026-12-10"),
                List.of("Morning", "Afternoon")));

        providers.add(p(2, "Suresh Patil", "Patil Tutorials", "Education",
                List.of("tutor", "tutoring", "maths", "math", "science", "coaching", "teaching"),
                "Dharwad", List.of("Dharwad", "Hubballi"), 3, 1000,
                "Mathematics and science tutor for school and college students.", "verified", 4.2, 15,
                List.of("2026-12-01", "2026-12-03", "2026-12-07", "2026-12-08"),
                List.of("Afternoon", "Evening")));

        providers.add(p(3, "Mahesh Sharma", "Sharma Tech Support", "Technical Services",
                List.of("laptop", "computer", "tech", "repair", "software", "hardware", "IT", "developer"),
                "Hubballi", List.of("Hubballi"), 7, 2000,
                "Laptop repair, software installation, networking and technical support.", "verified", 4.8, 42,
                List.of("2026-12-02", "2026-12-04", "2026-12-06", "2026-12-09", "2026-12-11"),
                List.of("Morning", "Evening")));

        providers.add(p(4, "Priya Nair", "Priya Creative Studio", "Creative Services",
                List.of("photographer", "photography", "photo", "design", "graphic", "creative", "portrait"),
                "Dharwad", List.of("Dharwad", "Hubballi"), 4, 1800,
                "Photographer and graphic designer for events, portraits and brand design.", "verified", 4.6, 20,
                List.of("2026-12-03", "2026-12-05", "2026-12-07", "2026-12-10"),
                List.of("Morning", "Afternoon")));

        providers.add(p(5, "Anjali Desai", "Anjali Events", "Event Services",
                List.of("event", "planner", "decorator", "wedding", "birthday", "party", "catering"),
                "Hubballi", List.of("Hubballi", "Dharwad", "Gadag"), 6, 3000,
                "Event planning and decoration for weddings, corporate events and parties.", "verified", 4.7, 35,
                List.of("2026-12-04", "2026-12-06", "2026-12-08", "2026-12-11", "2026-12-12"),
                List.of("Afternoon", "Evening")));

        providers.add(p(6, "Kavya Rao", "Kavya Learn Hub", "Education",
                List.of("english", "language", "communication", "spoken", "writing", "grammar", "tutor"),
                "Hubballi", List.of("Hubballi"), 2, 800,
                "English and communication skills trainer. Online sessions available.", "verified", 4.3, 10,
                List.of("2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"),
                List.of("Morning", "Afternoon", "Evening")));

        providers.add(p(7, "Vinay Kulkarni", "Kulkarni Electricals", "Home Services",
                List.of("electrician", "electrical", "wiring", "light", "switch", "fan", "power", "circuit"),
                "Dharwad", List.of("Dharwad", "Hubballi"), 8, 1200,
                "Licensed electrician for home wiring, installations and fault diagnosis.", "verified", 4.4, 50,
                List.of("2026-12-01", "2026-12-03", "2026-12-07", "2026-12-10", "2026-12-12"),
                List.of("Morning", "Afternoon")));

        providers.add(p(8, "Deepa Hegde", "Hegde Photo Works", "Creative Services",
                List.of("photographer", "photo", "video", "videography", "reel"),
                "Hubballi", List.of("Hubballi"), 1, 1500,
                "Freelance photographer and videographer. Newly registered.", "pending", 0, 0,
                List.of("2026-12-01", "2026-12-02"),
                List.of("Morning")));
    }

    private Provider p(long id, String name, String business, String category, List<String> keywords,
                       String location, List<String> area, int experience, int price, String description,
                       String status, double rating, int reviews, List<String> dates, List<String> times) {
        String label = experience + (experience == 1 ? " Year" : " Years");
        return new Provider(id, name, business, category, keywords, location, area, experience, label,
                price, description, status, true, rating, reviews, dates, times);
    }

    public List<Provider> findAll() {
        return providers;
    }

    public List<Provider> findVerifiedActive() {
        return providers.stream()
                .filter(x -> x.verificationStatus().equals("verified") && Boolean.TRUE.equals(x.isActive()))
                .toList();
    }

    public Optional<Provider> findById(Long id) {
        return providers.stream().filter(x -> x.id().equals(id)).findFirst();
    }

    public void replace(Provider updated) {
        for (int i = 0; i < providers.size(); i++) {
            if (providers.get(i).id().equals(updated.id())) {
                providers.set(i, updated);
                return;
            }
        }
    }

    // Used at registration: a new provider starts as "pending" until an admin verifies them
    public Provider create(String name, String category) {
        Provider created = new Provider(nextId++, name, name, category, List.of(), "", List.of(), 0,
                "0 Years", 0, "", "pending", true, 0, 0, List.of(), List.of());
        providers.add(created);
        return created;
    }
}