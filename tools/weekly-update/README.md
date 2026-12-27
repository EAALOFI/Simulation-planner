# Weekly commissioning update

Produces, for each commissioned service, the two things sent to the team on WhatsApp:

- `<CODE>-weekly-update.png`: a status image (scenarios still to run, gap counts, open gaps by team).
- `<CODE>-gaps-<date>.xlsx`: the gaps workbook, made by the app's own **Excel** button. The team edits
  Status / Comment and sends it back; it is uploaded on the service's **Gaps → ⤴ Update from file**,
  which previews every change and checks it against the website (three-way).

```bash
node tools/weekly-update/weekly.js <out-dir> OB/GYN NICU
```

Service codes are the codes in SimTrack (OB/GYN, NICU, PED, …) or the full service name.

## Safety

- Live data is only **read** (plain GETs from Firestore). The app runs locally against a fake Firebase
  (`fakefb.js`) seeded with that copy; every request other than localhost is blocked, so nothing can
  reach the live database. The script stops if the local copy changed while exporting.
- Never write to the live database from a script. Changes to live data go through the app (Update from
  file, Import sessions), which back up first and verify afterwards.
- Write output outside the repository: the images and workbooks contain gap data and must not be committed.

Needs Node and Playwright with Chromium.
