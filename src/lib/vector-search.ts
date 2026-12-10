import "server-only";

import { db } from "@/prisma/db";
import { param } from "@prisma/orm-postgres/relational-core/expression";

const VECTOR_DIM = 256;

/**
 * Deterministic 256-dim L2-normalized feature-hashing embedding over words +
 * character trigrams. Captures both exact terms and fuzzy/partial matches
 * across English & Indonesian titles, descriptions, and metadata without
 * requiring an external embedding API key.
 */
export function embedText(input: string): number[] {
  const vec = new Float64Array(VECTOR_DIM);
  const normalized = input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return Array.from(vec);

  const addFeature = (feat: string, weight: number) => {
    let h = 2166136261;
    for (let i = 0; i < feat.length; i++) {
      h ^= feat.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = (h >>> 0) % VECTOR_DIM;
    const sign = (h & 1) === 0 ? 1 : -1;
    vec[idx] += sign * weight;
  };

  const tokens = normalized.split(" ");
  for (const tok of tokens) {
    if (!tok) continue;
    addFeature(`w:${tok}`, 2.0);
    if (tok.length >= 3) {
      for (let i = 0; i <= tok.length - 3; i++) {
        addFeature(`g:${tok.slice(i, i + 3)}`, 1.0);
      }
    }
  }

  let norm = 0;
  for (let i = 0; i < VECTOR_DIM; i++) norm += vec[i]! * vec[i]!;
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < VECTOR_DIM; i++) vec[i] = vec[i]! / norm;
  }

  return Array.from(vec);
}

export function toPgVectorLiteral(vec: number[]): string {
  return `[${vec.map((n) => Number(n.toFixed(6))).join(",")}]`;
}

let schemaReadyPromise: Promise<boolean> | null = null;

/**
 * Ensure `pgvector` extension and `Product."searchEmbedding"` column exist,
 * and backfill any active products missing an embedding.
 */
export async function ensurePgVectorReady(): Promise<boolean> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      try {
        await db.query(db.raw.sql`CREATE EXTENSION IF NOT EXISTS vector`.returnsRow({}).build());
        await db.query(
          db.raw
            .sql`ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "searchEmbedding" vector(256)`
            .returnsRow({})
            .build(),
        );

        const missing = await db.query(
          db.raw
            .sql`
              SELECT
                p.id,
                p.title,
                p."titleId",
                p.description,
                p."descriptionId",
                p.ribbon,
                p."ribbonId",
                p."durationLabel",
                p.vendor,
                p.included::text AS "includedText",
                p.requirements::text AS "requirementsText",
                p.specs::text AS "specsText",
                sl.label AS "lineLabel",
                st.name AS "typeName",
                a.name AS "airportName",
                a.city AS "airportCity",
                a."iataCode" AS "iataCode",
                d.name AS "destName"
              FROM "Product" p
              LEFT JOIN "ServiceLine" sl ON sl.id = p."lineId"
              LEFT JOIN "ServiceType" st ON st.id = p."serviceTypeId"
              LEFT JOIN "Airport" a ON a.id = p."airportId"
              LEFT JOIN "Airport" d ON d.id = p."destinationId"
              WHERE p."searchEmbedding" IS NULL
            `
            .returnsRow({
              id: "pg/text@1",
              title: "pg/text@1",
              titleId: "pg/text@1",
              description: "pg/text@1",
              descriptionId: "pg/text@1",
              ribbon: "pg/text@1",
              ribbonId: "pg/text@1",
              durationLabel: "pg/text@1",
              vendor: "pg/text@1",
              includedText: "pg/text@1",
              requirementsText: "pg/text@1",
              specsText: "pg/text@1",
              lineLabel: "pg/text@1",
              typeName: "pg/text@1",
              airportName: "pg/text@1",
              airportCity: "pg/text@1",
              iataCode: "pg/text@1",
              destName: "pg/text@1",
            })
            .build(),
        );

        for (const row of missing) {
          const doc = [
            row.title,
            row.titleId,
            row.description,
            row.descriptionId,
            row.ribbon,
            row.ribbonId,
            row.durationLabel,
            row.vendor,
            row.lineLabel,
            row.typeName,
            row.airportName,
            row.airportCity,
            row.iataCode,
            row.destName,
            row.includedText,
            row.requirementsText,
            row.specsText,
          ]
            .filter(Boolean)
            .join(" ");

          const vecLiteral = toPgVectorLiteral(embedText(doc));
          const id = String(row.id);
          await db.query(
            db.raw
              .sql`UPDATE "Product" SET "searchEmbedding" = ${param(vecLiteral, { codecId: "pg/text@1" })}::vector WHERE id = ${param(id, { codecId: "pg/text@1" })}`
              .returnsRow({})
              .build(),
          );
        }
        return true;
      } catch (err) {
        console.warn("[pgvector] setup/backfill skipped, using fallback:", err);
        return false;
      }
    })();
  }
  return schemaReadyPromise;
}
