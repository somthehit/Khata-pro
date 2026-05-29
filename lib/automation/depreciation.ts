import { db } from "@/lib/db";
import { fixedAssets, depreciationEntries } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { DEPRECIATION_POOLS } from "@/lib/constants";

export interface PoolCalculation {
  pool: string;
  openingWdv: number;
  additions: number;
  disposals: number;
  disposalWdv: number;
  depreciationRate: number;
  depreciationAmount: number;
  closingWdv: number;
}

export class DepreciationAutomation {
  /**
   * Calculate depreciation for all pools in an organization
   */
  static async calculateAllPools(
    organizationId: string,
    fiscalYearId: string,
  ): Promise<PoolCalculation[]> {
    const results: PoolCalculation[] = [];

    for (const poolCfg of DEPRECIATION_POOLS) {
      const result = await this.calculatePool(
        organizationId,
        fiscalYearId,
        poolCfg.pool,
        poolCfg.rate,
      );
      results.push(result);
    }

    return results;
  }

  /**
   * Calculate depreciation for a single pool (Declining Balance Method)
   */
  static async calculatePool(
    organizationId: string,
    fiscalYearId: string,
    pool: string,
    rate: number,
  ): Promise<PoolCalculation> {
    // Get all assets in this pool
    const assets = await db
      .select({
        currentWdv: fixedAssets.currentWdv,
        costPrice: fixedAssets.costPrice,
        purchaseDate: fixedAssets.purchaseDate,
        disposalAmount: fixedAssets.disposalAmount,
        status: fixedAssets.status,
      })
      .from(fixedAssets)
      .where(
        and(
          eq(fixedAssets.organizationId, organizationId),
          eq(fixedAssets.pool, pool),
          eq(fixedAssets.isActive, true),
        ),
      );

    // Get fiscal year start/end from first asset or config
    // For now, we calculate based on current WDV
    let totalOpeningWdv = 0;
    const totalAdditions = 0;
    let totalDisposals = 0;
    let disposalWdv = 0;

    for (const asset of assets) {
      if (asset.status === "active") {
        totalOpeningWdv += Number(asset.currentWdv);
      } else if (asset.status === "disposed" || asset.status === "sold") {
        totalDisposals += Number(asset.costPrice);
        disposalWdv += Number(asset.currentWdv);
      }
    }

    // Declining balance: Depreciation = WDV × Rate
    const wdvBeforeDep = totalOpeningWdv - disposalWdv;
    const depreciationAmount = Math.round(wdvBeforeDep * rate * 100) / 100;
    const closingWdv = Math.round((wdvBeforeDep - depreciationAmount) * 100) / 100;

    return {
      pool,
      openingWdv: totalOpeningWdv,
      additions: totalAdditions,
      disposals: totalDisposals,
      disposalWdv,
      depreciationRate: rate,
      depreciationAmount,
      closingWdv,
    };
  }

  /**
   * Post depreciation for a pool (creates journal entry)
   */
  static async postDepreciation(
    organizationId: string,
    fiscalYearId: string,
    pool: PoolCalculation,
  ) {
    await db.insert(depreciationEntries).values({
      organizationId,
      fiscalYearId,
      pool: pool.pool,
      openingWdv: pool.openingWdv.toString(),
      additions: pool.additions.toString(),
      disposals: pool.disposals.toString(),
      disposalWdv: pool.disposalWdv.toString(),
      depreciationRate: pool.depreciationRate.toString(),
      depreciationAmount: pool.depreciationAmount.toString(),
      closingWdv: pool.closingWdv.toString(),
      isPosted: true,
    });
  }
}
