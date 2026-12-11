import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";

import { BorrowStatus } from "../generated/prisma/enums";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestStatusDto } from "./dto/update-borrow-request-status.dto";
import { calculateFine } from "./fine-calculator";

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const uniqueBookIds = [...new Set(dto.bookIds)];

    if (uniqueBookIds.length !== dto.bookIds.length) {
      throw new BadRequestException(
        "Duplicate book IDs are not allowed in the same request.",
      );
    }

    const books = await this.prisma.book.findMany({
      where: {
        id: { in: uniqueBookIds },
      },
    });

    if (books.length !== uniqueBookIds.length) {
      throw new NotFoundException(
        "One or more selected books could not be found.",
      );
    }

    const unavailableBooks = books.filter((book) => !book.available);

    if (unavailableBooks.length > 0) {
      throw new ConflictException(
        `The following books are unavailable: ${unavailableBooks
          .map((book) => book.title)
          .join(", ")}`,
      );
    }

    return this.prisma.$transaction(
      uniqueBookIds.map((bookId) => {
        const book = books.find((item) => item.id === bookId)!;

        return this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId: book.id,
            bookTitle: book.title,
            bookAuthor: book.author,
          },
          include: {
            book: true,
          },
        });
      }),
    );
  }

  async findMyRequests(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestDate: "desc" },
    });
  }

  async findAllRequests() {
  return this.prisma.borrowRequest.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      book: true,
    },
    orderBy: {
      requestDate: "desc",
    },
  });
}

  async updateStatus(
    requestId: string,
    dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const borrowRequest = await tx.borrowRequest.findUnique({
        where: { id: requestId },
        include: { book: true },
      });

      if (!borrowRequest) {
        throw new NotFoundException("Borrow request not found.");
      }

      const nextStatus = dto.status as BorrowStatus;
      const currentStatus = borrowRequest.status;

      const allowedTransitions: Record<string, BorrowStatus[]> = {
        REQUESTED: [BorrowStatus.APPROVED, BorrowStatus.CANCELLED],
        APPROVED: [BorrowStatus.BORROWED, BorrowStatus.CANCELLED],
        BORROWED: [BorrowStatus.RETURNED, BorrowStatus.OVERDUE],
        OVERDUE: [BorrowStatus.RETURNED],
        RETURNED: [],
        CANCELLED: [],
      };

      if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
        throw new BadRequestException(
          `Cannot change a borrow request from ${currentStatus} to ${nextStatus}.`,
        );
      }

      if (dto.dueDate && nextStatus !== BorrowStatus.BORROWED) {
        throw new BadRequestException(
          "A due date can only be provided when issuing a book.",
        );
      }

      const updateData: {
        status: BorrowStatus;
        dueDate?: Date;
        returnDate?: Date;
        fineAmount?: number;
      } = {
        status: nextStatus,
      };

      if (nextStatus === BorrowStatus.BORROWED) {
        const dueDate = dto.dueDate
          ? new Date(dto.dueDate)
          : new Date();

        if (!dto.dueDate) {
          dueDate.setDate(dueDate.getDate() + 14);
        }

        if (dueDate <= new Date()) {
          throw new BadRequestException(
            "The due date must be in the future.",
          );
        }

        const borrowedCount = await tx.borrowRequest.count({
          where: {
            bookId: borrowRequest.bookId,
            status: BorrowStatus.BORROWED,
          },
        });

        if (!borrowRequest.book.available) {
          throw new ConflictException("This book is currently unavailable.");
        }

        if (borrowedCount >= borrowRequest.book.totalCopies) {
          throw new ConflictException(
            "All copies of this book are currently borrowed.",
          );
        }

        updateData.dueDate = dueDate;
      }

      if (nextStatus === BorrowStatus.OVERDUE) {
        if (
          !borrowRequest.dueDate ||
          borrowRequest.dueDate >= new Date()
        ) {
          throw new BadRequestException(
            "A borrow request can only be marked overdue after its due date.",
          );
        }
      }

      if (nextStatus === BorrowStatus.RETURNED) {
        const returnDate = new Date();

        updateData.returnDate = returnDate;
        updateData.fineAmount = borrowRequest.dueDate
          ? calculateFine(borrowRequest.dueDate, returnDate)
          : 0;
      }

      return tx.borrowRequest.update({
        where: { id: requestId },
        data: updateData,
        include: { book: true },
      });
    });
  }
}