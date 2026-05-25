"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function intValue(formData: FormData, key: string) {
  return Number.parseInt(String(formData.get(key) ?? "0"), 10);
}

export async function createProduct(formData: FormData) {
  const user = await requireRole(["ADMIN", "MANAGER"]);
  const name = text(formData, "name");
  const sku = text(formData, "sku").toUpperCase();
  const barcode = text(formData, "barcode");
  const category = text(formData, "category");
  const brand = text(formData, "brand");
  const supplier = text(formData, "supplier");
  const quantity = intValue(formData, "quantity");
  const reorderAt = intValue(formData, "reorderAt");
  const costPrice = Number.parseFloat(String(formData.get("costPrice") ?? "0"));
  const sellingPrice = Number.parseFloat(String(formData.get("sellingPrice") ?? "0"));
  const expiryDate = text(formData, "expiryDate");
  const imageUrl = text(formData, "imageUrl");

  if (!name || !sku || !category || quantity < 0 || reorderAt < 0 || costPrice < 0 || sellingPrice < 0) {
    redirect("/dashboard?error=product");
  }

  const product = await prisma.product.create({
    data: {
      name,
      sku,
      barcode: barcode || null,
      quantity,
      reorderAt,
      costPrice,
      sellingPrice,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      imageUrl: imageUrl || null,
      category: {
        connectOrCreate: {
          where: { name: category },
          create: { name: category },
        },
      },
      brand: brand
        ? {
            connectOrCreate: {
              where: { name: brand },
              create: { name: brand },
            },
          }
        : undefined,
      supplier: supplier
        ? {
            connectOrCreate: {
              where: { name: supplier },
              create: { name: supplier },
            },
          }
        : undefined,
      owner: {
        connect: { id: user.id },
      },
    },
    select: { id: true },
  });

  await prisma.$transaction([
    prisma.stockMovement.create({
      data: {
        type: "CREATED",
        quantity,
        note: "Initial stock",
        productId: product.id,
        userId: user.id,
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "PRODUCT_CREATED",
        entity: "Product",
        entityId: product.id,
        detail: `${name} (${sku}) created with ${quantity} units`,
        userId: user.id,
      },
    }),
  ]);

  revalidatePath("/dashboard");
}

export async function updateStock(productId: string, formData: FormData) {
  const user = await requireUser();
  const quantity = intValue(formData, "quantity");
  const note = text(formData, "note");

  if (quantity < 0) {
    redirect("/dashboard?error=stock");
  }

  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      ownerId: user.id,
    },
    select: {
      quantity: true,
    },
  });

  if (!product) {
    redirect("/dashboard");
  }

  const delta = quantity - product.quantity;

  await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: { quantity },
    }),
    prisma.stockMovement.create({
      data: {
        type: delta > 0 ? "RESTOCK" : delta < 0 ? "SALE" : "ADJUSTMENT",
        quantity: delta,
        note: note || "Manual stock update",
        productId,
        userId: user.id,
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "STOCK_UPDATED",
        entity: "Product",
        entityId: productId,
        detail: note || `Stock changed by ${delta} units`,
        userId: user.id,
      },
    }),
  ]);

  revalidatePath("/dashboard");
}

export async function deleteProduct(productId: string) {
  const user = await requireRole(["ADMIN", "MANAGER"]);

  await prisma.$transaction([
    prisma.product.deleteMany({
      where: {
        id: productId,
        ownerId: user.id,
      },
    }),
    prisma.auditLog.create({
      data: {
        action: "PRODUCT_DELETED",
        entity: "Product",
        entityId: productId,
        detail: "Product deleted",
        userId: user.id,
      },
    }),
  ]);

  revalidatePath("/dashboard");
}
