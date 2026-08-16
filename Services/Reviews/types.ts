export interface ReviewUser {
  _id: string;
  name: string;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: ReviewUser;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewsMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface ReviewsResponse {
  results: number;
  metadata?: ReviewsMetadata;
  data: Review[];
  message?: string;
  status?: string;
}

export interface SingleReviewResponse {
  status?: string;
  message?: string;
  data: Review;
}
