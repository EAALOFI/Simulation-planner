# SimTrack: notes for Claude

- **Weekly update** ("get the weekly update", per commissioned service): run
  `node tools/weekly-update/weekly.js <scratch dir> <codes…>` (see `tools/weekly-update/README.md`),
  look at each image, then send the PNG and XLSX of each service to the user.
- **Live data is never written by Claude.** Read-only GETs only. Changes reach live data only when the
  user runs an in-app flow (Import sessions on the Readiness Report page; Update from file on a service's
  Gaps tab). Tests use the fake Firebase, never production.
- Do not commit policy documents, exports, images or other files with hospital data: the site is served
  from this repository.
- Push code changes to the working branch and to `master` (the site deploys from `master`).
