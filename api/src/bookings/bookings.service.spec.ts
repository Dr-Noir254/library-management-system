
import { Test, TestingModule } from "@nestjs/testing";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";

import { BookingsService } from "./bookings.service";
import { PrismaService } from "../prisma/prisma.service";
import { BookingStatus } from "../generated/prisma/enums";

describe("BookingsService", () => {
  let service: BookingsService;

  const tx = {
    space: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  const prisma = {
    $transaction: jest.fn(),
    booking: {
      findMany: jest.fn(),
    },
  };

  const bookingDto = {
    spaceId: "550e8400-e29b-41d4-a716-446655440000",
    date: "2026-12-15",
    startTime: "09:00",
    endTime: "10:00",
  };

  const activeSpace = {
    id: bookingDto.spaceId,
    name: "Study Room A",
    isActive: true,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    tx.space.findUnique.mockResolvedValue(activeSpace);
    tx.booking.findFirst.mockResolvedValue(null);
    tx.booking.create.mockResolvedValue({
      id: "booking-1",
      ...bookingDto,
      status: BookingStatus.CONFIRMED,
    });

    prisma.$transaction.mockImplementation(
      (callback: (transaction: typeof tx) => unknown) =>
        callback(tx),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create", () => {
    it("should create a booking for an active study space", async () => {
      const result = await service.create("user-1", bookingDto);

      expect(result).toBeDefined();
      expect(tx.space.findUnique).toHaveBeenCalledWith({
        where: { id: bookingDto.spaceId },
      });

      expect(tx.booking.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: "user-1",
            spaceId: bookingDto.spaceId,
            status: BookingStatus.CONFIRMED,
          }),
          include: { space: true },
        }),
      );
    });

    it("should reject a booking when the end time is not later than the start time", async () => {
      await expect(
        service.create("user-1", {
          ...bookingDto,
          startTime: "10:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it("should reject a booking when the study space does not exist", async () => {
      tx.space.findUnique.mockResolvedValue(null);

      await expect(
        service.create("user-1", bookingDto),
      ).rejects.toThrow(NotFoundException);

      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it("should reject a booking when the study space is inactive", async () => {
      tx.space.findUnique.mockResolvedValue({
        ...activeSpace,
        isActive: false,
      });

      await expect(
        service.create("user-1", bookingDto),
      ).rejects.toThrow(ConflictException);

      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it("should reject a booking when another confirmed booking overlaps", async () => {
      tx.booking.findFirst.mockResolvedValue({
        id: "existing-booking",
        status: BookingStatus.CONFIRMED,
      });

      await expect(
        service.create("user-1", bookingDto),
      ).rejects.toThrow(ConflictException);

      expect(tx.booking.findFirst).toHaveBeenCalledWith({
        where: {
          spaceId: bookingDto.spaceId,
          date: new Date("2026-12-15T00:00:00.000Z"),
          status: BookingStatus.CONFIRMED,
          startTime: {
            lt: new Date("1970-01-01T10:00:00.000Z"),
          },
          endTime: {
            gt: new Date("1970-01-01T09:00:00.000Z"),
          },
        },
      });

      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it("should allow a booking that starts exactly when another booking ends", async () => {
      const result = await service.create("user-1", {
        ...bookingDto,
        startTime: "10:00",
        endTime: "11:00",
      });

      expect(result).toBeDefined();
      expect(tx.booking.create).toHaveBeenCalled();
    });
  });

  describe("findMyBookings", () => {
    it("should return bookings belonging to the specified user", async () => {
      const bookings = [
        { id: "booking-1", userId: "user-1" },
        { id: "booking-2", userId: "user-1" },
      ];

      prisma.booking.findMany.mockResolvedValue(bookings);

      const result = await service.findMyBookings("user-1");

      expect(result).toEqual(bookings);
      expect(prisma.booking.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        include: { space: true },
        orderBy: { date: "asc" },
      });
    });
  });


  describe("findCalendarBookings", () => {
    const calendarBookings = [
      {
        id: "booking-1",
        date: new Date("2026-12-14T00:00:00.000Z"),
        startTime: new Date("1970-01-01T09:00:00.000Z"),
        endTime: new Date("1970-01-01T10:00:00.000Z"),
        status: BookingStatus.CONFIRMED,
        space: {
          id: bookingDto.spaceId,
          name: "Study Room A",
          location: "First Floor",
          capacity: 6,
        },
      },
    ];

    it("should return confirmed bookings within the requested date range", async () => {
      prisma.booking.findMany.mockResolvedValue(calendarBookings);

      const result = await service.findCalendarBookings(
        "2026-12-14",
        "2026-12-20",
      );

      expect(result).toEqual(calendarBookings);

      expect(prisma.booking.findMany).toHaveBeenCalledWith({
        where: {
          date: {
            gte: new Date("2026-12-14T00:00:00.000Z"),
            lt: new Date("2026-12-21T00:00:00.000Z"),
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
          { date: "asc" },
          { startTime: "asc" },
        ],
      });
    });

    it("should return an empty array when no confirmed bookings exist", async () => {
      prisma.booking.findMany.mockResolvedValue([]);

      const result = await service.findCalendarBookings(
        "2026-12-14",
        "2026-12-20",
      );

      expect(result).toEqual([]);
    });

    it("should exclude cancelled bookings through the database query", async () => {
      prisma.booking.findMany.mockResolvedValue([]);

      await service.findCalendarBookings(
        "2026-12-14",
        "2026-12-20",
      );

      expect(prisma.booking.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: BookingStatus.CONFIRMED,
          }),
        }),
      );
    });
  });

});
