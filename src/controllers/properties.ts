import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { prisma } from "../lib/prisma.ts";
import { BadRequestError, NotFoundError } from "../errors/index.ts";
import { propertyQuerySchema } from "../validation/schemas.ts";

export const getProperties = async (req: Request, res: Response) => {
  const { page = 1, limit = 10, available_from, available_to } =
    propertyQuerySchema.parse(req.query);
  const skip = (page - 1) * limit;

  let whereClause: any = {};

  if (available_from && available_to) {
    const fromDate = new Date(available_from);
    const toDate = new Date(available_to);

    if (fromDate >= toDate) {
      throw new BadRequestError("available_from must be before available_to");
    }

    whereClause = {
      availableFrom: { lte: fromDate },
      availableTo: { gte: toDate },
    };
  }

  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.property.count({ where: whereClause }),
  ]);

  const totalPages = Math.ceil(total / limit);

  res.status(StatusCodes.OK).json({
    success: true,
    data: properties,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  });
};

export const getPropertyAvailability = async (req: Request, res: Response) => {
  const { id } = req.params;

  const property = await prisma.property.findUnique({
    where: { id },
  });

  if (!property) {
    throw new NotFoundError("Property not found");
  }

  const bookings = await prisma.booking.findMany({
    where: {
      propertyId: id,
      status: "CONFIRMED",
    },
    select: {
      startDate: true,
      endDate: true,
    },
    orderBy: { startDate: "asc" },
  });

  const availableRanges = [];
  let currentDate = new Date(property.availableFrom);
  const propertyEndDate = new Date(property.availableTo);

  for (const booking of bookings) {
    const bookingStart = new Date(booking.startDate);
    const bookingEnd = new Date(booking.endDate);

    if (currentDate < bookingStart) {
      availableRanges.push({
        from: currentDate.toISOString().split("T")[0],
        to: new Date(bookingStart.getTime() - 24 * 60 * 60 * 1000).toISOString()
          .split("T")[0],
      });
    }

    currentDate = new Date(bookingEnd.getTime() + 24 * 60 * 60 * 1000);
  }

  if (currentDate <= propertyEndDate) {
    availableRanges.push({
      from: currentDate.toISOString().split("T")[0],
      to: propertyEndDate.toISOString().split("T")[0],
    });
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      propertyId: id,
      propertyTitle: property.title,
      overallAvailability: {
        from: property.availableFrom.toISOString().split("T")[0],
        to: property.availableTo.toISOString().split("T")[0],
      },
      availableRanges,
      bookedDates: bookings.map((booking) => ({
        from: booking.startDate.toISOString().split("T")[0],
        to: booking.endDate.toISOString().split("T")[0],
      })),
    },
  });
};
