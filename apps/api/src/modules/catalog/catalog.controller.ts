import { Body, Controller, Delete, Get, Headers, Optional, Param, Post, Put, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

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

const MEMORY_CATALOG: MarketplaceProduct[] = [];
const MEMORY_ORDERS: any[] = [];

@Controller('api/v1/catalog')
export class CatalogController {
  constructor(@Optional() private readonly prisma?: PrismaService) {}

  @Get('health')
  async health() {
    let dbConnected = false;
    try {
      if (this.prisma) {
        await (this.prisma as any).$queryRaw`SELECT 1`;
        dbConnected = true;
      }
    } catch {
      dbConnected = false;
    }
    return {
      status: 'healthy',
      service: 'M-Store Enterprise API',
      database: dbConnected ? 'PostgreSQL Connected' : 'Fallback Resilient Memory',
      timestamp: new Date().toISOString(),
      liveCustomProducts: MEMORY_CATALOG.length,
      liveOrders: MEMORY_ORDERS.length,
    };
  }

  @Get('products')
  async getProducts() {
    try {
      if (this.prisma && (this.prisma as any).product) {
        const dbItems = await (this.prisma as any).product.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
        if (dbItems?.length > 0) {
          return { count: dbItems.length, source: 'postgresql', products: dbItems };
        }
      }
    } catch {}
    return { count: MEMORY_CATALOG.length, source: 'memory', products: MEMORY_CATALOG };
  }

  @Post('products')
  async addProduct(@Headers('x-admin-pin') pin: string, @Body() body: MarketplaceProduct) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const item: MarketplaceProduct = { ...body, id: body.id || `MS-${Date.now().toString().slice(-4)}` };
    const idx = MEMORY_CATALOG.findIndex((p) => p.id === item.id);
    if (idx >= 0) MEMORY_CATALOG[idx] = item;
    else MEMORY_CATALOG.unshift(item);

    try {
      if (this.prisma && (this.prisma as any).product) {
        await (this.prisma as any).product.upsert({
          where: { slug: item.id.toLowerCase() },
          update: { title: item.title, basePrice: item.price, stock: item.stock, thumbnailUrl: item.image },
          create: {
            title: item.title,
            slug: item.id.toLowerCase(),
            description: `${item.category} - ${item.packaging}`,
            basePrice: item.price,
            stock: item.stock,
            thumbnailUrl: item.image,
          },
        });
      }
    } catch {}

    return { status: 'saved', product: item };
  }

  @Put('products/:id')
  async updateProduct(@Headers('x-admin-pin') pin: string, @Param('id') id: string, @Body() body: Partial<MarketplaceProduct>) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const idx = MEMORY_CATALOG.findIndex((p) => p.id === id);
    if (idx >= 0) {
      MEMORY_CATALOG[idx] = { ...MEMORY_CATALOG[idx], ...body };
      return { status: 'updated', product: MEMORY_CATALOG[idx] };
    }
    const created = { ...(body as MarketplaceProduct), id };
    MEMORY_CATALOG.unshift(created);
    return { status: 'created', product: created };
  }

  @Delete('products/:id')
  async deleteProduct(@Headers('x-admin-pin') pin: string, @Param('id') id: string) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const idx = MEMORY_CATALOG.findIndex((p) => p.id === id);
    if (idx >= 0) MEMORY_CATALOG.splice(idx, 1);
    return { status: 'deleted', id };
  }

  @Post('orders')
  async createOrder(@Body() order: any) {
    const record = { ...order, serverConfirmedAt: new Date().toISOString(), escrowStatus: 'HELD_IN_ESCROW' };
    MEMORY_ORDERS.unshift(record);
    return { status: 'confirmed', order: record };
  }

  @Get('orders')
  async getOrders() {
    return { count: MEMORY_ORDERS.length, orders: MEMORY_ORDERS };
  }

  @Put('orders/:orderId/status')
  async updateOrderStatus(@Headers('x-admin-pin') pin: string, @Param('orderId') orderId: string, @Body() body: { escrowStatus: string }) {
    if (pin !== '2026') throw new UnauthorizedException('Invalid Security Admin PIN');
    const idx = MEMORY_ORDERS.findIndex((o) => o.orderId === orderId);
    if (idx >= 0) {
      MEMORY_ORDERS[idx] = { ...MEMORY_ORDERS[idx], escrowStatus: body.escrowStatus, updatedAt: new Date().toISOString() };
      return { status: 'updated', order: MEMORY_ORDERS[idx] };
    }
    return { status: 'not_found', orderId };
  }
}