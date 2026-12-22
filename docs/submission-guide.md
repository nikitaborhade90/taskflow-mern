# Submission checklist

1. Open the project in VS Code. Install the [Frigga CodeZero extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) and complete its sign-in if you choose to trust the publisher and workspace. Review any permission requests before accepting them.
2. Use Code0 for three to five specific reviews or improvements. Suggested prompts are in [the activity record](code0-activities.md). Record what the tool actually suggested, what you verified yourself and the outcome. Update the README with those results.
3. Run `npm test` and `npm run build`. Run the MongoDB integration test with `MONGODB_TEST_URI` configured as described in the README.
4. Check `git status` and ensure `.env` and `node_modules` are excluded. Review your Git author name and email with `git log -1 --format=fuller` if the repository already has commits. Choose an email you are comfortable publishing.
5. Create an empty public GitHub repository. From the project root, initialize Git if needed, commit the files and connect the remote using your actual repository URL.

```powershell
git init
git add .
git status
git commit -m "Complete TaskFlow application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow-mern.git
git push -u origin main
```

If `origin` already exists, inspect it with `git remote -v` before changing anything. Replace `YOUR_USERNAME` with your GitHub username.

6. Open the public repository in a browser and check the README, screenshot and Code0 record. Reply to the original assessment email with the repository link before the deadline.

## Explain the implementation

- The React app loads tasks through `client/src/api.js`. Its board groups tasks by status, and its list shares the same filtered data.
- The task dialog creates or updates a task. The API validates fields and IDs before using the repository.
- Mongoose persists tasks in MongoDB. The API returns 404 for missing tasks and 400 for invalid input.
- Supertest checks HTTP behavior using a test repository. The optional integration test checks persistence against a separate MongoDB database.
