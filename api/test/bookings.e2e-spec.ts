
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import request from "supertest";

// Prevent the controller's service import from loading Prisma.
jest.mock("../src/bookings/bookings.service", () => ({
  BookingsService: class BookingsService {},
}));

import { BookingsController } from "../src/bookings/bookings.controller";
import { BookingsService } from "../src/bookings/bookings.service";
import { JwtAuthGuard } from "../src/auth/guards/jwt-auth.guard";
import { JwtStrategy } from "../src/auth/strategies/jwt.strategy";

describe("Bookings Calendar (e2e)", () => {
  let app: INestApplication;
  let jwtToken: string;

  const bookingsService = {
    findCalendarBookings: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        PassportModule,
        JwtModule.register({
          secret: process.env.JWT_SECRET,
        }),
      ],
      controllers: [BookingsController],
      providers: [
        JwtStrategy,
        JwtAuthGuard,
        {
          provide: BookingsService,
          useValue: bookingsService,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();

    const jwtService = app.get(JwtService);

    jwtToken = await jwtService.signAsync({
      sub: "test-user-123",
      name: "Test Patron",
      email: "patron@example.com",
      role: "PATRON",
    });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /bookings/calendar", () => {
    it("should reject requests without authentication", async () => {
      await request(app.getHttpServer())
        .get("/bookings/calendar")
        .query({
          startDate: "2026-12-14",
          endDate: "2026-12-20",
        })
        .expect(401);
    });

    it("should return calendar bookings for an authenticated user", async () => {
      const expectedBookings = [
        {
          id: "booking-1",
          date: "2026-12-15T00:00:00.000Z",
          status: "CONFIRMED",
          space: {
            id: "space-1",
            name: "Study Room A",
            location: "First Floor",
            capacity: 6,
          },
        },
      ];

      bookingsService.findCalendarBookings.mockResolvedValue(
        expectedBookings,
      );

      const response = await request(app.getHttpServer())
        .get("/bookings/calendar")
        .set("Authorization", `Bearer ${jwtToken}`)
        .query({
          startDate: "2026-12-14",
          endDate: "2026-12-20",
        })
        .expect(200);

      expect(response.body).toEqual(expectedBookings);
      expect(bookingsService.findCalendarBookings).toHaveBeenCalledWith(
        "2026-12-14",
        "2026-12-20",
      );
    });

    it("should reject invalid date formats", async () => {
      await request(app.getHttpServer())
        .get("/bookings/calendar")
        .set("Authorization", `Bearer ${jwtToken}`)
        .query({
          startDate: "14-12-2026",
          endDate: "2026-12-20",
        })
        .expect(400);
    });

    it("should reject date ranges longer than seven days", async () => {
      await request(app.getHttpServer())
        .get("/bookings/calendar")
        .set("Authorization", `Bearer ${jwtToken}`)
        .query({
          startDate: "2026-12-14",
          endDate: "2026-12-21",
        })
        .expect(400);
    });

    it("should reject an end date before the start date", async () => {
      await request(app.getHttpServer())
        .get("/bookings/calendar")
        .set("Authorization", `Bearer ${jwtToken}`)
        .query({
          startDate: "2026-12-20",
          endDate: "2026-12-14",
        })
        .expect(400);
    });
  });
});
