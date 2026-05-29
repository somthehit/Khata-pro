import { db } from "@/lib/db";
import { batches, stockMovements, products } from "@/lib/db/schema";
import { and, eq, asc, gte, sql } from "drizzle-orm";

export interface COGSResult {
  totalCost: number;
  breakdown: { batchId: string; quantity: number; unitCost: number; total: number }[];
}

export class InventoryAutomation {
  /**
   * Calculate COGS using FIFO method
   * Oldest batch costs are used first
   */
  static async calculateFIFOCOGS(
    organizationId: string,
    productId: string,
    warehouseId: string,
    quantity: number,
  ): Promise<COGSResult> {
    const availableBatches = await db
      .select()
      .from(batches)
      .where(
        and(
          eq(batches.organizationId, organizationId),
          eq(batches.productId, productId),
          eq(batches.isActive, true),
          gte(batches.quantity, "0"),
        ),
      )
      .orderBy(asc(batches.createdAt)); // FIFO: oldest first

    let remaining = quantity;
    let totalCost = 0;
    const breakdown: COGSResult["breakdown"] = [];

    for (const batch of availableBatches) {
      if (remaining <= 0) break;

      const batchQty = Number(batch.quantity);
      const usedQty = Math.min(batchQty, remaining);
      const unitCost = Number(batch.costPrice) || 0;
      const cost = usedQty * unitCost;

      breakdown.push({
        batchId: batch.id,
        quantity: usedQty,
        unitCost,
        total: cost,
      });

      totalCost += cost;
      remaining -= usedQty;

      // Update batch quantity
      await db
        .update(batches)
        .set({ quantity: (batchQty - usedQty).toString() })
        .where(eq(batches.id, batch.id));
    }

    return { totalCost, breakdown };
  }

  /**
   * Calculate COGS using Weighted Average method
   */
  static async calculateWeightedAverageCOGS(
    organizationId: string,
    productId: string,
    quantity: number,
  ): Promise<COGSResult> {
    const result = await db
      .select({
        totalQty: sql<number>`COALESCE(SUM(CAST(quantity AS NUMERIC)), 0)`,
        totalValue: sql<number>`COALESCE(SUM(CAST(quantity AS NUMERIC) * CAST(cost_price AS NUMERIC)), 0)`,
      })
      .from(batches)
      .where(
        and(
          eq(batches.organizationId, organizationId),
          eq(batches.productId, productId),
          eq(batches.isActive, true),
        ),
      );

    const { totalQty, totalValue } = result[0] || { totalQty: 0, totalValue: 0 };
    const avgCost = totalQty > 0 ? totalValue / totalQty : 0;
    const totalCost = Math.round(quantity * avgCost * 100) / 100;

    return {
      totalCost,
      breakdown: [{ batchId: "average", quantity, unitCost: avgCost, total: totalCost }],
    };
  }

  /**
   * Record a stock movement and update product stock
   */
  static async recordStockMovement(params: {
    organizationId: string;
    productId: string;
    warehouseId: string;
    movementType: string;
    quantity: number;
    unitCost?: number;
    totalCost?: number;
    referenceType?: string;
    referenceId?: string;
    batchId?: string;
    notes?: string;
    createdById: string;
  }) {
    const [movement] = await db
      .insert(stockMovements)
      .values({
        organizationId: params.organizationId,
        productId: params.productId,
        warehouseId: params.warehouseId,
        movementType: params.movementType,
        quantity: params.quantity.toString(),
        unitCost: params.unitCost?.toString(),
        totalCost: params.totalCost?.toString(),
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        batchId: params.batchId,
        notes: params.notes,
        createdById: params.createdById,
      })
      .returning({ id: stockMovements.id });

    return movement;
  }

  /**
   * Get current stock level for a product in a warehouse
   */
  static async getStockLevel(
    organizationId: string,
    productId: string,
    warehouseId: string,
  ): Promise<number> {
    const result = await db
      .select({
        stock: sql<number>`
          COALESCE(SUM(
            CASE
              WHEN movement_type IN ('receipt', 'transfer_in', 'return', 'adjustment_inc')
              THEN CAST(quantity AS NUMERIC)
              ELSE -CAST(quantity AS NUMERIC)
            END
          ), 0)
        `,
      })
      .from(stockMovements)
      .where(
        and(
          eq(stockMovements.organizationId, organizationId),
          eq(stockMovements.productId, productId),
          eq(stockMovements.warehouseId, warehouseId),
        ),
      );

    return Number(result[0]?.stock) || 0;
  }

  /**
   * Check if product needs reorder
   */
  static async checkReorderStatus(
    organizationId: string,
    productId: string,
    warehouseId: string,
  ): Promise<{ needsReorder: boolean; currentStock: number; reorderLevel: number }> {
    const product = await db
      .select({
        reorderLevel: products.reorderLevel,
        reorderQuantity: products.reorderQuantity,
      })
      .from(products)
      .where(
        and(eq(products.id, productId), eq(products.organizationId, organizationId)),
      )
      .then((r) => r[0]);

    const currentStock = await this.getStockLevel(organizationId, productId, warehouseId);
    const reorderLevel = Number(product?.reorderLevel) || 0;

    return {
      needsReorder: currentStock <= reorderLevel,
      currentStock,
      reorderLevel,
    };
  }
}
