PAMELA TASK CONTROL - Apps Script Web App prototype

FILES
- Code.gs: server-side Apps Script code
- Index.html: web app interface

SETUP
1. Open your Google Sheet workbook containing tabs "Dashboard", "Task Register SDM", "Panduan".
2. Ensure "Task Register SDM" has its header on row 2 and data beginning row 3, in these 9 columns:
   A ID Tugas | B Nama Tugas | C PIC | D Sumber Tugas | E Deadline | F Status | G Tanggal Selesai | H Link Lampiran | I Kendala/Keterangan
   This matches the attached PAMELA_TASK_CONTROL_KPI_Cards workbook.
3. From the Google Sheet choose Extensions > Apps Script.
4. Replace Code.gs with the provided Code.gs contents.
5. Add a new HTML file named Index and paste Index.html contents.
6. Save. Deploy > New deployment > Select type Web app.
7. Execute as: Me. Who has access: select the appropriate internal access option (e.g. users in your organization, if available). Avoid public access for employee data.
8. Deploy, authorize Google Sheets and Drive access, and copy the web app URL.

The web app reads/writes the existing Task Register SDM tab and creates a Drive folder for task attachments.
KPI denominator is tasks whose deadline date is due today or earlier. Numerator is tasks completed on or before their deadline. The KPI percentage is on-time completions divided by due tasks.

Note: prototype features (upload, edits, deletion) are intended for a small internal team. Test permissions, upload limits, data access and deployment settings before operational use.
