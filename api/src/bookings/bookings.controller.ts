
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { BookingsService } from "./bookings.service";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { CalendarQueryDto } from "./dto/calendar-query.dto";

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

@Controller("bookings")
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(request.user.id, dto);
  }

  @Get("my-bookings")
  findMyBookings(@Req() request: AuthenticatedRequest) {
    return this.bookingsService.findMyBookings(request.user.id);
  }

  @Get("calendar")
  findCalendarBookings(@Query() query: CalendarQueryDto) {
    return this.bookingsService.findCalendarBookings(
      query.startDate,
      query.endDate,
    );
  }
}
