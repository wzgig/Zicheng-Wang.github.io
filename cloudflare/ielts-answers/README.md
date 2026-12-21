# IELTS speaking editor

The public blog reads GET /answers. Only published revisions are returned. Drafts are private, and restoring the original hides previous online editions without deleting history. Editor access requires the single-owner Cloudflare Access email policy for /edit, including its query strings. Keep that policy restricted. The Worker checks Access JWTs and validates the origin of writes.

Use the edit link on a question. Save a private draft or confirm publication. To revert, load an earlier version and publish, or restore the original. JSON backups include private drafts and should stay out of Git. Markdown exports omit private revisions.

## Maintenance

Run from this directory with Node 24, Python 3 and PyYAML. Use npm ci, then npm test. Tests use an in-memory database. The optional node test.mjs --preview runs only on loopback with synthetic authorization and ephemeral storage. Never expose the test server.

The existing D1 binding uses schema.sql. The Access issuer and application audience must match the dedicated policy. Deploy using npx wrangler deploy --dry-run followed by npx wrangler deploy. Rebuild the Worker when changing the static question bank or story files to refresh the editor baseline. Online edits do not require deployment. The baseline snapshot is generated at build time and is ignored by Git.

The public blog and Worker deploy independently. Removing the site's editor link or rolling back the Worker does not erase D1 history.
