
import { Test, TestingModule } from "@nestjs/testing";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";

import { BorrowStatus } from "../generated/prisma/enums";
import { BorrowRequestsService } from "./borrow-requests.service";
import { PrismaService } from "../prisma/prisma.service";

describe("BorrowRequestsService", () => {
  let service: BorrowRequestsService;

  const prisma = {
    book: {
      findMany: jest.fn(),
    },
    borrowRequest: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  // Transaction client used by updateStatus().
  const transactionClient = {
    borrowRequest: {
      findUnique: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    prisma.$transaction.mockImplementation((operation) => {
      if (typeof operation === "function") {
        return operation(transactionClient);
      }

      return Promise.all(operation);
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  describe("create", () => {
    const userId = "user-123";

    const books = [
      {
        id: "book-1",
        title: "Clean Code",
        author: "Robert C. Martin",
        available: true,
      },
      {
        id: "book-2",
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt",
        available: true,
      },
    ];

    it("should create borrow requests for multiple books", async () => {
      prisma.book.findMany.mockResolvedValue(books);

      prisma.borrowRequest.create
        .mockResolvedValueOnce({ id: "request-1", bookId: "book-1" })
        .mockResolvedValueOnce({ id: "request-2", bookId: "book-2" });

      const result = await service.create(userId, {
        bookIds: ["book-1", "book-2"],
      });

      expect(prisma.book.findMany).toHaveBeenCalledWith({
        where: {
          id: { in: ["book-1", "book-2"] },
        },
      });

      expect(prisma.borrowRequest.create).toHaveBeenCalledTimes(2);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(2);
    });

    it("should reject duplicate book IDs", async () => {
      await expect(
        service.create(userId, {
          bookIds: ["book-1", "book-1"],
        }),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.book.findMany).not.toHaveBeenCalled();
    });

    it("should reject requests containing nonexistent books", async () => {
      prisma.book.findMany.mockResolvedValue([books[0]]);

      await expect(
        service.create(userId, {
          bookIds: ["book-1", "book-2"],
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.borrowRequest.create).not.toHaveBeenCalled();
    });

    it("should reject unavailable books", async () => {
      prisma.book.findMany.mockResolvedValue([
        {
          ...books[0],
          available: false,
        },
      ]);

      await expect(
        service.create(userId, {
          bookIds: ["book-1"],
        }),
      ).rejects.toThrow(ConflictException);

      expect(prisma.borrowRequest.create).not.toHaveBeenCalled();
    });
  });

  describe("findMyRequests", () => {
    it("should return requests belonging to the specified user", async () => {
      const requests = [
        {
          id: "request-1",
          userId: "user-123",
          bookId: "book-1",
        },
      ];

      prisma.borrowRequest.findMany.mockResolvedValue(requests);

      const result = await service.findMyRequests("user-123");

      expect(prisma.borrowRequest.findMany).toHaveBeenCalledWith({
        where: { userId: "user-123" },
        include: { book: true },
        orderBy: { requestDate: "desc" },
      });

      expect(result).toEqual(requests);
    });
  });

  describe("updateStatus", () => {
    const requestId = "request-123";

    const baseRequest = {
      id: requestId,
      userId: "user-123",
      bookId: "book-123",
      bookTitle: "Clean Code",
      bookAuthor: "Robert C. Martin",
      status: BorrowStatus.REQUESTED,
      dueDate: null,
      returnDate: null,
      fineAmount: 0,
      book: {
        id: "book-123",
        title: "Clean Code",
        available: true,
        totalCopies: 2,
      },
    };

    it("should approve a requested borrow request", async () => {
      transactionClient.borrowRequest.findUnique.mockResolvedValue(
        baseRequest,
      );

      transactionClient.borrowRequest.update.mockResolvedValue({
        ...baseRequest,
        status: BorrowStatus.APPROVED,
      });

      const result = await service.updateStatus(requestId, {
        status: "APPROVED",
      });

      expect(transactionClient.borrowRequest.update).toHaveBeenCalledWith({
        where: { id: requestId },
        data: { status: BorrowStatus.APPROVED },
        include: { book: true },
      });

      expect(result.status).toBe(BorrowStatus.APPROVED);
    });

    it("should issue an approved book with a default 14-day due date", async () => {
      transactionClient.borrowRequest.findUnique.mockResolvedValue({
        ...baseRequest,
        status: BorrowStatus.APPROVED,
      });

      transactionClient.borrowRequest.count.mockResolvedValue(0);

      transactionClient.borrowRequest.update.mockImplementation(
        ({ data }) => ({
          ...baseRequest,
          status: data.status,
          dueDate: data.dueDate,
        }),
      );

      const result = await service.updateStatus(requestId, {
        status: "BORROWED",
      });

      expect(transactionClient.borrowRequest.count).toHaveBeenCalledWith({
        where: {
          bookId: "book-123",
          status: BorrowStatus.BORROWED,
        },
      });

      expect(result.status).toBe(BorrowStatus.BORROWED);
      expect(result.dueDate).toBeInstanceOf(Date);

      const daysUntilDue =
        (result.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24);

      expect(daysUntilDue).toBeGreaterThan(13);
      expect(daysUntilDue).toBeLessThanOrEqual(14);
    });

    it("should reject invalid status transitions", async () => {
      transactionClient.borrowRequest.findUnique.mockResolvedValue(
        baseRequest,
      );

      await expect(
        service.updateStatus(requestId, {
          status: "RETURNED",
        }),
      ).rejects.toThrow(BadRequestException);

      expect(transactionClient.borrowRequest.update).not.toHaveBeenCalled();
    });

    it("should calculate a fine when returning a late book", async () => {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() - 3);

      transactionClient.borrowRequest.findUnique.mockResolvedValue({
        ...baseRequest,
        status: BorrowStatus.BORROWED,
        dueDate,
      });

      transactionClient.borrowRequest.update.mockImplementation(
        ({ data }) => ({
          ...baseRequest,
          ...data,
        }),
      );

      const result = await service.updateStatus(requestId, {
        status: "RETURNED",
      });

      expect(result.status).toBe(BorrowStatus.RETURNED);
      expect(result.returnDate).toBeInstanceOf(Date);
      expect(result.fineAmount).toBe(30);
    });

    it("should reject marking a book overdue before its due date", async () => {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 2);

      transactionClient.borrowRequest.findUnique.mockResolvedValue({
        ...baseRequest,
        status: BorrowStatus.BORROWED,
        dueDate,
      });

      await expect(
        service.updateStatus(requestId, {
          status: "OVERDUE",
        }),
      ).rejects.toThrow(BadRequestException);

      expect(transactionClient.borrowRequest.update).not.toHaveBeenCalled();
    });

    it("should reject issuing a book when all copies are borrowed", async () => {
      transactionClient.borrowRequest.findUnique.mockResolvedValue({
        ...baseRequest,
        status: BorrowStatus.APPROVED,
        book: {
          ...baseRequest.book,
          totalCopies: 2,
        },
      });

      transactionClient.borrowRequest.count.mockResolvedValue(2);

      await expect(
        service.updateStatus(requestId, {
          status: "BORROWED",
        }),
      ).rejects.toThrow(ConflictException);

      expect(transactionClient.borrowRequest.update).not.toHaveBeenCalled();
    });

    it("should return NotFoundException for a nonexistent request", async () => {
      transactionClient.borrowRequest.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus(requestId, {
          status: "APPROVED",
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
