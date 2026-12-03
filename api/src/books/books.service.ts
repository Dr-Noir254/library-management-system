import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createBookDto: CreateBookDto) {
    const { publishedAt, ...bookData } = createBookDto;

    try {
      return await this.prisma.book.create({
        data: {
          ...bookData,
          publishedAt: publishedAt ? new Date(publishedAt) : null,
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async findAll(
    genreId?: string,
    search?: string,
    page = 1,
    limit = 10,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      ...(genreId ? { genreId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { author: { contains: search, mode: "insensitive" as const } },
              { isbn: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [books, total] = await Promise.all([
  this.prisma.book.findMany({
    where,
    skip,
    take: limit,
    include: { genre: true },
    orderBy: { title: "asc" },
  }),
  this.prisma.book.count({ where }),
]);

    return {
      data: books,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found.`);
    }

    return book;
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    const { publishedAt, ...bookData } = updateBookDto;

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          ...bookData,
          ...(publishedAt !== undefined
            ? { publishedAt: publishedAt ? new Date(publishedAt) : null }
            : {}),
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.book.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private handlePrismaError(error: unknown): never {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error
    ) {
      if (error.code === "P2002") {
        throw new ConflictException(
          "A book with this ISBN already exists.",
        );
      }

      if (error.code === "P2003") {
        throw new ConflictException(
          "This operation violates a related record constraint.",
        );
      }

      if (error.code === "P2025") {
        throw new NotFoundException("Book not found.");
      }
    }

    throw error;
  }
}