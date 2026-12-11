package com.servicematch.backend.ranking;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.servicematch.backend.Repository.ProviderRepository;
import com.servicematch.backend.Repository.RequestRepository;
import com.servicematch.backend.dto.Dtos.ProviderResult;
import com.servicematch.backend.dto.Dtos.RankingScore;
import com.servicematch.backend.dto.Dtos.SearchRequest;
import com.servicematch.backend.model.AvailabilitySlot;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.RankedProvider;

@Service
public class SearchService {

    private static final int TOP_K = 10;

    private final ProviderRepository providers;
    private final RequestRepository requests;
    private final ScoringService scoring;

    public SearchService(ProviderRepository providers, RequestRepository requests, ScoringService scoring) {
        this.providers = providers;
        this.requests = requests;
        this.scoring = scoring;
    }

    public List<ProviderResult> search(SearchRequest f) {
        SearchRequest safeFilter = f == null ? new SearchRequest(null, null, null, null, null, null) : f;
        Double budget = ScoringService.parseBudget(safeFilter.budget());
        MaxHeap heap = new MaxHeap();
        Map<Long, RankingScore> scores = new HashMap<>();

        for (Provider p : providers.findVerifiedActive()) {
            if (!passes(p, safeFilter, budget)) {
                continue;
            }
            RankingScore rs = scoring.score(p, safeFilter);
            scores.put(p.id(), rs);
            heap.insert(new RankedProvider(p, rs.total()));
        }

        List<ProviderResult> results = new ArrayList<>();
        while (!heap.isEmpty() && results.size() < TOP_K) {
            Provider p = heap.extractMax().provider();
            results.add(ProviderResult.from(p, scores.get(p.id())));
        }
        return results;
    }

    private boolean passes(Provider p, SearchRequest f, Double budget) {
        if (!ScoringService.blank(f.category())) {
            String targetCat = f.category().trim();
            boolean catMatch = (p.categories() != null && p.categories().stream().anyMatch(c -> c.equalsIgnoreCase(targetCat)))
                    || (p.category() != null && p.category().equalsIgnoreCase(targetCat));
            if (!catMatch) {
                return false;
            }
        }
        if (budget != null && p.startingPrice() > budget) {
            return false;
        }
        if (!matchesAvailability(p, f.date(), f.time())) {
            return false;
        }
        if (!ScoringService.blank(f.location()) && scoring.location(p, f.location()) == 0) {
            return false;
        }
        if (!ScoringService.blank(f.keyword()) && scoring.relevance(p, f.keyword()) == 0) {
            return false;
        }
        return true;
    }

    private boolean matchesAvailability(Provider p, String dateFilter, String timeFilter) {
        boolean hasDate = !ScoringService.blank(dateFilter);
        boolean hasTime = !ScoringService.blank(timeFilter);
        if (!hasDate && !hasTime) {
            return true;
        }

        List<AvailabilitySlot> slots = p.availableSlots();
        if (slots == null || slots.isEmpty()) {
            return false;
        }

        LocalDate parsedDate = null;
        if (hasDate) {
            try {
                parsedDate = LocalDate.parse(dateFilter.trim());
            } catch (Exception e) {
                return false;
            }
        }
        String normalizedTime = hasTime ? timeFilter.trim() : null;

        for (AvailabilitySlot slot : slots) {
            boolean dateOk = !hasDate || (slot.date() != null && slot.date().equals(dateFilter.trim()));
            boolean timeOk = !hasTime || (slot.time() != null && slot.time().equalsIgnoreCase(normalizedTime));
            if (!dateOk || !timeOk) {
                continue;
            }
            if (parsedDate != null) {
                String slotTimeToCheck = hasTime ? normalizedTime : slot.time();
                if (requests.hasAcceptedBookingConflict(p.id(), parsedDate, slotTimeToCheck, -1L)) {
                    continue;
                }
            }
            return true;
        }
        return false;
    }
}
