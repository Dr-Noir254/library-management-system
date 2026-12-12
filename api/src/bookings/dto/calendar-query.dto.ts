
import {
  IsDateString,
  IsNotEmpty,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  Matches,
} from "class-validator";

@ValidatorConstraint({ name: "validDateRange", async: false })
class ValidDateRange implements ValidatorConstraintInterface {
  validate(endDate: string, args: ValidationArguments) {
    const object = args.object as CalendarQueryDto;
    const start = new Date(`${object.startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T00:00:00.000Z`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return false;
    }

    const differenceInDays =
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);

    return differenceInDays >= 0 && differenceInDays <= 6;
  }

  defaultMessage() {
    return "The end date must be on or after the start date, and the range cannot exceed seven days.";
  }
}

export class CalendarQueryDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString()
  @IsNotEmpty()
  @Validate(ValidDateRange)
  endDate: string;
}
