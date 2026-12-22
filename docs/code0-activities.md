# Code0 development activities

Code0 (CodeZero) was used in VS Code with OpenRouter for four read-only reviews of the public TaskFlow source. Codex assisted with operating the extension, checking its responses against the source, and preparing this record. The original application was developed with Codex assistance. CodeZero did not make the original implementation or apply changes during these reviews.

## 1. API error handling

**Prompt** — Review public TaskFlow server/src for API error handling. Do not edit files or read .env files. Identify one concrete strength or issue with file references and explain why.

**CodeZero feedback** — It highlighted the generic 500 response in `server/src/app.js` and the absence of stack traces in that response. This helped identify the error middleware for review.

**Independent verification** — The middleware returns a fixed message for unexpected errors. It also forwards `error.message` for errors with a status below 500, so the broader claim that every response is a static string needs qualification. The current validation and route errors use fixed messages. The test for unexpected repository errors checks the generic 500 response.

**Outcome** — Retained the existing middleware and recorded the distinction between unexpected errors and status-bearing errors.

## 2. React form accessibility

**Prompt** — Review client/src/components/TaskDialog.jsx and client/src/taskUtils.js for form validation and accessibility. Identify one specific improvement or limitation and explain how to verify it. Do not edit files.

**CodeZero feedback** — It suggested an accessible custom error for a blank title and a component test checking the error association. This highlighted the difference between native required-field validation and the whitespace-only case.

**Independent verification** — The title input has `required` and `maxLength`. The submit handler checks `form.title.trim()`, so a whitespace-only title is ignored without a custom message. Existing utility tests do not render the dialog. CodeZero described failing assertions, but no such component test was run in the review.

**Outcome** — Recorded an improvement for future work. The current form was left unchanged.

## 3. MongoDB update flow

**Prompt** — Trace a PATCH task update through server/src/routes/taskRoutes.js, validation/task.js and repositories/taskRepository.js. Explain missing document and validation behavior and one way to verify it. Do not edit or run commands.

**CodeZero feedback** — It traced validation and the repository update, but suggested a missing-document error might need a fix. This prompted a closer inspection of the route.

**Independent verification** — The PATCH route already calls `found(await repository.update(...))`. A null result produces a 404 through `HttpError`. The repository uses `findByIdAndUpdate` with `returnDocument: 'after'` and `runValidators: true`. Input is validated before the update. The API tests cover an empty PATCH and a valid-format missing ID.

**Outcome** — Rejected the suggested fix because the existing route already handles the missing document. No database code change was needed.

## 4. Test coverage

**Prompt** — Review server/tests/api.test.js and server/tests/mongo.test.js for test coverage. Suggest one useful additional edge case, distinguish existing coverage from a proposal, and cite the relevant code. Do not edit or run commands.

**CodeZero feedback** — It proposed testing a valid-format ID that has no matching document. The suggestion prompted a comparison with the existing tests.

**Independent verification** — The API test already PATCHes an ID made from 24 `a` characters and expects 404. A separate test checks an invalid ID and expects 400. The MongoDB integration test exercises persistence when `MONGODB_TEST_URI` is configured.

**Outcome** — The proposed case is already covered. The default `npm test` run passed three server tests and four client tests. The MongoDB integration test was skipped in this run because the test URI was unset.
