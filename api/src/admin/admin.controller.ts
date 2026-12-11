
import {
  Controller,
  Get,
  Param,
  Patch,
  Body,
  UseGuards,
} from "@nestjs/common";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/roles.decorator";

import { BorrowRequestsService } from "../borrow-requests/borrow-requests.service";
import { UpdateBorrowRequestStatusDto } from "../borrow-requests/dto/update-borrow-request-status.dto";
import { BookingsService } from "../bookings/bookings.service";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("LIBRARIAN")
export class AdminController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
    private readonly bookingsService: BookingsService,
  ) {}

  @Get("borrow-requests")
  findAllBorrowRequests() {
    return this.borrowRequestsService.findAllRequests();
  }

  @Patch("borrow-requests/:id")
  updateBorrowRequest(
    @Param("id") id: string,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  @Get("bookings")
  findAllBookings() {
    return this.bookingsService.findAllBookings();
  }
}
