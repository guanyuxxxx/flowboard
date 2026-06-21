# FlowBoard

FlowBoard is a Trello-style task board built with HTML, CSS, and vanilla JavaScript. It runs directly in the browser and saves board data with `localStorage`, so it is easy to publish with GitHub Pages.

## Features

- Four workflow columns: Backlog, To Do, Doing, and Done
- Add, edit, delete, and drag tasks between columns
- Search tasks by title, description, priority, or owner
- Priority badges, due dates, owners, and overdue tracking
- Light and dark themes
- Responsive layout for desktop, tablet, and mobile
- No build step and no external dependencies

## Preview

![FlowBoard preview](flowboard-preview.png)

Open `index.html` in your browser to use the app.

## Project Structure

```text
.
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Run Locally

Clone the repository and open `index.html`:

```bash
git clone https://github.com/your-username/flowboard.git
cd flowboard
```

Then open `index.html` in a browser.

## GitHub Pages

1. Push this project to GitHub.
2. Open the repository settings.
3. Go to Pages.
4. Choose the `main` branch and root folder.
5. Save and wait for GitHub to publish the site.

## Future Improvements

- Add custom columns
- Add task labels
- Add board export and import
- Add keyboard shortcuts
- Add team avatars

## License

MIT
