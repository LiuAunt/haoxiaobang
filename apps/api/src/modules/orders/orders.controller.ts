import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import type { BindOrderGroupBody, CancelOrderBody, CreateOrderBody, UpdateOrderStatusBody } from './orders.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('summary')
  getSummary() {
    return this.ordersService.getSummary();
  }

  @Get()
  listOrders(@Query('status') status?: string, @Query('tenantId') tenantId?: string, @Query('ownerId') ownerId?: string) {
    return this.ordersService.listOrders({
      status,
      tenantId: tenantId ? Number(tenantId) : undefined,
      ownerId: ownerId ? Number(ownerId) : undefined,
    });
  }

  @Post()
  createOrder(@Body() body: CreateOrderBody) {
    return this.ordersService.createOrder(body);
  }

  @Patch(':id/group')
  bindGroup(@Param('id', ParseIntPipe) id: number, @Body() body: BindOrderGroupBody) {
    return this.ordersService.bindGroup(id, body);
  }

  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateOrderStatusBody) {
    return this.ordersService.updateStatus(id, body);
  }

  @Patch(':id/cancel')
  cancelOrder(@Param('id', ParseIntPipe) id: number, @Body() body: CancelOrderBody) {
    return this.ordersService.cancelOrder(id, body);
  }

  @Patch(':id/freeze')
  freezeOrder(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.freezeOrder(id);
  }

  @Patch(':id/unfreeze')
  unfreezeOrder(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.unfreezeOrder(id);
  }
}
