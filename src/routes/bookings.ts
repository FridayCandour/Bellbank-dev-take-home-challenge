import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  updateBooking,
} from "../controllers/bookings.ts";
import type { Tspec } from "tspec";

interface CreateBookingRequest {
  /**
   * Property ID to book
   * @example "123"
   */
  property_id: string;
  /**
   * Name of the person making the booking
   * @example "John Doe"
   */
  user_name: string;
  /**
   * Check-in date
   * @example "2024-06-15"
   */
  start_date: string;
  /**
   * Check-out date
   * @example "2024-06-20"
   */
  end_date: string;
}

interface UpdateBookingRequest {
  /**
   * Updated user name
   * @example "John Smith"
   */
  user_name?: string;
  /**
   * Updated check-in date
   * @example "2024-07-01"
   */
  start_date?: string;
  /**
   * Updated check-out date
   * @example "2024-07-05"
   */
  end_date?: string;
}

interface Booking {
  id: string;
  propertyId: string;
  userName: string;
  startDate: string;
  endDate: string;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
  property: {
    id: string;
    title: string;
    pricePerNight: number;
  };
}

const router = Router();

router.post("/", createBooking);
router.delete("/:id", cancelBooking);
router.put("/:id", updateBooking);

export type BookingsApiSpec = Tspec.DefineApiSpec<{
  tags: ["Bookings"];
  basePath: "/bookings";
  paths: {
    "/": {
      post: {
        summary: "Create a new booking";
        body: CreateBookingRequest;
        responses: {
          201: {
            success: true;
            message: string;
            data: Booking;
          };
          400: { success: false; message: string };
          404: { success: false; message: string };
        };
      };
    };
    "/{id}": {
      put: {
        summary: "Update an existing booking";
        path: { id: string };
        body: UpdateBookingRequest;
        responses: {
          200: {
            success: true;
            message: string;
            data: Booking;
          };
          400: { success: false; message: string };
          404: { success: false; message: string };
        };
      };
      delete: {
        summary: "Cancel a booking";
        path: { id: string };
        responses: {
          200: {
            success: true;
            message: string;
            data: Booking;
          };
          400: { success: false; message: string };
          404: { success: false; message: string };
        };
      };
    };
  };
}>;

export default router;
