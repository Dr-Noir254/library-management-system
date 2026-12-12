
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";

import { BookingStatus } from "../generated/prisma/enums";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    // Convert the supplied date into a date-only UTC value.
    const bookingDate = new Date(
      `${dto.date.slice(0, 10)}T00:00:00.000Z`,
    );

    if (Number.isNaN(bookingDate.getTime())) {
      throw new BadRequestException("Invalid booking date.");
    }

    // Store times using a consistent UTC reference date.
    const startTime = new Date(
      `1970-01-01T${dto.startTime}:00.000Z`,
    );

    const endTime = new Date(
      `1970-01-01T${dto.endTime}:00.000Z`,
    );

    if (endTime <= startTime) {
      throw new BadRequestException(
        "The end time must be later than the start time.",
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // Confirm that the requested space exists and is active.
      const space = await tx.space.findUnique({
        where: { id: dto.spaceId },
      });

      if (!space) {
        throw new NotFoundException("Study space not found.");
      }

      if (!space.isActive) {
        throw new ConflictException(
          "This study space is currently unavailable.",
        );
      }

      // Find an existing confirmed booking that overlaps.
      const conflictingBooking = await tx.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          date: bookingDate,
          status: BookingStatus.CONFIRMED,
          startTime: {
            lt: endTime,
          },
          endTime: {
            gt: startTime,
          },
        },
      });

      if (conflictingBooking) {
        throw new ConflictException(
          "This study space is already booked during the selected time.",
        );
      }

      // Create the booking for the authenticated user.
      return tx.booking.create({
        data: {
          userId,
          spaceId: dto.spaceId,
          date: bookingDate,
          startTime,
          endTime,
          status: BookingStatus.CONFIRMED,
        },
        include: {
          space: true,
        },
      });
    });
  }

  async findMyBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: {
        date: "asc",
      },
    });
  }

async findCalendarBookings(startDate: string, endDate: string) {
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);

  const endExclusive = new Date(
    end.getTime() + 24 * 60 * 60 * 1000,
  );

  return this.prisma.booking.findMany({
    where: {
      date: {
        gte: start,
        lt: endExclusive,
      },
      status: BookingStatus.CONFIRMED,
    },
    select: {
      id: true,
      date: true,
      startTime: true,
      endTime: true,
      status: true,
      space: {
        select: {
          id: true,
          name: true,
          location: true,
          capacity: true,
        },
      },
    },
    orderBy: [
      {
        date: "asc",
      },
      {
        startTime: "asc",
      },
    ],
  });
}

  async findAllBookings() {
  return this.prisma.booking.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      space: true,
    },
    orderBy: [
      {
        date: "asc",
      },
      {
        startTime: "asc",
      },
    ],
  });
}
}
