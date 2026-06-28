import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import type { CreateAccountListingBody, ReviewAccountListingBody } from './accounts.dto';
import { AccountsService } from './accounts.service';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get('summary')
  getSummary() {
    return this.accountsService.getSummary();
  }

  @Get('listings')
  listListings(@Query('status') status?: string) {
    return this.accountsService.listListings(status);
  }

  @Post('listings')
  createListing(@Body() body: CreateAccountListingBody) {
    return this.accountsService.createListing(body);
  }

  @Patch('listings/:id/review')
  reviewListing(@Param('id', ParseIntPipe) id: number, @Body() body: ReviewAccountListingBody) {
    return this.accountsService.reviewListing(id, body);
  }
}
