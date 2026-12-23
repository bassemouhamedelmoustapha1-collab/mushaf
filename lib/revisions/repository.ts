import type { ReviewItem } from "./queue";

/**
 * Source of the user's verse states. Until memorization progress is stored in
 * Supabase, the repository returns no items and the page shows an empty queue.
 * No revision is ever invented.
 */
export interface ReviewRepository {
  listItems(): Promise<ReviewItem[]>;
}

export const emptyReviewRepository: ReviewRepository = {
  async listItems() {
    return [];
  },
};
