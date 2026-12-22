# Verification

The following checks were run during development.

| Check | Result |
| --- | --- |
| API lifecycle with Supertest | Passed |
| Invalid input, malformed JSON and invalid IDs | Passed |
| Repository failure response | Passed |
| MongoDB integration using a temporary local instance | Passed |
| Client utility tests | Passed |
| Production client build | Passed |
| Browser create, status change, edit and delete | Passed |
| Browser list view and search | Passed |

The browser checks used the built client, the Express API and a local MongoDB instance. The dashboard screenshot shows the seeded sample data. Run `npm test` with `MONGODB_TEST_URI` set to repeat the database integration test.
