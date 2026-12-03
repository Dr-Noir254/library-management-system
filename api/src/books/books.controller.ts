import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";

import { BooksService } from "./books.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";

import { UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/roles.decorator";

@Controller("books")
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(
    @Query("genreId") genreId?: string,
    @Query("search") search?: string,
    @Query("page") page = "1",
    @Query("limit") limit = "10",
  ) {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
      !Number.isInteger(parsedPage) ||
      !Number.isInteger(parsedLimit) ||
      parsedPage < 1 ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      throw new BadRequestException(
        "Page must be a positive integer and limit must be between 1 and 100.",
      );
    }

    return this.booksService.findAll(
      genreId,
      search,
      parsedPage,
      parsedLimit,
    );
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.booksService.findOne(id);
  }

    // Create a book - LIBRARIAN only
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("LIBRARIAN")
  @Post()
  create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto);
  }

  // Update a book - LIBRARIAN only
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("LIBRARIAN")
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateBookDto: UpdateBookDto,
  ) {
    return this.booksService.update(id, updateBookDto);
  }

  // Delete a book - LIBRARIAN only
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("LIBRARIAN")
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.booksService.remove(id);
  }

}  