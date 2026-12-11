import {
  ArrayNotEmpty,
  IsArray,
  IsUUID,
} from "class-validator";

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID("4", { each: true })
  bookIds: string[];
}