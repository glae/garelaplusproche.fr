import argparse
import io
import json
import pathlib
import re
import shlex
import sys
import uuid
from datetime import datetime
from urllib.parse import urlsplit


ROOT = pathlib.Path(__file__).resolve().parent
CONFIG_PATH = ROOT / ".ftp-deploy.conf"
REMOTE_DIRECTORY = "www"
TIME_TAG = re.compile(r'(<time\b[^>]*\bdatetime=")[^"]*("[^>]*>)[^<]*(</time>)')
ALLOWED_EXTENSIONS = {".html", ".js", ".css", ".svg", ".png"}


def read_config():
    if not CONFIG_PATH.is_file():
        raise RuntimeError("Missing local .ftp-deploy.conf.")

    values = {}
    for line in CONFIG_PATH.read_text(encoding="utf-8-sig").splitlines():
        match = re.match(r"\s*([^#=]+?)\s*=\s*(.*?)\s*$", line)
        if not match:
            continue
        key, raw_value = match.group(1).strip().lower(), match.group(2).strip()
        try:
            values[key] = json.loads(raw_value)
        except (ValueError, TypeError):
            parts = shlex.split(raw_value)
            values[key] = parts[0] if parts else ""

    parsed_url = urlsplit(values.get("url", ""))
    credential = values.get("user", "")
    if not parsed_url.hostname or ":" not in credential:
        raise RuntimeError("Config must contain a server URL and user = \"username:password\".")

    username, password = credential.split(":", 1)
    if not username or not password:
        raise RuntimeError("The configured SFTP username or password is empty.")

    patterns = values.get("upload-files", "")
    extensions = {
        pathlib.PurePosixPath(pattern.strip()).suffix.lower()
        for pattern in patterns.split(",")
        if pattern.strip()
    }
    extensions &= ALLOWED_EXTENSIONS
    if not extensions:
        raise RuntimeError("Config upload-files must include HTML, JS, CSS, SVG, or PNG files.")

    return parsed_url.hostname, username, password, extensions


def connect_sftp(host, username, password):
    try:
        import paramiko
    except ImportError as exc:
        raise RuntimeError(
            "Paramiko is required; install it with `python -m pip install -r requirements-deploy.txt`."
        ) from exc

    client = paramiko.SSHClient()
    client.load_system_host_keys()
    client.set_missing_host_key_policy(paramiko.RejectPolicy())
    client.connect(
        hostname=host,
        port=22,
        username=username,
        password=password,
        look_for_keys=False,
        allow_agent=False,
        timeout=15,
        banner_timeout=15,
        auth_timeout=15,
    )
    return client


def test_upload(sftp):
    remote_path = REMOTE_DIRECTORY + "/.sftp-test-" + uuid.uuid4().hex + ".tmp"
    payload = ("SFTP upload verification " + uuid.uuid4().hex).encode("ascii")
    uploaded = False
    try:
        sftp.stat(REMOTE_DIRECTORY)
        sftp.putfo(io.BytesIO(payload), remote_path, file_size=len(payload), confirm=True)
        uploaded = True
        received = io.BytesIO()
        sftp.getfo(remote_path, received)
        if received.getvalue() != payload:
            raise IOError("The remote test file did not match the uploaded data.")
        sftp.remove(remote_path)
        uploaded = False
    finally:
        if uploaded:
            sftp.remove(remote_path)


def update_publication_time(index_path):
    contents = index_path.read_bytes().decode("utf-8")
    timestamp = datetime.now().astimezone().isoformat(timespec="seconds")
    updated, count = TIME_TAG.subn(
        lambda match: match.group(1) + timestamp + match.group(2) + timestamp + match.group(3),
        contents,
    )
    if count != 1:
        raise RuntimeError("Expected exactly one <time datetime=\"...\"> tag in index.html.")
    index_path.write_bytes(updated.encode("utf-8"))


def deploy_files(sftp, extensions):
    files = sorted(
        path
        for path in ROOT.iterdir()
        if path.is_file() and path.suffix.lower() in extensions
    )
    if not files:
        raise RuntimeError("No matching top-level files were found to deploy.")

    sftp.stat(REMOTE_DIRECTORY)
    for path in files:
        remote_path = REMOTE_DIRECTORY + "/" + path.name
        sftp.put(str(path), remote_path, confirm=True)
        with sftp.open(remote_path, "rb") as remote_file:
            if remote_file.read() != path.read_bytes():
                raise IOError("Remote verification failed for " + path.name)
        print("Uploaded and verified " + path.name)


def main():
    parser = argparse.ArgumentParser(description="Deploy top-level site files over SFTP.")
    parser.add_argument(
        "--test",
        action="store_true",
        help="Upload, verify, and remove a temporary file without changing the site.",
    )
    args = parser.parse_args()

    client = None
    sftp = None
    try:
        host, username, password, extensions = read_config()
        client = connect_sftp(host, username, password)
        sftp = client.open_sftp()
        if args.test:
            test_upload(sftp)
            print("SFTP test succeeded: temporary upload to www verified and removed.")
        else:
            update_publication_time(ROOT / "index.html")
            deploy_files(sftp, extensions)
            print("SFTP deployment completed.")
    except Exception as exc:
        print("Deployment failed: {}: {}".format(type(exc).__name__, exc), file=sys.stderr)
        return 1
    finally:
        if sftp is not None:
            sftp.close()
        if client is not None:
            client.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
