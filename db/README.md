# Database — PTB Visual Learning Platform

This folder is the single source of truth for the Supabase Postgres schema and seed data.

> **All files are run by hand in the Supabase SQL Editor** in numerical order. There is no automated migration tool yet. Treat the file numbers as a strict, append-only sequence.

---

## How to run these files (first-time setup)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Copy the **entire contents** of `01_schema.sql` and paste it into the editor.
3. Click **Run**. Wait for the green success bar.
4. Open another **New query**.
5. Copy the entire contents of `02_seed_class9_subjects.sql` and paste it.
6. Click **Run**. You should see `INSERT 0 6`.
7. (Optional) verify by running:
   ```sql
   SELECT name, name_ur, class_level, color_hex, order_index
   FROM public.subjects
   ORDER BY order_index;
   ```

Always run files **in their numerical order** and **never re-run `01_schema.sql`** on a database that already has tables — it is a fresh-DB script (uses `CREATE TABLE`, not `CREATE TABLE IF NOT EXISTS`) and will error.

---

## Promoting a user to admin

After someone signs up through the app, they are a `student` by default. To grant them admin powers (full read/write across every table via the `admin_full_access_*` policies), run this in the SQL Editor:

```sql
UPDATE public.users
SET role = 'admin'
WHERE email = 'your@email.com';
```

The change takes effect on the user's **next** authenticated request — they should refresh the page or sign out/in.

---

## Future seed file naming convention

Use a **strictly increasing integer prefix** so new files always sort after every previous one. Past 99, switch to 3-digit prefixes (`100_`, `101_`, …). Pattern:

```
NN_seed_<class>_<subject>_<chapter>_<scope>.sql
```

Examples (in the order they would likely be added):

| Filename                                       | What it seeds                                      |
| ---------------------------------------------- | -------------------------------------------------- |
| `01_schema.sql`                                | Tables, RLS, helpers, triggers, indexes            |
| `02_seed_class9_subjects.sql`                  | 6 Class 9 subjects                                 |
| `03_seed_class10_subjects.sql`                 | 6 Class 10 subjects                                |
| `04_seed_class9_math_chapters.sql`             | All chapters under Class 9 → Mathematics           |
| `05_seed_class9_math_ch1_topics.sql`           | Topics inside Class 9 → Math → Chapter 1           |
| `06_seed_class9_math_ch2_topics.sql`           | Topics inside Class 9 → Math → Chapter 2           |
| `07_seed_class9_chem_chapters.sql`             | Chapters under Class 9 → Chemistry                 |
| `08_seed_class9_chem_ch1_topics.sql`           | Topics inside Class 9 → Chemistry → Chapter 1      |

Rules:

- **Subjects before chapters before topics** — foreign keys cascade downwards.
- **One file per (class × subject × chapter)** for topics — keeps diffs reviewable.
- **Never reuse a number.** If you need to amend an old file, write a new `NN_alter_...sql` migration with the next free number.
- **Use UUID lookups, not literal IDs**, when seeding chapters/topics, e.g.:
  ```sql
  INSERT INTO public.chapters (subject_id, title, order_index)
  SELECT id, 'Real Numbers', 1
  FROM public.subjects
  WHERE name = 'Mathematics' AND class_level = 9;
  ```

---

## ⚠️ Critical warning — never drop tables

Once any table holds real content (subjects, chapters, topics, user data), **do not** run `DROP TABLE`, `DROP SCHEMA`, or any `01_schema.sql`-style re-run. It will cascade-delete everything: progress records, subscriptions, analytics, the lot.

To evolve the schema safely, only ever use:

- `ALTER TABLE ... ADD COLUMN ...` for new fields
- `ALTER TABLE ... ALTER COLUMN ...` for type/default tweaks
- `CREATE POLICY ...` / `DROP POLICY ...` for permission changes
- `CREATE INDEX CONCURRENTLY ...` for new indexes (avoids table locks)

Each schema change goes into a new numbered file (`NN_alter_<thing>.sql`) and gets run once in production. Treat the database as **append-only history** — exactly like git commits, never amend, only add.

If the schema truly needs a destructive reset during local development, do it on a throwaway Supabase project, not the production one.

---

## Reference: what each table holds

| Table              | Purpose                                                              | RLS strategy                                  |
| ------------------ | -------------------------------------------------------------------- | --------------------------------------------- |
| `users`            | Profile data extending `auth.users` (role, class, avatar)            | Owner-only + admin                             |
| `subjects`         | Top-level curriculum categories per class                            | Public read (active) + admin write             |
| `chapters`         | Units inside a subject                                               | Public read (active) + admin write             |
| `topics`           | Leaf lessons; carries `animation_json`                               | Public read + admin write                      |
| `subscriptions`    | Premium plan state per user                                          | Owner read + admin full                        |
| `user_progress`    | Per-(user, topic) watched/read state                                 | Owner-only + admin                             |
| `analytics_events` | Append-only behavioural log                                          | Owner read+insert + admin full                 |
