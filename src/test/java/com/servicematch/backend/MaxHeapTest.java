package com.servicematch.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import com.servicematch.backend.model.Provider;
import com.servicematch.backend.model.RankedProvider;
import com.servicematch.backend.ranking.MaxHeap;

class MaxHeapTest {

    private RankedProvider rp(long id, double score) {
        Provider p = new Provider(id, null, null, null, null, null, null, 0, null, 0,
                null, null, true, 0, 0, null, null);
        return new RankedProvider(p, score);
    }

    @Test
    void extractsInDescendingOrderWithTieBreak() {
        MaxHeap heap = new MaxHeap();
        heap.insert(rp(1, 87.0));
        heap.insert(rp(2, 80.1));
        heap.insert(rp(3, 92.0));
        heap.insert(rp(4, 83.4));
        heap.insert(rp(5, 87.0));

        long[] expectedIds = {3, 1, 5, 4, 2};
        for (long id : expectedIds) {
            assertEquals(id, heap.extractMax().provider().id());
        }
        assertTrue(heap.isEmpty());
    }
}