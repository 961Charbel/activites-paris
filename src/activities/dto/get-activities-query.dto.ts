import {
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class GetActivitiesQueryDto {
  @IsOptional()
  sort?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sort_dir?: 'asc' | 'desc' = 'asc';

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  pageSize?: number;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional() @IsString() start_from?: string;
  @IsOptional() @IsString() start_to?: string;
  @IsOptional() @IsString() end_from?: string;
  @IsOptional() @IsString() end_to?: string;

  @IsOptional()
  @IsString()
  fields?: string;
}
