# Kajal Tiwari music website

*Created using Anthropic Claude. Keep this note on internal versions until a person has reviewed and verified the content.*

## See the site on your computer

Double-clicking `index.html` will not work, because browsers block `content.json` that way. Use either of these:

- **VS Code:** install the "Live Server" extension, right-click `index.html`, choose "Open with Live Server".
- **Terminal:** run `python3 serve.py` in this folder, then open http://localhost:8000

## What to edit

Almost everything is in **`content.json`**. Look for `[Sample]`, `[Your city]` and `[Guru ji's name]` and replace them. Notes beginning with `_EDIT_ME` explain each part and never show on the site.

Two things are elsewhere:

- **Google and WhatsApp preview text:** the lines at the top of `index.html` marked `[EDIT ME]`.
- **WhatsApp preview picture:** replace `media/logo/preview.png` with a new one of the same name.

| File | Where to put it |
|---|---|
| Logo | `media/logo/`, then change `"logo"` in `content.json` |
| Songs (MP3 or M4A) | `media/audio/` |
| Photos (JPG, about 1600px wide or less) | `media/photos/` |
| Background tanpura | `media/audio/`, then change `"ambientAudio"` |

Use simple file names without spaces, like `raag-yaman.mp3`. Capital and small letters must match exactly.

### Add a track

Put the file in `media/audio/`, then add this inside `"tracks": [ ... ]`:

```json
{ "title": "Raag Bhupali", "type": "Raag", "raag": "Bhupali", "prahar": "Evening", "note": "Vilambit and drut", "audio": "media/audio/bhupali.mp3", "cover": "", "date": "2026-02-10", "download": false },
```

`type` must be `Raag` or `Bhajan`. The date is year-month-day. `"download": true` shows a Download button.

### Add a photo

Put the file in `media/photos/`, then add this inside `"photos": [ ... ]`:

```json
{ "album": "stage", "path": "media/photos/concert-1.jpg", "caption": "Annual concert" },
```

`album` must be `journey`, `collection` or `stage`.

**Commas matter:** put one after every item except the last in a list. If the site shows a "typing mistake" message, a comma or quote is usually missing.

### Turn on the contact form

Create a form at formspree.io and paste its link into `"formspree"`. Until then, the form opens the visitor's own email app.

## Publishing

The live site is https://shrishtimishra3304.github.io/kajal-music/

Every push to the `main` branch updates it automatically, usually within a minute or two. Before publishing, GitHub checks `content.json` for typing mistakes and missing files. If something is wrong, the live site stays as it was, and the **Actions** tab on GitHub shows what to fix.

Saving a file on your computer does not update the site by itself: the change has to be pushed to GitHub.

## Before you share the site widely

- Delete the `noindex` line in `index.html`, so Google can find the site.

- Replace or delete every `[Sample]` item, especially the achievements.
- Replace the demo audio. Those files are computer-made tones, not recordings.
- Use only recordings and photos you own or have permission to share, including Guru ji's photo and quote.
- Anything in `content.json` is public, so add a phone number only if you are happy for everyone to see it.

## Test checklist

1. All six sections appear, and each menu link goes to the right one.
2. On a phone, the menu button opens and closes the menu.
3. Nothing is cut off or scrolls sideways on a phone.
4. Hindi text displays properly.
5. All four About tabs open.
6. Every track plays, and starting one stops the other.
7. Seek bar, previous and next work.
8. All / Raag / Bhajan and the search box show the right tracks.
9. The tanpura button is off on first visit, and only plays when tapped.
10. All three albums open; arrows, swipe and Esc work in the photo viewer.
11. Every social link opens the right profile.
12. The contact form reaches your inbox (send yourself a message).
