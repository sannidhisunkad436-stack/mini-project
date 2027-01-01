package com.servicematch.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import com.servicematch.backend.Repository.ActivityLogRepository;
import com.servicematch.backend.Repository.CategoryRepository;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.ReportRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.Repository.ServiceRepository;
import com.servicematch.backend.Repository.UserRepository;
import com.servicematch.backend.config.AdminBootstrapRunner;
import com.servicematch.backend.controller.AdminController;
import com.servicematch.backend.controller.AuthController;
import com.servicematch.backend.controller.CustomerController;
import com.servicematch.backend.controller.ProviderController;
import com.servicematch.backend.controller.ReportController;
import com.servicematch.backend.controller.RequestController;
import com.servicematch.backend.controller.ReviewController;
import com.servicematch.backend.dto.Dtos.AvailabilityUpdateInput;
import com.servicematch.backend.dto.Dtos.CustomerUpdateInput;
import com.servicematch.backend.dto.Dtos.ProviderResult;
import com.servicematch.backend.dto.Dtos.ReportInput;
import com.servicematch.backend.dto.Dtos.ReviewInput;
import com.servicematch.backend.dto.Dtos.SearchRequest;
import com.servicematch.backend.dto.Dtos.ServiceRequestInput;
import com.servicematch.backend.dto.LoginRequest;
import com.servicematch.backend.dto.LoginResponse;
import com.servicematch.backend.dto.RegisterRequest;
import com.servicematch.backend.model.ActivityLog;
import com.servicematch.backend.model.AvailabilitySlot;
import com.servicematch.backend.model.Category;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.Report;
import com.servicematch.backend.model.ServiceItem;
import com.servicematch.backend.model.ServiceRequest;
import com.servicematch.backend.model.User;

@SpringBootTest
@Transactional
class DatabaseIntegrationTest {

    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private ProviderRepository providerRepository;
    @Autowired private ServiceRepository serviceRepository;
    @Autowired private RequestRepository requestRepository;
    @Autowired private ReportRepository reportRepository;
    @Autowired private ActivityLogRepository activityLogRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Autowired private AuthController authController;
    @Autowired private CustomerController customerController;
    @Autowired private ProviderController providerController;
    @Autowired private RequestController requestController;
    @Autowired private ReviewController reviewController;
    @Autowired private ReportController reportController;
    @Autowired private AdminController adminController;

    private MockHttpServletRequest authAs(Long userId, String role) {
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.setAttribute("userId", userId);
        req.setAttribute("role", role);
        return req;
    }

    @Test
    void defaultCategoriesAreSeeded() {
        List<Category> active = categoryRepository.findActive();
        assertTrue(active.size() >= 5);
        assertTrue(active.stream().anyMatch(c -> "Home Services".equals(c.name())));
        assertTrue(active.stream().anyMatch(c -> "Technical Services".equals(c.name())));
    }

    @Test
    void multipleCustomersWithBlankOptionalPhoneRegisterAndLogin() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        ResponseEntity<?> res1 = authController.register(new RegisterRequest(
                "Alice Customer", "alice." + suffix + "@test.com", "secret123",
                "customer", "", null, null, null, null, null, null));
        ResponseEntity<?> res2 = authController.register(new RegisterRequest(
                "Bob Customer", "bob." + suffix + "@test.com", "secret123",
                "customer", "   ", null, null, null, null, null, null));

        assertEquals(200, res1.getStatusCode().value());
        assertEquals(200, res2.getStatusCode().value());

        LoginResponse body1 = (LoginResponse) res1.getBody();
        assertNotNull(body1);
        assertNotNull(body1.id());
        assertEquals("", body1.phone());

        User dbUser1 = userRepository.findById(body1.id()).orElseThrow();
        assertNull(dbUser1.phone());

        ResponseEntity<?> loginRes = authController.login(
                new LoginRequest("alice." + suffix + "@test.com", "secret123", "customer"));
        assertEquals(200, loginRes.getStatusCode().value());
    }

    @Test
    void fullEndToEndPostgreSqlFlowWorksWithoutInMemoryStubs() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        String digits = String.valueOf(Math.abs(suffix.hashCode()) % 900000000 + 1000000000L);
        String provPhone = digits.substring(0, 10);

        // 1. Bootstrap an admin dynamically (no hardcoded credentials)
        String adminEmail = "admin." + suffix + "@test.com";
        AdminBootstrapRunner runner = new AdminBootstrapRunner(
                userRepository, passwordEncoder, adminEmail, "adm!" + suffix, "Test Admin", null);
        assertTrue(runner.bootstrapIfConfigured());
        assertFalse(runner.bootstrapIfConfigured()); // idempotent
        User admin = userRepository.findByEmail(adminEmail).orElseThrow();

        // 2. Register two customers (one with blank phone)
        LoginResponse cust1 = (LoginResponse) authController.register(new RegisterRequest(
                "Priya Test", "priya." + suffix + "@test.com", "pass1234",
                "customer", "", null, null, null, null, null, null)).getBody();
        LoginResponse cust2 = (LoginResponse) authController.register(new RegisterRequest(
                "Rohit Test", "rohit." + suffix + "@test.com", "pass1234",
                "customer", null, null, null, null, null, null, null)).getBody();
        assertNotNull(cust1);
        assertNotNull(cust2);

        // Customer account update
        ResponseEntity<?> custUpdate = customerController.updateAccount(
                cust1.id(),
                new CustomerUpdateInput("Priya Updated", cust1.email(), "9876543210", "pass1234", "newpass123"),
                authAs(cust1.id(), "customer"));
        assertEquals(200, custUpdate.getStatusCode().value());

        // 3. Register provider with 2 categories
        LoginResponse provAuth = (LoginResponse) authController.register(new RegisterRequest(
                "Ramesh Test", "ramesh." + suffix + "@test.com", "pass1234",
                "provider", provPhone, List.of("Home Services", "Technical Services"),
                null, null, null, null, null)).getBody();
        assertNotNull(provAuth);
        assertNotNull(provAuth.providerId());

        List<ServiceItem> provServices = serviceRepository.findByProviderId(provAuth.providerId());
        assertEquals(2, provServices.size());

        // 4. Provider updates profile & availability
        ResponseEntity<?> profUpdate = providerController.update(
                provAuth.providerId(),
                Map.of(
                        "businessName", "Ramesh Solutions",
                        "experience", 5,
                        "startingPrice", 800,
                        "location", "Hubballi",
                        "description", "Trusted plumbing and repair"
                ),
                authAs(provAuth.id(), "provider"));
        assertEquals(200, profUpdate.getStatusCode().value());

        LocalDate futureDate1 = LocalDate.now().plusDays(5);
        LocalDate futureDate2 = LocalDate.now().plusDays(6);
        String futureStr1 = futureDate1.toString();
        String futureStr2 = futureDate2.toString();
        String expectedDow1 = futureDate1.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);

        ResponseEntity<?> availUpdate = providerController.updateAvailability(
                provAuth.providerId(),
                new AvailabilityUpdateInput(List.of(
                        new AvailabilitySlot(futureStr1, "Morning"),
                        new AvailabilitySlot(futureStr2, "Afternoon")
                )),
                authAs(provAuth.id(), "provider"));
        assertEquals(200, availUpdate.getStatusCode().value());

        // Verify availability table saved both exact date/slot AND day_of_week/start_time/end_time
        Integer availRows = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM availability WHERE provider_id = ? AND available_date = ? AND time_slot = 'Morning' AND day_of_week = ?",
                Integer.class, provAuth.providerId(), java.sql.Date.valueOf(futureDate1), expectedDow1);
        assertEquals(1, availRows);

        // 5. Before admin verification, provider does not appear in search
        List<ProviderResult> preVerify = providerController.search(
                new SearchRequest(null, "Home Services", "Hubballi", "1500", futureStr1, "Morning"));
        assertTrue(preVerify.stream().noneMatch(p -> p.id().equals(provAuth.providerId())));

        // 6. Admin verifies provider -> appears in search (including synonym/typo tolerance)
        ResponseEntity<?> verifyRes = providerController.updateVerification(
                provAuth.providerId(), Map.of("verificationStatus", "verified"), authAs(admin.id(), "admin"));
        assertEquals(200, verifyRes.getStatusCode().value());

        List<ProviderResult> postVerify = providerController.search(
                new SearchRequest("plumber", "Home Services", "Hubbaalli", "1500", futureStr1, "Morning"));
        assertTrue(postVerify.stream().anyMatch(p -> p.id().equals(provAuth.providerId())));

        // 7. Reject past-date booking; then two customers request same future date & time slot
        ResponseEntity<?> pastBooking = requestController.create(new ServiceRequestInput(
                provAuth.providerId(), null, provServices.get(0).id(), "Pipe Repair",
                LocalDate.now().minusDays(5).toString(), "Morning", "Hubballi", "On-site", "Past date test"),
                authAs(cust1.id(), "customer"));
        assertEquals(400, pastBooking.getStatusCode().value());

        ServiceRequest req1 = (ServiceRequest) requestController.create(new ServiceRequestInput(
                provAuth.providerId(), null, provServices.get(0).id(), "Pipe Repair",
                futureStr1, "Morning", "Hubballi", "On-site", "Fix kitchen tap"),
                authAs(cust1.id(), "customer")).getBody();
        ServiceRequest req2 = (ServiceRequest) requestController.create(new ServiceRequestInput(
                provAuth.providerId(), null, null, "Pipe Repair",
                futureStr1, "Morning", "Hubballi", "On-site", "Fix bathroom tap"),
                authAs(cust2.id(), "customer")).getBody();
        assertNotNull(req1);
        assertNotNull(req2);

        // Provider accepts req1 -> succeeds; accepting req2 same slot -> 409 conflict (FR21)
        ResponseEntity<?> accept1 = requestController.updateStatus(
                req1.id(), Map.of("status", "accepted"), authAs(provAuth.id(), "provider"));
        assertEquals(200, accept1.getStatusCode().value());

        ResponseEntity<?> accept2 = requestController.updateStatus(
                req2.id(), Map.of("status", "accepted"), authAs(provAuth.id(), "provider"));
        assertEquals(409, accept2.getStatusCode().value());

        // Search excludes booked slot (FR12)
        List<ProviderResult> bookedSlotSearch = providerController.search(
                new SearchRequest(null, "Home Services", "Hubballi", "1500", futureStr1, "Morning"));
        assertTrue(bookedSlotSearch.stream().noneMatch(p -> p.id().equals(provAuth.providerId())));

        // 8. Complete req1 & submit review
        requestController.updateStatus(req1.id(), Map.of("status", "completed"), authAs(provAuth.id(), "provider"));
        ResponseEntity<?> reviewRes = reviewController.submit(
                new ReviewInput(req1.id(), 5, "Great service!"), authAs(cust1.id(), "customer"));
        assertEquals(200, reviewRes.getStatusCode().value());

        Provider updatedProv = providerRepository.findById(provAuth.providerId()).orElseThrow();
        assertEquals(5.0, updatedProv.rating());
        assertEquals(1, updatedProv.totalReviews());

        // 9. Report review & remove content as admin
        Report rep = (Report) reportController.submit(
                new ReportInput("review", req1.id(), "Spam review"), authAs(cust2.id(), "customer")).getBody();
        assertNotNull(rep);
        assertEquals(provAuth.providerId(), rep.providerId());
        assertEquals(req1.id(), rep.requestId());

        ResponseEntity<?> resolveRes = reportController.resolve(
                rep.id(), Map.of("action", "removeContent"), authAs(admin.id(), "admin"));
        assertEquals(200, resolveRes.getStatusCode().value());
        assertEquals(0, providerRepository.findById(provAuth.providerId()).orElseThrow().totalReviews());

        // 10. Admin activity logs persisted in admin_actions
        @SuppressWarnings("unchecked")
        List<ActivityLog> adminLogs = (List<ActivityLog>) adminController.activityLogs(authAs(admin.id(), "admin")).getBody();
        assertNotNull(adminLogs);
        assertTrue(adminLogs.stream().anyMatch(l -> "Provider Verified".equals(l.action())));
        assertTrue(adminLogs.stream().anyMatch(l -> "Content removed".equals(l.action())));
        assertFalse(activityLogRepository.findAll().isEmpty());
        assertTrue(reportRepository.findPending().stream().noneMatch(r -> r.id().equals(rep.id())));
    }
}
