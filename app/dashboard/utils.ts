import { prisma } from '@/lib/prisma';

export async function getDashboardStats(userId?: string) {
  const whereClause = userId ? { ownerId: userId } : undefined;

  const [
    totalProducts,
    lowStockProducts,
    expiringProducts,
    totalCategories,
    totalBrands,
  ] = await Promise.all([
    prisma.product.count({ where: whereClause }),
    prisma.product.count({
      where: {
        ...whereClause,
        quantity: { lte: 5 }, // Products with quantity <= reorderAt
      },
    }),
    prisma.product.count({
      where: {
        ...whereClause,
        expiryDate: {
          lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          gte: new Date(),
        },
      },
    }),
    prisma.category.count(),
    prisma.brand.count(),
  ]);

  return {
    totalProducts,
    lowStockProducts,
    expiringProducts,
    totalCategories,
    totalBrands,
  };
}

export async function getSalesStats(userId?: string) {
  const whereClause = userId ? { cashierId: userId } : undefined;

  const sales = await prisma.sale.findMany({
    where: whereClause,
    select: {
      id: true,
      subtotal: true,
      tax: true,
      total: true,
      discount: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total), 0);
  const totalSales = sales.length;
  const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

  return {
    totalRevenue,
    totalSales,
    averageOrderValue,
    recentSales: sales,
  };
}

export async function getPurchaseStats() {
  const purchases = await prisma.purchase.findMany({
    select: {
      id: true,
      total: true,
      receivedAt: true,
      createdAt: true,
      supplier: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const totalSpent = purchases.reduce((sum, p) => sum + Number(p.total), 0);
  const pendingPurchases = purchases.filter((p) => !p.receivedAt).length;

  return {
    totalSpent,
    totalPurchases: purchases.length,
    pendingPurchases,
    recentPurchases: purchases,
  };
}

export async function getStockMovementStats(userId?: string) {
  const whereClause = userId ? { userId } : undefined;

  const movements = await prisma.stockMovement.findMany({
    where: whereClause,
    select: {
      id: true,
      type: true,
      quantity: true,
      createdAt: true,
      product: { select: { name: true, sku: true } },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  const movementsByType = {
    created: movements.filter((m) => m.type === 'CREATED').length,
    sale: movements.filter((m) => m.type === 'SALE').length,
    restock: movements.filter((m) => m.type === 'RESTOCK').length,
    adjustment: movements.filter((m) => m.type === 'ADJUSTMENT').length,
    damaged: movements.filter((m) => m.type === 'DAMAGED').length,
    removed: movements.filter((m) => m.type === 'REMOVED').length,
    transfer: movements.filter((m) => m.type === 'TRANSFER').length,
  };

  return {
    recentMovements: movements,
    movementsByType,
  };
}

export async function getUserStats() {
  const [admins, managers, staff, storekeeperCount] = await Promise.all([
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.user.count({ where: { role: 'MANAGER' } }),
    prisma.user.count({ where: { role: 'STAFF' } }),
    prisma.user.count({ where: { role: 'STOREKEEPER' } }),
  ]);

  return {
    totalUsers: admins + managers + staff + storekeeperCount,
    admins,
    managers,
    staff,
    storekeeper: storekeeperCount,
  };
}

export async function getNotifications(userId: string) {
  return await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
}

export async function getLowStockProducts(userId?: string) {
  return await prisma.product.findMany({
    where: {
      ...(userId && { ownerId: userId }),
      quantity: { lte: 5 },
    },
    select: {
      id: true,
      name: true,
      sku: true,
      quantity: true,
      reorderAt: true,
    },
    orderBy: { quantity: 'asc' },
    take: 10,
  });
}

export async function getExpiringProducts(userId?: string) {
  return await prisma.product.findMany({
    where: {
      ...(userId && { ownerId: userId }),
      expiryDate: {
        lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        gte: new Date(),
      },
    },
    select: {
      id: true,
      name: true,
      sku: true,
      expiryDate: true,
      quantity: true,
    },
    orderBy: { expiryDate: 'asc' },
    take: 10,
  });
}

export async function getTopSellingProducts() {
  const saleItems = await prisma.saleItem.findMany({
    select: {
      quantity: true,
      total: true,
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
        },
      },
    },
  });

  const productMap = new Map<
    string,
    { id: string; name: string; sku: string; quantity: number; revenue: number }
  >();

  for (const item of saleItems) {
    const existing = productMap.get(item.product.id);

    if (existing) {
      existing.quantity += item.quantity;
      existing.revenue += Number(item.total);
      continue;
    }

    productMap.set(item.product.id, {
      id: item.product.id,
      name: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      revenue: Number(item.total),
    });
  }

  return Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
}

export async function getProductDashboardStats() {
  const [totalProducts, lowStock, expiringProducts, categories, brands, suppliers, products] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { quantity: { lte: 5 } } }),
    prisma.product.count({
      where: {
        expiryDate: {
          lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          gte: new Date(),
        },
      },
    }),
    prisma.category.count(),
    prisma.brand.count(),
    prisma.supplier.count(),
    prisma.product.findMany({
      select: {
        quantity: true,
        reorderAt: true,
        costPrice: true,
      },
    }),
  ]);

  const inventoryValue = products.reduce((sum, product) => sum + product.quantity * Number(product.costPrice), 0);
  const restockNeeded = products.filter((product) => product.quantity <= product.reorderAt).length;

  return {
    totalProducts,
    lowStock,
    expiringProducts,
    categories,
    brands,
    suppliers,
    inventoryValue,
    restockNeeded,
  };
}
