import { Test, TestingModule } from "@nestjs/testing";
import { SpacesController } from "./spaces.controller";
import { SpacesService } from "./spaces.service";

describe("SpacesController", () => {
  let controller: SpacesController;

  const mockSpacesService = {
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SpacesController],
      providers: [
        {
          provide: SpacesService,
          useValue: mockSpacesService,
        },
      ],
    }).compile();

    controller = module.get<SpacesController>(SpacesController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  it("should return all active spaces from the service", async () => {
    const spaces = [
      {
        id: "space-1",
        name: "Individual Study Desk",
        description: "A quiet desk.",
        location: "Reading Hall",
        capacity: 1,
        isActive: true,
      },
    ];

    mockSpacesService.findAll.mockResolvedValue(spaces);

    await expect(controller.findAll()).resolves.toEqual(spaces);
    expect(mockSpacesService.findAll).toHaveBeenCalledTimes(1);
  });
});