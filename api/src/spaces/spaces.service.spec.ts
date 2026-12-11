import { Test, TestingModule } from "@nestjs/testing";
import { PrismaService } from "../prisma/prisma.service";
import { SpacesService } from "./spaces.service";

describe("SpacesService", () => {
  let service: SpacesService;

  const mockPrismaService = {
    space: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpacesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<SpacesService>(SpacesService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should return active spaces ordered by name", async () => {
    const spaces = [
      {
        id: "space-1",
        name: "Computer Workstation",
        description: "A computer workstation.",
        location: "Computer Lab",
        capacity: 1,
        isActive: true,
      },
    ];

    mockPrismaService.space.findMany.mockResolvedValue(spaces);

    const result = await service.findAll();

    expect(result).toEqual(spaces);
    expect(mockPrismaService.space.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        location: true,
        capacity: true,
        isActive: true,
      },
    });
  });
});