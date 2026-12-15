import { randomBytes } from 'node:crypto'
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * The jury page's body becomes titled sections (`page-text` → `jury.sections`), so the page
 * can lay each one out as a row. Besides the table, this moves the copy over: each locale's
 * `jury_body` is split at its headings, and every heading becomes a section's title with the
 * content up to the next heading as its text. `jury_body` itself stays, for the code on
 * `main` that still reads it.
 */

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }
type EditorState = { root: LexicalNode & Record<string, unknown> }

const textOf = (node: LexicalNode): string =>
  typeof node.text === 'string' ? node.text : (node.children ?? []).map(textOf).join('')

/**
 * Split an editor state at its headings: `[{ title, text }]`, `text` an editor state of the
 * nodes between one heading and the next. Content before the first heading has no title to
 * go under and is dropped; a heading with nothing under it is dropped too.
 */
export function splitAtHeadings(state: EditorState): { title: string; text: EditorState }[] {
  const out: { title: string; children: LexicalNode[] }[] = []
  for (const node of state.root.children ?? []) {
    if (node.type === 'heading') out.push({ title: textOf(node).trim(), children: [] })
    else if (out.length > 0) out[out.length - 1].children.push(node)
  }
  return out
    .filter((s) => s.title && s.children.length > 0)
    .map(({ title, children }) => ({ title, text: { root: { ...state.root, children } } }))
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_text_jury_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" jsonb NOT NULL
  );

  ALTER TABLE "page_text_jury_sections" ADD CONSTRAINT "page_text_jury_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "page_text_jury_sections_order_idx" ON "page_text_jury_sections" USING btree ("_order");
  CREATE INDEX "page_text_jury_sections_parent_id_idx" ON "page_text_jury_sections" USING btree ("_parent_id");
  CREATE INDEX "page_text_jury_sections_locale_idx" ON "page_text_jury_sections" USING btree ("_locale");`)

  const { rows } = await db.execute(sql`
    SELECT "_parent_id" AS parent, "_locale" AS locale, "jury_body" AS body
    FROM "page_text_locales" WHERE "jury_body" IS NOT NULL`)
  for (const row of rows as { parent: number; locale: string; body: EditorState | null }[]) {
    if (!row.body?.root) continue
    const sections = splitAtHeadings(row.body)
    for (const [i, section] of sections.entries()) {
      await db.execute(sql`
        INSERT INTO "page_text_jury_sections" ("_order", "_parent_id", "_locale", "id", "title", "text")
        VALUES (${i + 1}, ${row.parent}, ${row.locale}::"_locales", ${randomBytes(12).toString('hex')},
                ${section.title}, ${JSON.stringify(section.text)}::jsonb)`)
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_text_jury_sections" CASCADE;`)
}
