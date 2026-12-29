import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  AvailabilityStatus,
  BathroomType,
  ContactChannel,
  FurnishingStatus,
  GenderSuitability,
  MealOption,
  ParkingOption,
  PropertyType,
  RoomType,
} from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const SL_PHONE_REGEX = /^(?:\+94|94|0)?7[0-9]{8}$|^(?:\+94|94|0)?[1-9][0-9]{8}$/;

export class CreatePropertyDto {
  @ApiProperty()
  @IsString()
  @MinLength(8)
  @MaxLength(120)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(30)
  @MaxLength(3000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description: string;

  @ApiProperty({ enum: PropertyType })
  @IsEnum(PropertyType)
  propertyType: PropertyType;

  @ApiProperty({ enum: RoomType })
  @IsEnum(RoomType)
  roomType: RoomType;

  @ApiProperty({ example: 18000 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000000)
  monthlyRentLkr: number;

  @ApiPropertyOptional({ example: 18000, nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(50000000)
  depositLkr?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(400)
  @Transform(({ value }) => (value === '' ? null : typeof value === 'string' ? value.trim() : value))
  additionalCharges?: string | null;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  locationId: string;

  @ApiProperty({ example: 'Near Kelaniya University main gate, Dalugama' })
  @IsString()
  @MinLength(4)
  @MaxLength(200)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  publicAddressNote: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(5.8)
  @Max(9.9)
  latitude?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(79.4)
  @Max(82.0)
  longitude?: number | null;

  @ApiProperty({ enum: GenderSuitability })
  @IsEnum(GenderSuitability)
  genderSuitability: GenderSuitability;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(200)
  availableRooms: number;

  @ApiProperty({ enum: BathroomType })
  @IsEnum(BathroomType)
  bathroomType: BathroomType;

  @ApiProperty({ enum: FurnishingStatus })
  @IsEnum(FurnishingStatus)
  furnishing: FurnishingStatus;

  @ApiProperty({ enum: MealOption })
  @IsEnum(MealOption)
  meals: MealOption;

  @ApiProperty({ enum: ParkingOption })
  @IsEnum(ParkingOption)
  parking: ParkingOption;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(36)
  minimumStayMonths?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  @Transform(({ value }) => (value === '' ? null : typeof value === 'string' ? value.trim() : value))
  houseRules?: string | null;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsUUID('4', { each: true })
  facilityIds?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value === '' ? undefined : typeof value === 'string' ? value.trim() : value))
  @Matches(SL_PHONE_REGEX, { message: 'Enter a valid Sri Lankan contact phone number' })
  contactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value === '' ? undefined : typeof value === 'string' ? value.trim() : value))
  @Matches(SL_PHONE_REGEX, { message: 'Enter a valid WhatsApp number' })
  whatsappNumber?: string;
}

export class UpdatePropertyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(120)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(30)
  @MaxLength(3000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiPropertyOptional({ enum: PropertyType })
  @IsOptional()
  @IsEnum(PropertyType)
  propertyType?: PropertyType;

  @ApiPropertyOptional({ enum: RoomType })
  @IsOptional()
  @IsEnum(RoomType)
  roomType?: RoomType;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000000)
  monthlyRentLkr?: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(50000000)
  depositLkr?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  @Transform(({ value }) => (value === '' ? null : typeof value === 'string' ? value.trim() : value))
  additionalCharges?: string | null;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(200)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  publicAddressNote?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(5.8)
  @Max(9.9)
  latitude?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(79.4)
  @Max(82.0)
  longitude?: number | null;

  @ApiPropertyOptional({ enum: GenderSuitability })
  @IsOptional()
  @IsEnum(GenderSuitability)
  genderSuitability?: GenderSuitability;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(200)
  availableRooms?: number;

  @ApiPropertyOptional({ enum: BathroomType })
  @IsOptional()
  @IsEnum(BathroomType)
  bathroomType?: BathroomType;

  @ApiPropertyOptional({ enum: FurnishingStatus })
  @IsOptional()
  @IsEnum(FurnishingStatus)
  furnishing?: FurnishingStatus;

  @ApiPropertyOptional({ enum: MealOption })
  @IsOptional()
  @IsEnum(MealOption)
  meals?: MealOption;

  @ApiPropertyOptional({ enum: ParkingOption })
  @IsOptional()
  @IsEnum(ParkingOption)
  parking?: ParkingOption;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(36)
  minimumStayMonths?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  @Transform(({ value }) => (value === '' ? null : typeof value === 'string' ? value.trim() : value))
  houseRules?: string | null;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsUUID('4', { each: true })
  facilityIds?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value === '' ? undefined : typeof value === 'string' ? value.trim() : value))
  @Matches(SL_PHONE_REGEX, { message: 'Enter a valid Sri Lankan contact phone number' })
  contactPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value === '' ? undefined : typeof value === 'string' ? value.trim() : value))
  @Matches(SL_PHONE_REGEX, { message: 'Enter a valid WhatsApp number' })
  whatsappNumber?: string;
}

export class UpdateAvailabilityDto {
  @ApiProperty({ enum: AvailabilityStatus })
  @IsEnum(AvailabilityStatus)
  availabilityStatus: AvailabilityStatus;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(200)
  availableRooms: number;
}

export class RecordContactEventDto {
  @ApiProperty({ enum: ContactChannel })
  @IsEnum(ContactChannel)
  channel: ContactChannel;
}
