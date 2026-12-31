"""Checks content.json before publishing, so a typing mistake never reaches the live site.

Run it yourself with:  python3 .github/check.py
"""
import json
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent.parent
problems = []


def exists(path):
    """True if the file is there with exactly the same capital and small letters."""
    folder = root
    for part in pathlib.PurePosixPath(path).parts:
        if not folder.is_dir() or part not in {p.name for p in folder.iterdir()}:
            return False
        folder = folder / part
    return folder.is_file()


def need(path, where):
    if path and not path.startswith("https://") and not exists(path):
        problems.append(f"{where}: file not found: {path} (check spelling and capital letters)")


try:
    data = json.loads((root / "content.json").read_text(encoding="utf-8"))
except json.JSONDecodeError as error:
    sys.exit(f"content.json has a typing mistake near line {error.lineno}: {error.msg}. A comma or quote is usually missing.")

try:
    need(data["site"].get("logo"), "Logo")
    need(data["site"].get("ambientAudio"), "Background tanpura")
    need(data["about"]["guru"].get("photo"), "Guru ji photo")
    for track in data["tracks"]:
        name = f'Track "{track["title"]}"'
        if track["type"] not in ("Raag", "Bhajan"):
            problems.append(f'{name}: type must be Raag or Bhajan, not "{track["type"]}"')
        need(track["audio"], name)
        need(track.get("cover"), name)
    albums = {album["id"] for album in data["albums"]}
    for photo in data["photos"]:
        need(photo["path"], "Photo")
        if photo["album"] not in albums:
            problems.append(f'Photo {photo["path"]}: there is no album called "{photo["album"]}"')
    data["contact"]["email"]
except KeyError as error:
    problems.append(f"content.json is missing {error}")

if problems:
    sys.exit("Not published. Please fix:\n- " + "\n- ".join(problems))
print("content.json looks good.")
