# AAAPrints

## Send quote requests to Google Sheets

The quote form needs a Google Apps Script web app that you deploy from your own Google account.

1. Create a Google Sheet for quote requests. Copy the ID from its URL: the text between `/d/` and `/edit`.
2. In the sheet, open **Extensions → Apps Script**. Replace the editor contents with [`google-apps-script/Code.gs`](./google-apps-script/Code.gs), set `SPREADSHEET_ID` to your sheet ID, and save.
3. In Apps Script, choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and access to **Anyone**, then deploy and authorize it. Anyone with the deployment URL can submit a request, so keep the URL in this site and do not share it separately.
4. Copy the web app URL ending in `/exec`. In [`script.js`](./script.js), set `GOOGLE_SHEETS_WEB_APP_URL` to that URL.
5. Publish the updated site and send a test quote. Confirm that a **Quote requests** tab appears in your sheet with the test row.

The site sends the name, email, design preference, and project details. Selected 3D files are not uploaded or added to the sheet. The endpoint includes basic validation and a honeypot, but a public form may still need stronger spam protection before launch.