import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { BorrowRequestsService } from "./borrow-requests.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestStatusDto } from "./dto/update-borrow-request-status.dto";

interface AuthenticatedRequest extends Request {
  user: { id: string; name: string; email: string; role: string };
}

@Controller("borrow-requests")
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(request.user.id, dto);
  }

  @Get("my-requests")
  findMyRequests(@Req() request: AuthenticatedRequest) {
    return this.borrowRequestsService.findMyRequests(request.user.id);
  }

  @Patch(":id/status")
  @UseGuards(RolesGuard)
  @Roles("LIBRARIAN")
  updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateBorrowRequestStatusDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}