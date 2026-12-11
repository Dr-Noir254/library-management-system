import {
  IsDateString,
  IsUUID,
  Matches,
} from "class-validator";

export class CreateBookingDto {
  @IsUUID("4")
  spaceId: string;

  @IsDateString()
  date: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "startTime must use HH:mm format.",
  })
  startTime: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "endTime must use HH:mm format.",
  })
  endTime: string;
}