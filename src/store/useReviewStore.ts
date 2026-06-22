import { create } from 'zustand';

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

interface ReviewStore {
  reviews: Review[];
  addReview: (review: Review) => void;
  getReviewsByProductId: (productId: string) => Review[];
}

export const useReviewStore = create<ReviewStore>((set, get) => ({
  reviews: [
    {
      id: "r1",
      productId: "1",
      userName: "Ahmed Raza",
      rating: 5,
      comment: "Excellent product, exactly what I needed! Delivery was quick.",
      date: "2023-10-15"
    },
    {
      id: "r2",
      productId: "1",
      userName: "Sara Malik",
      rating: 4,
      comment: "Good quality, but packaging could be better.",
      date: "2023-11-02"
    }
  ],
  addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),
  getReviewsByProductId: (productId) => get().reviews.filter(r => r.productId === productId)
}));
