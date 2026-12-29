import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { IMAGE_CONSTRAINTS } from '@bodifind/contracts';

export class ConfirmImageDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  publicId: string;

  @ApiProperty()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(500)
  secureUrl: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  width: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  height: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(IMAGE_CONSTRAINTS.MAX_FILE_SIZE_BYTES)
  bytes: number;

  @ApiProperty({ enum: ['jpg', 'jpeg', 'png', 'webp'] })
  @IsIn(['jpg', 'jpeg', 'png', 'webp'])
  format: 'jpg' | 'jpeg' | 'png' | 'webp';

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCover?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  altText?: string;
}

export class ReorderImagesDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY)
  @IsUUID('4', { each: true })
  orderedImageIds: string[];

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  coverImageId?: string;
}
