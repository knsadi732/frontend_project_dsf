import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { analyticsApi } from '@/services/analytics.api';

// One-screen business summary (sales, damage, GST, expenses, inventory, settlement, payable) for the
// Dashboard's selected period — computed live by the backend, so it always matches the books.
export function useBusinessSummaryQuery(range, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['analytics', 'business-summary', range?.from ?? null, range?.to ?? null],
    queryFn: () => analyticsApi.businessSummary(range),
    enabled,
    placeholderData: keepPreviousData,
  });
}
