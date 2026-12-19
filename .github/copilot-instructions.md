# Deployment instructions

- Interpret **"pousse"** as staging the relevant changes with `git add`, then pushing the commit(s) to the current branch. Git requires changes to be committed before they can be pushed.
- Interpret **"déploie"** as deploying the top-level `.html`, `.js`, `.css`, `.svg`, and `.png` files to the SFTP web root using the local `.ftp-deploy.conf`.
- On every deployment, update the `<time>` element in `index.html` to the current local date and time in ISO 8601 format, including the UTC offset. Keep its `datetime` attribute and visible text identical.
- Preserve the remote `oiseaux-jardins` directory and never commit deployment credentials.
