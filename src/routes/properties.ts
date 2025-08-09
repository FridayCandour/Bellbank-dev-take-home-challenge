import { Router } from "express";
import {
  getProperties,
  getPropertyAvailability,
} from "../controllers/properties.ts";
import type { Tspec } from "tspec";

interface Property {
  /**
   * Property unique identifier
   * @example "123"
   */
  id: string;
  /**
   * Property title
   * @example "Cozy Downtown Apartment"
   */
  title: string;
  /**
   * Property description
   * @example "A beautiful 2-bedroom apartment in the heart of the city"
   */
  description: string;
  /**
   * Price per night in USD
   * @example 120.00
   */
  pricePerNight: number;
  /**
   * Available from date
   * @example "2024-01-01"
   */
  availableFrom: string;
  /**
   * Available to date
   * @example "2024-12-31"
   */
  availableTo: string;
  createdAt: string;
  updatedAt: string;
}

interface PropertyAvailability {
  propertyId: string;
  propertyTitle: string;
  overallAvailability: {
    from: string;
    to: string;
  };
  availableRanges: Array<{
    from: string;
    to: string;
  }>;
  bookedDates: Array<{
    from: string;
    to: string;
  }>;
}

const router = Router();

router.get("/", getProperties);
router.get("/:id/availability", getPropertyAvailability);

export type PropertiesApiSpec = Tspec.DefineApiSpec<{
  tags: ["Properties"];
  basePath: "/properties";
  paths: {
    "/": {
      get: {
        summary: "List all properties";
        query: {
          page?: number;
          limit?: number;
          available_from?: string;
          available_to?: string;
        };
        responses: {
          200: {
            success: true;
            data: Property[];
            pagination: {
              page: number;
              limit: number;
              total: number;
              totalPages: number;
              hasNext: boolean;
              hasPrev: boolean;
            };
          };
          400: { success: false; message: string };
        };
      };
    };
    "/{id}/availability": {
      get: {
        summary: "Get property availability";
        path: { id: string };
        responses: {
          200: {
            success: true;
            data: PropertyAvailability;
          };
          404: { success: false; message: string };
        };
      };
    };
  };
}>;

export default router;
