# Capital Spindles – Visitor Entry Form

Frontend (`index.html`) is hosted on **Vercel**.
Backend stays on **Google Apps Script** (`apps-script/Code.gs`), which writes to the same Google Sheet (`Check-In` tab) and the same Drive folder as before.

```
Visitor phone (Vercel page)  →  fetch()  →  Apps Script Web App (/exec)  →  Google Sheet + Drive
```

## Files
| File | Where it lives |
|---|---|
| `index.html` | GitHub → Vercel |
| `apps-script/Code.gs` | Copy into the Apps Script editor (replace existing `Code.gs`). Kept here as backup. |

## Setup
1. Apps Script editor → replace `Code.gs` with `apps-script/Code.gs` → Save.
   Keep the existing `index` HTML file and any file containing `checkOutForm()`.
2. Deploy → Manage deployments → Edit (pencil) → Version: **New version**
   - Execute as: **Me**
   - Who has access: **Anyone**
   → Deploy → copy the Web App URL (ends with `/exec`).
3. In `index.html`, set `API_URL` to that URL.
4. Push to GitHub → import repo in Vercel (Framework preset: **Other**, no build command) → Deploy.

## Important
- Any change to `Code.gs` needs **Manage deployments → Edit → New version**, otherwise the old code keeps running.
- Do not change column order in `saveDataToSheet()` — other sheet formulas/scripts depend on it.
