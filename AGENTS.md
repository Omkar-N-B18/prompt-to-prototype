<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Pages and components read and change app data only through `useAppStore()` in `src/lib/app-store.tsx`; careers and courses come from the database through the root loader (`src/lib/catalog.functions.ts`), per-student data through the browser client under RLS, and `src/data/*` holds static content and types. Why: one place owns data access and auth state. (Exception: loaders may read the catalog query for `head()`.)
- Rules that compute results (such as assessment scoring) live as pure functions in `src/lib` with a test in `src/test`. Why: they can be tested without rendering pages.
- Site-wide pieces live in `src/components/site`, admin-only pieces in `src/components/admin`; colours and fonts come from tokens in `src/styles.css`. Why: keeps pages small and the look consistent.
- Signed-in pages live under `src/routes/_authenticated/`; sign-in is `/auth`. Admin access is the `admin` role in `user_roles`, granted on email confirmation to addresses in `admin_emails`; enforce it in RLS or server functions, never only in the page. Why: page checks alone can be bypassed.
