package com.servicematch.backend.ranking;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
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

    private static final Map<String, List<String>> KEYWORD_SYNONYMS = Map.ofEntries(
            Map.entry("plumber", List.of("plumbing", "pipe", "tap", "leak")),
            Map.entry("plumbing", List.of("plumber", "pipe", "tap", "leak")),
            Map.entry("electrician", List.of("electrical", "wiring", "mcb", "inverter")),
            Map.entry("electrical", List.of("electrician", "wiring", "mcb")),
            Map.entry("carpenter", List.of("carpentry", "wood", "hinge", "door")),
            Map.entry("painter", List.of("painting", "wall", "putty", "waterproofing")),
            Map.entry("cleaner", List.of("cleaning", "sanitization", "descaling", "degreasing")),
            Map.entry("tutor", List.of("tutoring", "tuition", "coaching", "mentoring")),
            Map.entry("teacher", List.of("tutoring", "tuition", "coaching", "mentoring")),
            Map.entry("photographer", List.of("photography", "photo", "portrait", "shoot")),
            Map.entry("designer", List.of("design", "logo", "brand", "graphic", "ui")),
            Map.entry("videographer", List.of("video", "reel", "drone")),
            Map.entry("decorator", List.of("decor", "floral", "mandap", "balloon")),
            Map.entry("caterer", List.of("catering", "buffet", "tiffin", "food")),
            Map.entry("mechanic", List.of("auto", "bike", "car", "servicing"))
    );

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

    private List<String> expandKeywordTerms(String kw) {
        List<String> terms = new ArrayList<>();
        terms.add(kw);
        String[] words = kw.split("\\s+");
        for (String w : words) {
            if (!w.isBlank() && !terms.contains(w)) {
                terms.add(w);
            }
            List<String> syns = KEYWORD_SYNONYMS.get(w);
            if (syns != null) {
                for (String syn : syns) {
                    if (!terms.contains(syn)) {
                        terms.add(syn);
                    }
                }
            }
        }
        return terms;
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

        // Stem / synonym fallback (e.g., "plumber" -> "plumbing", "pipe")
        List<String> expanded = expandKeywordTerms(kw);
        for (int i = 1; i < expanded.size(); i++) {
            String term = expanded.get(i);
            for (String k : safeList(p.serviceKeywords())) {
                if (k != null && k.toLowerCase(Locale.ENGLISH).contains(term)) {
                    return 80;
                }
            }
            if (safe(p.businessName()).toLowerCase(Locale.ENGLISH).contains(term)
                    || safe(p.description()).toLowerCase(Locale.ENGLISH).contains(term)) {
                return 60;
            }
        }
        return 0;
    }

    private static String collapseRepeats(String s) {
        StringBuilder sb = new StringBuilder(s.length());
        char prev = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c != prev) {
                sb.append(c);
                prev = c;
            }
        }
        return sb.toString();
    }

    private static boolean fuzzyCityMatch(String query, String candidate) {
        if (query.length() < 4 || candidate.isBlank()) {
            return false;
        }
        String cLower = candidate.toLowerCase(Locale.ENGLISH);
        if (cLower.contains(query)) {
            return true;
        }
        String qCollapsed = collapseRepeats(query);
        String cCollapsed = collapseRepeats(cLower);
        if (cCollapsed.contains(qCollapsed) || qCollapsed.contains(cCollapsed)) {
            return true;
        }
        return editDistance(query, cLower) <= 1;
    }

    private static int editDistance(String a, String b) {
        if (Math.abs(a.length() - b.length()) > 2) {
            return 3;
        }
        int[] prev = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) {
            prev[j] = j;
        }
        for (int i = 1; i <= a.length(); i++) {
            int[] curr = new int[b.length() + 1];
            curr[0] = i;
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                curr[j] = Math.min(Math.min(curr[j - 1] + 1, prev[j] + 1), prev[j - 1] + cost);
            }
            prev = curr;
        }
        return prev[b.length()];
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
        // Minor typo tolerance (e.g., "Hubbaalli" -> "Hubballi")
        if (fuzzyCityMatch(q, primary)) {
            return 80;
        }
        for (String area : safeList(p.serviceArea())) {
            if (area != null && fuzzyCityMatch(q, area)) {
                return 75;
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
