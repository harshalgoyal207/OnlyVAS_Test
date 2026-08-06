import { GoogleSpreadsheet } from "google-spreadsheet";
import { JWT } from "google-auth-library";

interface CandidateData {
  candidateName: string;
  email: string;
  role: string;
  referralCode: string;
}

export async function pushToGoogleSheet(data: CandidateData) {
  // If these env vars are missing, the admin hasn't set up the Google API yet.
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY || !process.env.GOOGLE_SHEET_ID) {
    console.warn("Google Sheets API not configured. Skipping sheet push.");
    return;
  }

  try {
    const serviceAccountAuth = new JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID, serviceAccountAuth);
    await doc.loadInfo(); 
    
    // Assumes the first sheet is the master list
    const sheet = doc.sheetsByIndex[0];
    
    // Add row
    await sheet.addRow({
      "Candidate Name": data.candidateName,
      "Email": data.email,
      "Role": data.role,
      "Referral Code": data.referralCode,
      "Signup Date": new Date().toISOString(),
    });

    console.log("Successfully pushed candidate to Google Sheet.");
  } catch (error) {
    console.error("Failed to push to Google Sheet:", error);
    throw error;
  }
}
