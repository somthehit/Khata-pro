import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as auth from "./schema/auth";
import * as organization from "./schema/organization";
import * as accounting from "./schema/accounting";
import * as invoice from "./schema/invoice";
import * as purchase from "./schema/purchase";
import * as tax from "./schema/tax";
import * as inventory from "./schema/inventory";
import * as payroll from "./schema/payroll";
import * as cooperative from "./schema/cooperative";
import * as budget from "./schema/budget";
import * as audit from "./schema/audit";
import * as assets from "./schema/assets";
import * as subscriptions from "./schema/subscriptions";

const schema = {
  ...auth,
  ...organization,
  ...accounting,
  ...invoice,
  ...purchase,
  ...tax,
  ...inventory,
  ...payroll,
  ...cooperative,
  ...budget,
  ...audit,
  ...assets,
  ...subscriptions,
};

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, { schema });
