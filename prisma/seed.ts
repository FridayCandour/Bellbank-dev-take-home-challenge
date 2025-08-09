import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const properties = await Promise.all([
    prisma.property.create({
      data: {
        title: "Downtown Apartment",
        description:
          "Nice 2-bedroom apartment in the city center with good views.",
        pricePerNight: 120.00,
        availableFrom: new Date("2024-01-01"),
        availableTo: new Date("2024-12-31"),
      },
    }),
    prisma.property.create({
      data: {
        title: "Beach House",
        description: "Beachfront house with private beach access.",
        pricePerNight: 350.00,
        availableFrom: new Date("2024-03-01"),
        availableTo: new Date("2024-10-31"),
      },
    }),
    prisma.property.create({
      data: {
        title: "Mountain Cabin",
        description: "Quiet cabin in the mountains with hiking trails nearby.",
        pricePerNight: 180.00,
        availableFrom: new Date("2024-05-01"),
        availableTo: new Date("2024-09-30"),
      },
    }),
    prisma.property.create({
      data: {
        title: "Studio Loft",
        description: "Modern studio with high ceilings in trendy area.",
        pricePerNight: 95.00,
        availableFrom: new Date("2024-01-15"),
        availableTo: new Date("2024-12-15"),
      },
    }),
    prisma.property.create({
      data: {
        title: "Family House",
        description: "Big 4-bedroom house with garden, good for families.",
        pricePerNight: 200.00,
        availableFrom: new Date("2024-02-01"),
        availableTo: new Date("2024-11-30"),
      },
    }),
  ]);

  console.log(`Created ${properties.length} properties`);

  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        propertyId: properties[0].id,
        userName: "John Doe",
        startDate: new Date("2024-06-15"),
        endDate: new Date("2024-06-20"),
      },
    }),
    prisma.booking.create({
      data: {
        propertyId: properties[1].id,
        userName: "Jane Smith",
        startDate: new Date("2024-07-01"),
        endDate: new Date("2024-07-07"),
      },
    }),
    prisma.booking.create({
      data: {
        propertyId: properties[0].id,
        userName: "Bob Johnson",
        startDate: new Date("2024-08-10"),
        endDate: new Date("2024-08-15"),
      },
    }),
  ]);

  console.log(`Created ${bookings.length} bookings`);
  console.log("Done!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
