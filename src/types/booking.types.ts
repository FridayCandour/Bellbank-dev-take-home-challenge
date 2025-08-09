export interface CreateBookingRequest {
  property_id: string;
  user_name: string;
  start_date: string;
  end_date: string;
}

export interface UpdateBookingRequest {
  user_name?: string;
  start_date?: string;
  end_date?: string;
}

export interface PropertyFilters {
  page?: number;
  limit?: number;
  available_from?: string;
  available_to?: string;
}

export interface AvailabilityRange {
  from: string;
  to: string;
}

export interface PropertyAvailability {
  propertyId: string;
  propertyTitle: string;
  overallAvailability: AvailabilityRange;
  availableRanges: AvailabilityRange[];
  bookedDates: AvailabilityRange[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
