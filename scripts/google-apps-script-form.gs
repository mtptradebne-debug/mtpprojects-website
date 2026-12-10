/**
 * MTP Projects — Optional Free Quote Form Backend (Google Apps Script)
 *
 * Saves up to 5 uploaded customer files (photos / PDF drawings) into a
 * dedicated "MTP Website Enquiries" folder in your Google Drive and sends a
 * clean email notification to contact@mtpprojects.com.au with Reply-To set to
 * the customer's email address.
 *
 * SETUP (2 minutes, 100% free):
 * 1. Go to https://script.google.com signed in as mtptradebne@gmail.com
 * 2. Click "New project", name it "MTP Website Quote Form"
 * 3. Paste this entire file into Code.gs and click Save
 * 4. Click Deploy -> New deployment -> Web app
 *    - Execute as: Me (mtptradebne@gmail.com)
 *    - Who has access: Anyone
 * 5. Authorize permissions, copy the Web App URL (ends with /exec)
 * 6. Paste that URL into GOOGLE_APPS_SCRIPT_URL in /assets/js/site.js and push!
 */

const RECIPIENT_EMAIL = 'contact@mtpprojects.com.au';
const DRIVE_FOLDER_NAME = 'MTP Website Enquiries';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ').trim() || 'Website Visitor';
    const timestamp = Utilities.formatDate(new Date(), 'Australia/Brisbane', 'dd/MM/yyyy HH:mm');

    // Save uploaded files to Google Drive
    const savedLinks = [];
    if (Array.isArray(data.files) && data.files.length > 0) {
      const rootFolder = getOrCreateFolder_(DRIVE_FOLDER_NAME);
      const stamp = Utilities.formatDate(new Date(), 'Australia/Brisbane', 'yyyy-MM-dd_HHmm');
      const subFolder = rootFolder.createFolder(stamp + ' - ' + fullName);

      data.files.slice(0, 5).forEach(function (fileObj) {
        if (!fileObj || !fileObj.data) return;
        const bytes = Utilities.base64Decode(fileObj.data);
        const blob = Utilities.newBlob(bytes, fileObj.mimeType || 'application/octet-stream', fileObj.name || 'attachment');
        const created = subFolder.createFile(blob);
        savedLinks.push(created.getName() + ': ' + created.getUrl());
      });
    }

    const subject = 'New Quote Enquiry — ' + fullName + (data.location ? ' (' + data.location + ')' : '');
    const bodyLines = [
      'New website quote enquiry received on ' + timestamp + ' (AEST)',
      '------------------------------------------------------------',
      'Name: ' + fullName,
      'Phone: ' + (data.phone || 'Not provided'),
      'Email: ' + (data.email || 'Not provided'),
      'Location / Suburb: ' + (data.location || 'Not provided'),
      'Services: ' + (data.services || 'Not specified'),
      'Submitted from page: ' + (data.page || '/'),
      '',
      'Project Details:',
      data.details || '(none)',
      ''
    ];

    if (savedLinks.length > 0) {
      bodyLines.push('Uploaded Files (saved in Google Drive -> ' + DRIVE_FOLDER_NAME + '):');
      savedLinks.forEach(function (line) { bodyLines.push('- ' + line); });
    } else {
      bodyLines.push('Uploaded Files: None');
    }

    MailApp.sendEmail({
      to: RECIPIENT_EMAIL,
      replyTo: data.email || RECIPIENT_EMAIL,
      subject: subject,
      body: bodyLines.join('\n')
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getOrCreateFolder_(name) {
  const existing = DriveApp.getFoldersByName(name);
  if (existing.hasNext()) return existing.next();
  return DriveApp.createFolder(name);
}
