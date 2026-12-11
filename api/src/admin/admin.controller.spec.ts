
import { Test, TestingModule } from "@nestjs/testing";

import { AdminController } from "./admin.controller";
import { BorrowRequestsService } from "../borrow-requests/borrow-requests.service";
import { BookingsService } from "../bookings/bookings.service";
import { ROLES_KEY } from "../auth/roles.decorator";

describe("AdminController", () => {
  let controller: AdminController;

  const borrowRequestsService = {
    findAllRequests: jest.fn(),
    updateStatus: jest.fn(),
  };

  const bookingsService = {
    findAllBookings: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        {
          provide: BorrowRequestsService,
          useValue: borrowRequestsService,
        },
        {
          provide: BookingsService,
          useValue: bookingsService,
        },
      ],
    }).compile();

    controller = module.get<AdminController>(AdminController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("findAllBorrowRequests", () => {
    it("should return all borrow requests", async () => {
      const requests = [
        { id: "request-1", status: "REQUESTED" },
        { id: "request-2", status: "BORROWED" },
      ];

      borrowRequestsService.findAllRequests.mockResolvedValue(requests);

      const result = await controller.findAllBorrowRequests();

      expect(borrowRequestsService.findAllRequests).toHaveBeenCalledTimes(1);
      expect(result).toEqual(requests);
    });
  });

  describe("updateBorrowRequest", () => {
    it("should delegate the request ID and DTO to the service", async () => {
      const dto = { status: "APPROVED" };
      const updatedRequest = {
        id: "request-1",
        status: "APPROVED",
      };

      borrowRequestsService.updateStatus.mockResolvedValue(updatedRequest);

      const result = await controller.updateBorrowRequest("request-1", dto);

      expect(borrowRequestsService.updateStatus).toHaveBeenCalledWith(
        "request-1",
        dto,
      );
      expect(result).toEqual(updatedRequest);
    });
  });

  describe("findAllBookings", () => {
    it("should return all study-space bookings", async () => {
      const bookings = [
        { id: "booking-1", spaceId: "space-1" },
        { id: "booking-2", spaceId: "space-2" },
      ];

      bookingsService.findAllBookings.mockResolvedValue(bookings);

      const result = await controller.findAllBookings();

      expect(bookingsService.findAllBookings).toHaveBeenCalledTimes(1);
      expect(result).toEqual(bookings);
    });
  });

  it("should restrict the controller to librarians", () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AdminController);

    expect(roles).toEqual(["LIBRARIAN"]);
  });
});
