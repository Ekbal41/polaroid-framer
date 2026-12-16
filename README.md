# Chhobi — offline instant photo maker

A mobile-first React app that turns a photo into an instant-style print. Everything runs on the device: no account, no uploads, no server.

## Run it

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. For a LAN URL, open the **Network** address printed by Vite on your phone.

Production / offline check:

```bash
npm run build
npm run preview
```

Open the preview once while online. The service worker then precaches the app shell, fonts, icons and assets, so it works offline afterwards.

## What it does

- Uploads or takes a photo and wraps it in a polaroid frame whose border scales with the photo’s aspect ratio.
- Reads `DateTimeOriginal` (falling back to `CreateDate` / `ModifyDate`) from EXIF and puts a formatted date stamp on the print.
- Lets you hide, clear, edit or replace the date.
- Applies Original, B&W, Sepia, Vintage or Faded treatments.
- Adds a handwritten caption supporting English and Bangla in one field.
- Saves a high-resolution PNG or shares it directly on supported mobile browsers.

## Notes

- Photos are never uploaded. EXIF parsing happens locally with `exifr`.
- HEIC support depends on the browser; JPG, PNG, WebP and AVIF are the safest choices.
- Bundled fonts: Caveat, Galada, DM Sans and Fraunces (SIL Open Font License; texts in `public/licenses`).
