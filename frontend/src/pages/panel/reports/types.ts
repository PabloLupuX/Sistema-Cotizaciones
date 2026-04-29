export type DailyReport = {
  date: string;
  totalQuotes: number;
  approvedQuotes: number;
  pendingQuotes: number;
  totalAmount: number;
};

export type QuoteReport = {
  from: string;
  to: string;

  totalQuotes: number;
  pendingQuotes: number;
  approvedQuotes: number;
  rejectedQuotes: number;
  cancelledQuotes: number;

  subtotal: number;
  discount: number;
  tax: number;
  total: number;

  daily: DailyReport[];
};