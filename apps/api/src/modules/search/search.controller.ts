import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/auth.decorators';
import { SearchPropertiesDto } from './search.dto';
import { SearchService } from './search.service';

@ApiTags('Properties')
@Controller('properties')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Search and filter publicly approved accommodation listings' })
  async search(@Query() query: SearchPropertiesDto) {
    const result = await this.searchService.searchProperties(query);
    return {
      success: true,
      data: result.items,
      meta: result.meta,
    };
  }
}
