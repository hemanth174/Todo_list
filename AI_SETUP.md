# AI Todo Assistant (local development)

Requires Node.js 22+ and an OpenAI API account with quota. The assistant uses the Chat Completions function-calling API via built-in fetch, so there are no extra dependencies. Model defaults to gpt-4.1-mini and can be changed to a compatible model via OPENAI_MODEL. API usage may incur charges independently of ChatGPT.

## Run
1. In server, copy .env.example to .env (PowerShell: Copy-Item .env.example .env; do not overwrite an existing configuration without checking it).
2. Set OPENAI_API_KEY in that file. Never commit it.
3. In server, run npm install and npm run dev.
4. In client, run npm install and npm run dev. Visit http://localhost:5173.
5. Click the floating bot button. Example commands: Add study DSA and practice SQL; Mark DSA as completed; Change DSA to pending; Rename DSA to Graphs; Show pending tasks; Delete DSA; Delete all tasks. Confirm or cancel any deletion in the UI.

The frontend sends recent chat history; reload clears chat history. The backend supplies current todos to the AI provider (including task titles) on each chat request. Do not put sensitive information into tasks unless you are comfortable sharing it with the configured provider. The deletion preview expires after five minutes and only unchanged previewed rows are deleted. The assistant supports one action type per turn; multiple additions are supported. Bulk operations are not transactional. Existing manual controls remain.

The app is for local single-user use. Do not expose it publicly without authentication, per-user data isolation, HTTPS and rate limiting. The existing tracked SQLite database is untouched by this branch; avoid committing real task data.

## Manual verification
- Create via normal UI: verify returned ID and task appears.
- Add tasks via AI; verify in UI and after reload.
- Complete, reopen and rename by AI; verify manual UI reflects changes.
- Ask to update an ambiguous task; verify it asks which task.
- Request deletion of one or all tasks; cancel and verify no change.
- Confirm deletion and verify only previewed, unchanged tasks are removed.
- Remove API key; normal todo functions should still work.
