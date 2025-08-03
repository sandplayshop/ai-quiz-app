/**
 * @description
 * This Google Apps Script handles POST requests for two actions:
 * 1. 'submitContract': Saves contract data, creates a PDF, and emails it.
 * 2. 'uploadFile': Validates file format, receives a file, saves it to Google Drive, and updates the Sheet.
 *
 * @param {Object} e - The event parameter containing the POST data.
 * @returns {ContentService.TextOutput} - A JSON response.
 */
function doPost(e) {
  // --- CONFIGURATION ---
  const TEMPLATE_ID = '在此貼上您的 Google Doc 合約範本 ID';
  const MERCHANT_EMAIL = '在此輸入您自己的 Email 信箱';
  // --- END CONFIGURATION ---

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action || (e.parameter && e.parameter.name ? 'submitContract' : null);

    if (action === 'submitContract') {
      const data = e.parameter;
      const sheet = getOrCreateSheet('Orders', ['Timestamp', 'Name', 'Email', 'SignatureDate', 'Signature', 'ContractDocLink', 'FileUploadStatus', 'FileLink']);
      const pdfFile = createContractPdf(TEMPLATE_ID, data);
      sendContractEmail(data, pdfFile, MERCHANT_EMAIL);
      sheet.appendRow([new Date(), data.name, data.email, data.date, data.signature, pdfFile.getUrl(), 'Pending Upload', '']);
      return createJsonResponse({ 'result': 'success', 'message': 'Contract saved.' });

    } else if (action === 'uploadFile') {
      const { email, fileName, mimeType, fileContent, fileData } = payload;
      const sheet = getOrCreateSheet('Orders', ['Timestamp', 'Name', 'Email', 'SignatureDate', 'Signature', 'ContractDocLink', 'FileUploadStatus', 'FileLink']);
      
      // --- VALIDATION LOGIC ---
      if (mimeType === "application/json" && fileContent) {
        const validationError = validateJsonContent(fileContent);
        if (validationError) {
          throw new Error(validationError);
        }
      }
      // Note: Server-side CSV/Excel parsing in Apps Script is complex. 
      // We primarily validate JSON here. For CSV/Excel, the check is simpler.
      // A more robust solution for CSV/Excel would involve a more powerful backend.
      
      const file = fileData ? Utilities.base64Decode(fileData) : fileContent;
      const blob = Utilities.newBlob(file, mimeType, fileName);
      
      const uploadFolder = getOrCreateFolder("Uploaded Question Banks");
      const newFile = uploadFolder.createFile(blob);
      
      updateSheetWithFileInfo(sheet, email, newFile.getUrl());
      
      return createJsonResponse({ 'result': 'success', 'message': 'File uploaded.' });

    } else {
      throw new Error('Invalid action specified.');
    }

  } catch (error) {
    Logger.log(error.toString());
    return createJsonResponse({ 'result': 'error', 'message': error.toString() });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Validates the content of an uploaded JSON file.
 * @param {string} jsonString - The JSON content as a string.
 * @returns {string|null} - An error message string if validation fails, otherwise null.
 */
function validateJsonContent(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!Array.isArray(data) || data.length === 0) {
      return '檔案格式錯誤：JSON 必須是一個包含題目的陣列。';
    }
    
    const requiredKeys = ['題號', '題目', '選項A', '選項B', '選項C', '選項D', '答案'];
    const firstItem = data[0];
    
    for (const key of requiredKeys) {
      if (!(key in firstItem)) {
        return `檔案格式錯誤：缺少必要的欄位 "${key}"。`;
      }
    }
    
    return null; // Validation passed
  } catch (e) {
    return '檔案格式錯誤：無法解析 JSON 檔案，請檢查語法。';
  }
}


// --- HELPER FUNCTIONS (Unchanged from v2) ---
function getOrCreateSheet(sheetName, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(headers);
  }
  return sheet;
}
function getOrCreateFolder(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
}
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
function updateSheetWithFileInfo(sheet, email, fileUrl) {
  const data = sheet.getDataRange().getValues();
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][2] === email) {
      sheet.getRange(i + 1, 7).setValue('File Received');
      sheet.getRange(i + 1, 8).setValue(fileUrl);
      return;
    }
  }
  Logger.log(`No matching order found for email: ${email}`);
}
function createContractPdf(templateId, data) {
  const templateFile = DriveApp.getFileById(templateId);
  const newDocFolder = getOrCreateFolder("Generated Contracts");
  const newDocName = `${data.date}_${data.name}_服務合約書`;
  const newDocFile = templateFile.makeCopy(newDocName, newDocFolder);
  const doc = DocumentApp.openById(newDocFile.getId());
  const body = doc.getBody();
  body.replaceText('{{客戶姓名}}', data.name);
  body.replaceText('{{電子郵件}}', data.email);
  body.replaceText('{{簽署日期}}', data.date);
  body.replaceText('{{電子簽名}}', data.signature);
  doc.saveAndClose();
  const pdfBlob = newDocFile.getAs('application/pdf');
  pdfBlob.setName(newDocName + '.pdf');
  return pdfBlob;
}
function sendContractEmail(data, pdfFile, merchantEmail) {
  const subject = `【重要】您的「專屬題庫 App」服務合約書 - ${data.name}`;
  const customerBody = `<p>親愛的 ${data.name} 您好，</p><p>感謝您訂購我們的「專屬題庫 App」服務。附件為您本次簽署的服務合約書 PDF 副本，請您查收存檔。</p><p>下一步，請回到付款頁面完成付款，我們將在確認款項後，立即為您啟動 App 建置流程。</p><br><p>誠摯感謝您！</p><p>沙遊心藝工作室 敬上</p>`;
  const merchantBody = `<p>新訂單通知：</p><p><strong>客戶姓名：</strong> ${data.name}</p><p><strong>客戶信箱：</strong> ${data.email}</p><p><strong>簽署日期：</strong> ${data.date}</p><p>合約 PDF 已附檔，請查收。</p>`;
  MailApp.sendEmail({ to: data.email, subject: subject, htmlBody: customerBody, attachments: [pdfFile] });
  MailApp.sendEmail({ to: merchantEmail, subject: `新合約簽署通知 - ${data.name}`, htmlBody: merchantBody, attachments: [pdfFile] });
}
