package com.servicematch.backend.ranking;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import com.servicematch.backend.model.RankedProvider;

public class MaxHeap {

    private final List<RankedProvider> data = new ArrayList<>();

    // True if a should come out of the heap BEFORE b.
    // Higher score wins; on a tie, the lower provider id wins (consistent tie-breaking).
    private boolean higher(RankedProvider a, RankedProvider b) {
        if (a.score() != b.score()) {
            return a.score() > b.score();
        }
        return a.provider().id() < b.provider().id();
    }

    public int size() {
        return data.size();
    }

    public boolean isEmpty() {
        return data.isEmpty();
    }

    public RankedProvider peek() {
        return data.get(0);
    }

    public void insert(RankedProvider item) {
        data.add(item);
        siftUp(data.size() - 1);
    }

    private void swap(int i, int j) {
        RankedProvider temp = data.get(i);
        data.set(i, data.get(j));
        data.set(j, temp);
    }

    // Move the item at index i up while it beats its parent
    private void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (higher(data.get(i), data.get(parent))) {
                swap(i, parent);
                i = parent;
            } else {
                break;
            }
        }
    }

    // Move the item at index i down while a child beats it
    private void siftDown(int i) {
        int n = data.size();
        while (true) {
            int left = 2 * i + 1;
            int right = 2 * i + 2;
            int best = i;
            if (left < n && higher(data.get(left), data.get(best))) {
                best = left;
            }
            if (right < n && higher(data.get(right), data.get(best))) {
                best = right;
            }
            if (best == i) {
                return;
            }
            swap(i, best);
            i = best;
        }
    }

    // Remove and return the top item
    public RankedProvider extractMax() {
        if (data.isEmpty()) {
            throw new NoSuchElementException("Heap is empty");
        }
        RankedProvider top = data.get(0);
        RankedProvider last = data.remove(data.size() - 1);
        if (!data.isEmpty()) {
            data.set(0, last);
            siftDown(0);
        }
        return top;
    }
}