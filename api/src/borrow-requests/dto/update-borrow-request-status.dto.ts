
import {
  IsDateString,
  IsIn,
  IsOptional,
} from "class-validator";

export class UpdateBorrowRequestStatusDto {
  @IsIn([
    "APPROVED",
    "BORROWED",
    "RETURNED",
    "OVERDUE",
    "CANCELLED",
  ])
  status: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
