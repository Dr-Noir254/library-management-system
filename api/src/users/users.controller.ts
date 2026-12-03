import {
  Controller,
  Get,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";

import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

@Controller("users")
export class UsersController {
  @UseGuards(JwtAuthGuard)
  @Get("profile")
  getProfile(@Req() request: AuthenticatedRequest) {
    return {
      message: "Profile retrieved successfully.",
      user: request.user,
    };
  }
}