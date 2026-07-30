# Slack Clone

A small, dependency-free Slack-style workspace built with plain HTML, CSS, and JavaScript. It includes channel navigation with unread counts, in-channel search, message threads, a keyboard channel picker (`Ctrl`/`Cmd` + `K`), and local message/reply composition.

The interface adapts to narrow screens: below 720px, use the hamburger button in the channel header to open the channel navigation. Empty channels and searches with no matching messages provide clear next steps.

## Open the app

There is no build step or package installation required. Open [index.html](./index.html) directly in a modern browser.

If your browser restricts JavaScript modules opened from local files, serve this directory with any static file server and visit the printed local URL. For example, with Python installed:

```sh
python3 -m http.server
```

Then open `http://localhost:8000`.

## Run the tests

The project uses Node's built-in test runner and has no npm dependencies. With a current Node.js release installed, run:

```sh
npm test
```

This executes every test in `test/` using `node --test`.
