import { Body, Controller, Delete, Get, Headers, Param, Post, Put, UnauthorizedException } from '@nestjs/common';

export interface MarketplaceProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  vendor: string;
  packaging: string;
  stock: number;
  image: string;
  badge: string;
}

const LIVE_CATALOG: MarketplaceProduct[] = [];
const LIVE_ORDERS: any[] = [];

@Controller('api/v1/catalog')
export class CatalogController {
  @Get('health')
  health() {
    return { status: 'healthy', service: 'M-Store Enterprise API', timestamp: new Date().toISOString(), liveCustomProducts: LIVE_CATALOG.length, liveOrders: LIVE_ORDERS.length };
  }

  @Get('products')
  getProducts() {
    return { count: LIVE_CATALOG.length, products: LIVE_CATALOG };
  }

  @Post('products')
  addProduct(@Headers('x-admin-pin') pin: string, @Body() body: MarketplaceProduct) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const item: MarketplaceProduct = { ...body, id: body.id || `MS-${Date.now().toString().slice(-4)}` };
    const idx = LIVE_CATALOG.findIndex((p) => p.id === item.id);
    if (idx >= 0) LIVE_CATALOG[idx] = item;
    else LIVE_CATALOG.unshift(item);
    return { status: 'saved', product: item };
  }

  @Put('products/:id')
  updateProduct(@Headers('x-admin-pin') pin: string, @Param('id') id: string, @Body() body: Partial<MarketplaceProduct>) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const idx = LIVE_CATALOG.findIndex((p) => p.id === id);
    if (idx >= 0) {
      LIVE_CATALOG[idx] = { ...LIVE_CATALOG[idx], ...body };
      return { status: 'updated', product: LIVE_CATALOG[idx] };
    }
    const created = { ...(body as MarketplaceProduct), id };
    LIVE_CATALOG.unshift(created);
    return { status: 'created', product: created };
  }

  @Delete('products/:id')
  deleteProduct(@Headers('x-admin-pin') pin: string, @Param('id') id: string) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const idx = LIVE_CATALOG.findIndex((p) => p.id === id);
    if (idx >= 0) LIVE_CATALOG.splice(idx, 1);
    return { status: 'deleted', id };
  }

  @Post('orders')
  createOrder(@Body() order: any) {
    const record = { ...order, serverConfirmedAt: new Date().toISOString(), escrowStatus: 'HELD_IN_ESCROW' };
    LIVE_ORDERS.unshift(record);
    return { status: 'confirmed', order: record };
  }

  @Get('orders')
  getOrders() {
    return { count: LIVE_ORDERS.length, orders: LIVE_ORDERS };
  }
  @Put('orders/:orderId/status')
  updateOrderStatus(@Headers('x-admin-pin') pin: string, @Param('orderId') orderId: string, @Body() body: { escrowStatus: string }) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const idx = LIVE_ORDERS.findIndex((o) => o.orderId === orderId);
    if (idx >= 0) {
      LIVE_ORDERS[idx] = { ...LIVE_ORDERS[idx], escrowStatus: body.escrowStatus, updatedAt: new Date().toISOString() };
      return { status: 'updated', order: LIVE_ORDERS[idx] };
    }
    return { status: 'not_found', orderId };
  }
}