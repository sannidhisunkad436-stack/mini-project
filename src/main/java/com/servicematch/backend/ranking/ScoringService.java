package com.servicematch.backend.ranking;

import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import com.servicematch.backend.dto.Dtos.RankingScore;
import com.servicematch.backend.dto.Dtos.ScoreItem;
import com.servicematch.backend.dto.Dtos.SearchRequest;
import com.servicematch.backend.model.Provider;

@Service
public class ScoringService {

    // Weights of S = 0.30M + 0.25R + 0.15E + 0.15L + 0.10P + 0.05A
    static final double W_M = 0.30;
    static final double W_R = 0.25;
    static final double W_E = 0.15;
    static final double W_L = 0.15;
    static final double W_P = 0.10;
    static final double W_A = 0.05;

    static final double NEUTRAL = 70;
    static final double NEW_PROVIDER_RATING = 60;

    public static boolean blank(String s) {
        return s == null || s.isBlank();
    }

    private static String safe(String s) {
        return s == null ? "" : s;
    }

    private static List<String> safeList(List<String> list) {
        return list == null ? List.of() : list;
    }

    public static Double parseBudget(String s) {
        if (blank(s)) {
            return null;
        }
        try {
            double v = Double.parseDouble(s.trim());
            return v > 0 ? v : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // M: how well the provider matches the keyword (0 = no match)
    public double relevance(Provider p, String keyword) {
        if (blank(keyword)) {
            return 50;
        }
        String kw = keyword.trim().toLowerCase(Locale.ENGLISH);
        for (String k : safeList(p.serviceKeywords())) {
            if (k != null && k.equalsIgnoreCase(kw)) {
                return 100;
            }
        }
        for (String k : safeList(p.serviceKeywords())) {
            if (k != null && k.toLowerCase(Locale.ENGLISH).contains(kw)) {
                return 85;
            }
        }
        for (String cat : safeList(p.categories())) {
            if (cat != null && cat.toLowerCase(Locale.ENGLISH).contains(kw)) {
                return 75;
            }
        }
        if (safe(p.name()).toLowerCase(Locale.ENGLISH).contains(kw)
                || safe(p.businessName()).toLowerCase(Locale.ENGLISH).contains(kw)) {
            return 70;
        }
        if (safe(p.description()).toLowerCase(Locale.ENGLISH).contains(kw)) {
            return 60;
        }
        return 0;
    }

    // L: location suitability (0 = provider does not serve that location)
    public double location(Provider p, String loc) {
        if (blank(loc)) {
            return NEUTRAL;
        }
        String q = loc.trim().toLowerCase(Locale.ENGLISH);
        String primary = safe(p.location());
        if (primary.equalsIgnoreCase(q)) {
            return 100;
        }
        if (primary.toLowerCase(Locale.ENGLISH).contains(q)) {
            return 95;
        }
        for (String area : safeList(p.serviceArea())) {
            if (area != null && area.toLowerCase(Locale.ENGLISH).contains(q)) {
                return 85;
            }
        }
        return 0;
    }

    // P: cheaper than the budget scores higher
    private double price(Provider p, Double budget) {
        if (budget == null) {
            return NEUTRAL;
        }
        if (p.startingPrice() > budget) {
            return 0;
        }
        return 100 - (p.startingPrice() / budget) * 50;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private ScoreItem item(String label, double weight, double score) {
        return new ScoreItem(label, Math.round(weight * 100) + "%", round2(score), round2(weight * score));
    }

    public RankingScore score(Provider p, SearchRequest f) {
        double m = relevance(p, f.keyword());
        double r = p.totalReviews() == 0 ? NEW_PROVIDER_RATING : p.rating() / 5.0 * 100;
        double e = Math.min(p.experience() / 6.0, 1.0) * 100;
        double l = location(p, f.location());
        double pr = price(p, parseBudget(f.budget()));
        double a = Math.min(100, safeList(p.availableDates()).size() * 10 + safeList(p.availableTimes()).size() * 15);

        List<ScoreItem> items = List.of(
                item("Service Relevance (M)", W_M, m),
                item("Customer Feedback (R)", W_R, r),
                item("Experience (E)", W_E, e),
                item("Location Suitability (L)", W_L, l),
                item("Price Suitability (P)", W_P, pr),
                item("Availability Pref. (A)", W_A, a));

        double total = round2(items.stream().mapToDouble(ScoreItem::contribution).sum());
        return new RankingScore(total, "S = 0.30M + 0.25R + 0.15E + 0.15L + 0.10P + 0.05A", items);
    }
}
