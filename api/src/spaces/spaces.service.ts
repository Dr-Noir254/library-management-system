
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.space.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        description: true,
        location: true,
        capacity: true,
        isActive: true,
      },
    });
  }
}
