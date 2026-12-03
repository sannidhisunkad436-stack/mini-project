package com.servicematch.backend.ranking;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.servicematch.backend.dto.Dtos.ProviderResult;
import com.servicematch.backend.dto.Dtos.RankingScore;
import com.servicematch.backend.dto.Dtos.SearchRequest;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.RankedProvider;
import com.servicematch.backend.Repository.ProviderRepository;

@Service
public class SearchService {

    private static final int TOP_K = 10;

    private final ProviderRepository providers;
    private final ScoringService scoring;

    public SearchService(ProviderRepository providers, ScoringService scoring) {
        this.providers = providers;
        this.scoring = scoring;
    }

    public List<ProviderResult> search(SearchRequest f) {
        Double budget = ScoringService.parseBudget(f.budget());
        MaxHeap heap = new MaxHeap();
        Map<Long, RankingScore> scores = new HashMap<>();

        // Step 1: mandatory filters. Step 2: score and insert into the heap.
        for (Provider p : providers.findVerifiedActive()) {
            if (!passes(p, f, budget)) {
                continue;
            }
            RankingScore rs = scoring.score(p, f);
            scores.put(p.id(), rs);
            heap.insert(new RankedProvider(p, rs.total()));
        }

        // Step 3: take the top K from the heap, best first
        List<ProviderResult> results = new ArrayList<>();
        while (!heap.isEmpty() && results.size() < TOP_K) {
            Provider p = heap.extractMax().provider();
            results.add(ProviderResult.from(p, scores.get(p.id())));
        }
        return results;
    }

    private boolean passes(Provider p, SearchRequest f, Double budget) {
        if (!ScoringService.blank(f.category()) && !p.category().equals(f.category())) {
            return false;
        }
        if (budget != null && p.startingPrice() > budget) {
            return false;
        }
        if (!ScoringService.blank(f.date()) && !p.availableDates().contains(f.date())) {
            return false;
        }
        if (!ScoringService.blank(f.time()) && !p.availableTimes().contains(f.time())) {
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
}