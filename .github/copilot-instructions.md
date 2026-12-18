# Deployment instructions

- On every deployment, update the `<time>` element in `index.html` to the current local date and time in ISO 8601 format, including the UTC offset. Keep its `datetime` attribute and visible text identical.
- Deploy the top-level `.html`, `.js`, `.css`, `.svg`, and `.png` files to the SFTP web root using the local `.ftp-deploy.conf`.
- Preserve the remote `oiseaux-jardins` directory and never commit deployment credentials.
