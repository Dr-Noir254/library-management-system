
import { Test, TestingModule } from "@nestjs/testing";

import { BorrowRequestsController } from "./borrow-requests.controller";
import { BorrowRequestsService } from "./borrow-requests.service";

describe("BorrowRequestsController", () => {
  let controller: BorrowRequestsController;

  const borrowRequestsService = {
    create: jest.fn(),
    findMyRequests: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BorrowRequestsController],
      providers: [
        {
          provide: BorrowRequestsService,
          useValue: borrowRequestsService,
        },
      ],
    }).compile();

    controller = module.get<BorrowRequestsController>(
      BorrowRequestsController,
    );
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create borrow requests using the authenticated user's ID", async () => {
      const request = {
        user: {
          id: "user-123",
          name: "Test Patron",
          email: "patron@example.com",
          role: "PATRON",
        },
      } as any;

      const dto = {
        bookIds: ["book-1", "book-2"],
      };

      const expectedResult = [
        { id: "request-1", bookId: "book-1" },
        { id: "request-2", bookId: "book-2" },
      ];

      borrowRequestsService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(request, dto);

      expect(borrowRequestsService.create).toHaveBeenCalledWith(
        "user-123",
        dto,
      );
      expect(result).toEqual(expectedResult);
    });
  });

  describe("findMyRequests", () => {
    it("should retrieve requests using the authenticated user's ID", async () => {
      const request = {
        user: {
          id: "user-456",
          name: "Another Patron",
          email: "another@example.com",
          role: "PATRON",
        },
      } as any;

      const expectedResult = [
        { id: "request-3", userId: "user-456" },
      ];

      borrowRequestsService.findMyRequests.mockResolvedValue(expectedResult);

      const result = await controller.findMyRequests(request);

      expect(borrowRequestsService.findMyRequests).toHaveBeenCalledWith(
        "user-456",
      );
      expect(result).toEqual(expectedResult);
    });
  });
});
