# Deployment instructions

- Interpret **"pousse"** as staging only the relevant changes with `git add`, committing them, then pushing the commit(s) to the current branch. Do not deploy unless also asked; preserve unrelated work and never stage deployment credentials.
- Interpret **"déploie"** as running `python deploy.py` to upload the top-level `.html`, `.js`, `.css`, `.svg`, and `.png` files over SFTP using credentials from the ignored local `.ftp-deploy.conf`.
- The host comes from the config URL, but always use SFTP on port 22 and the account-relative `www` directory (not `/www`). Verify the host key using local SSH `known_hosts`; do not fall back to unencrypted FTP/FTPS.
- Use `.ftp-deploy.conf.template` as the credential-free example; actual credentials belong only in the ignored `.ftp-deploy.conf`.
- Use `python deploy.py --test` for a temporary SFTP upload/read-back check; it removes only its own uniquely named test file.
- On every deployment, update the `<time>` element in `index.html` to the current local date and time in ISO 8601 format, including the UTC offset. Keep its `datetime` attribute and visible text identical.
- Preserve the remote `oiseaux-jardins` directory and never commit deployment credentials.
