
import { Test, TestingModule } from "@nestjs/testing";

import { BookingsController } from "./bookings.controller";
import { BookingsService } from "./bookings.service";

describe("BookingsController", () => {
  let controller: BookingsController;

  const bookingsService = {
  create: jest.fn(),
  findMyBookings: jest.fn(),
  findCalendarBookings: jest.fn(),
};

  const request = {
    user: {
      id: "user-123",
      name: "Test Patron",
      email: "patron@example.com",
      role: "PATRON",
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [
        {
          provide: BookingsService,
          useValue: bookingsService,
        },
      ],
    }).compile();

    controller = module.get<BookingsController>(BookingsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a booking using the authenticated user's ID", async () => {
      const dto = {
        spaceId: "550e8400-e29b-41d4-a716-446655440000",
        date: "2026-12-15",
        startTime: "09:00",
        endTime: "10:00",
      };

      const expectedResult = { id: "booking-1", ...dto };

      bookingsService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(request as any, dto);

      expect(result).toEqual(expectedResult);
      expect(bookingsService.create).toHaveBeenCalledWith(
        "user-123",
        dto,
      );
    });
  });

  describe("findMyBookings", () => {
    it("should retrieve bookings for the authenticated user", async () => {
      const expectedBookings = [
        { id: "booking-1", userId: "user-123" },
      ];

      bookingsService.findMyBookings.mockResolvedValue(
        expectedBookings,
      );

      const result = await controller.findMyBookings(request as any);

      expect(result).toEqual(expectedBookings);
      expect(bookingsService.findMyBookings).toHaveBeenCalledWith(
        "user-123",
      );
    });
  });


  describe("findCalendarBookings", () => {
    it("should retrieve calendar bookings for the requested date range", async () => {
      const query = {
        startDate: "2026-12-14",
        endDate: "2026-12-20",
      };

      const expectedBookings = [
        {
          id: "booking-1",
          date: new Date("2026-12-15T00:00:00.000Z"),
          status: "CONFIRMED",
          space: {
            id: "space-1",
            name: "Study Room A",
          },
        },
      ];

      bookingsService.findCalendarBookings.mockResolvedValue(
        expectedBookings,
      );

      const result = await controller.findCalendarBookings(query);

      expect(result).toEqual(expectedBookings);
      expect(
        bookingsService.findCalendarBookings,
      ).toHaveBeenCalledWith(
        "2026-12-14",
        "2026-12-20",
      );
    });
  });

});
