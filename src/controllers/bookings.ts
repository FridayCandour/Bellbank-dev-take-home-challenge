import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { prisma } from "../lib/prisma.ts";
import { BadRequestError, NotFoundError } from "../errors/index.ts";
import {
  createBookingSchema,
  updateBookingSchema,
} from "../validation/schemas.ts";

export const createBooking = async (req: Request, res: Response) => {
  const { property_id, user_name, start_date, end_date } = createBookingSchema
    .parse(req.body);

  const startDate = new Date(start_date);
  const endDate = new Date(end_date);

  if (startDate >= endDate) {
    throw new BadRequestError("start_date must be before end_date");
  }

  const property = await prisma.property.findUnique({
    where: { id: property_id },
  });

  if (!property) {
    throw new NotFoundError("Property not found");
  }

  if (startDate < property.availableFrom || endDate > property.availableTo) {
    throw new BadRequestError(
      `Dates must be within property availability range: ${
        property.availableFrom.toISOString().split("T")[0]
      } to ${property.availableTo.toISOString().split("T")[0]}`,
    );
  }

  const overlappingBookings = await prisma.booking.findMany({
    where: {
      propertyId: property_id,
      status: "CONFIRMED",
      OR: [
        {
          AND: [
            { startDate: { lte: startDate } },
            { endDate: { gt: startDate } },
          ],
        },
        {
          AND: [
            { startDate: { lt: endDate } },
            { endDate: { gte: endDate } },
          ],
        },
        {
          AND: [
            { startDate: { gte: startDate } },
            { endDate: { lte: endDate } },
          ],
        },
      ],
    },
  });

  if (overlappingBookings.length > 0) {
    throw new BadRequestError("Selected dates overlap with existing bookings");
  }

  const booking = await prisma.booking.create({
    data: {
      propertyId: property_id,
      userName: user_name,
      startDate,
      endDate,
    },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          pricePerNight: true,
        },
      },
    },
  });

  res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Booking created successfully",
    data: booking,
  });
};

export const cancelBooking = async (req: Request, res: Response) => {
  const { id } = req.params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      property: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  if (!booking) {
    throw new NotFoundError("Booking not found");
  }

  if (booking.status === "CANCELLED") {
    throw new BadRequestError("Booking is already cancelled");
  }

  const cancelledBooking = await prisma.booking.update({
    where: { id },
    data: { status: "CANCELLED" },
    include: {
      property: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Booking cancelled successfully",
    data: cancelledBooking,
  });
};

export const updateBooking = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { user_name, start_date, end_date } = updateBookingSchema.parse(
    req.body,
  );

  const existingBooking = await prisma.booking.findUnique({
    where: { id },
    include: {
      property: true,
    },
  });

  if (!existingBooking) {
    throw new NotFoundError("Booking not found");
  }

  if (existingBooking.status === "CANCELLED") {
    throw new BadRequestError("Cannot update a cancelled booking");
  }

  const updateData: any = {};

  if (user_name) {
    updateData.userName = user_name;
  }

  if (start_date || end_date) {
    const newStartDate = start_date
      ? new Date(start_date)
      : existingBooking.startDate;
    const newEndDate = end_date ? new Date(end_date) : existingBooking.endDate;

    if (newStartDate >= newEndDate) {
      throw new BadRequestError("start_date must be before end_date");
    }

    if (
      newStartDate < existingBooking.property.availableFrom ||
      newEndDate > existingBooking.property.availableTo
    ) {
      throw new BadRequestError(
        `Dates must be within property availability range: ${
          existingBooking.property.availableFrom.toISOString().split("T")[0]
        } to ${
          existingBooking.property.availableTo.toISOString().split("T")[0]
        }`,
      );
    }

    const overlappingBookings = await prisma.booking.findMany({
      where: {
        propertyId: existingBooking.propertyId,
        status: "CONFIRMED",
        id: { not: id },
        OR: [
          {
            AND: [
              { startDate: { lte: newStartDate } },
              { endDate: { gt: newStartDate } },
            ],
          },
          {
            AND: [
              { startDate: { lt: newEndDate } },
              { endDate: { gte: newEndDate } },
            ],
          },
          {
            AND: [
              { startDate: { gte: newStartDate } },
              { endDate: { lte: newEndDate } },
            ],
          },
        ],
      },
    });

    if (overlappingBookings.length > 0) {
      throw new BadRequestError("Updated dates overlap with existing bookings");
    }

    updateData.startDate = newStartDate;
    updateData.endDate = newEndDate;
  }

  const updatedBooking = await prisma.booking.update({
    where: { id },
    data: updateData,
    include: {
      property: {
        select: {
          id: true,
          title: true,
          pricePerNight: true,
        },
      },
    },
  });

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Booking updated successfully",
    data: updatedBooking,
  });
};
