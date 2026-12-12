const RECIPIENT_EMAIL = 'contact@mtpprojects.com.au';
const PARENT_FOLDER_NAME = 'MTP TRADE';
const ENQUIRIES_FOLDER_NAME = 'WEBSITE ENQUIRIES';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ').trim() || 'Website Visitor';
    const timestamp = Utilities.formatDate(new Date(), 'Australia/Brisbane', 'dd/MM/yyyy HH:mm');

    const savedLinks = [];
    const emailAttachments = [];
    let totalBytes = 0;
    let clientFolderUrl = '';

    if (Array.isArray(data.files) && data.files.length > 0) {
      const enquiriesRoot = getOrCreateEnquiriesRoot_();
      const stamp = Utilities.formatDate(new Date(), 'Australia/Brisbane', 'yyyy-MM-dd_HHmm');
      const subFolder = enquiriesRoot.createFolder(stamp + ' - ' + fullName);
      clientFolderUrl = subFolder.getUrl();

      data.files.slice(0, 5).forEach(function (fileObj) {
        if (!fileObj || !fileObj.data) return;
        const bytes = Utilities.base64Decode(fileObj.data);
        const blob = Utilities.newBlob(bytes, fileObj.mimeType || 'application/octet-stream', fileObj.name || 'attachment');
        const created = subFolder.createFile(blob);
        savedLinks.push(created.getName() + ' (' + created.getUrl() + ')');
        totalBytes += bytes.length;
        if (totalBytes <= 20 * 1024 * 1024) {
          emailAttachments.push(blob);
        }
      });
    }

    const subject = 'New Website Quote Enquiry — ' + fullName + (data.location ? ' (' + data.location + ')' : '');
    const bodyLines = [
      'New website quote enquiry received on ' + timestamp + ' (Brisbane AEST)',
      '============================================================',
      'Name: ' + fullName,
      'Phone: ' + (data.phone || 'Not provided'),
      'Email: ' + (data.email || 'Not provided'),
      'Project Location / Suburb: ' + (data.location || 'Not provided'),
      'Services Interested In: ' + (data.services || 'Not specified'),
      'Submitted From Page: ' + (data.page || '/'),
      '',
      'Project Details:',
      data.details || '(none)',
      ''
    ];

    if (savedLinks.length > 0) {
      bodyLines.push('Google Drive Folder: ' + clientFolderUrl);
      bodyLines.push('Uploaded Files (' + savedLinks.length + '):');
      savedLinks.forEach(function (line) { bodyLines.push('- ' + line); });
    } else {
      bodyLines.push('Uploaded Files: None');
    }

    const mailOpts = {
      to: RECIPIENT_EMAIL,
      name: 'MTP Projects Website',
      subject: subject,
      body: bodyLines.join('\n')
    };
    if (data.email && String(data.email).indexOf('@') !== -1) {
      mailOpts.replyTo = String(data.email).trim();
    }
    if (emailAttachments.length > 0) {
      mailOpts.attachments = emailAttachments;
    }

    MailApp.sendEmail(mailOpts);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getOrCreateEnquiriesRoot_() {
  const parents = DriveApp.getFoldersByName(PARENT_FOLDER_NAME);
  if (parents.hasNext()) {
    const parent = parents.next();
    const existing = parent.getFoldersByName(ENQUIRIES_FOLDER_NAME);
    if (existing.hasNext()) return existing.next();
    return parent.createFolder(ENQUIRIES_FOLDER_NAME);
  }
  const rootExisting = DriveApp.getFoldersByName(ENQUIRIES_FOLDER_NAME);
  if (rootExisting.hasNext()) return rootExisting.next();
  return DriveApp.createFolder(ENQUIRIES_FOLDER_NAME);
}
