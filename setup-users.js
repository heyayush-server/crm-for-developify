/**
 * One-time setup script: creates a "Users" sheet and adds a default admin user.
 * Run: node setup-users.js
 */
require('dotenv').config();
const { google } = require('googleapis');

const SHEET_ID = process.env.GOOGLE_SHEET_ID;

function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function setup() {
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  // 1. Try to add "Users" sheet tab
  try {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: {
        requests: [{
          addSheet: {
            properties: { title: 'Users' }
          }
        }]
      }
    });
    console.log('✅ Created "Users" sheet tab');
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log('ℹ️  "Users" sheet tab already exists, skipping creation');
    } else {
      throw err;
    }
  }

  // 2. Add headers + default admin user
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: 'Users!A1:D3',
    valueInputOption: 'RAW',
    requestBody: {
      values: [
        ['email', 'password', 'role', 'name'],
        ['admin@developify.com', 'admin123', 'admin', 'Admin'],
        ['employee1@developify.com', 'emp123', 'employee', 'Employee 1'],
      ]
    }
  });

  console.log('✅ Added headers and default users to "Users" sheet');
  console.log('\n📋 Default credentials:');
  console.log('   Admin:    admin@developify.com / admin123');
  console.log('   Employee: employee1@developify.com / emp123');
  console.log('\n🚀 Now run: npm run dev');
}

setup().catch(err => {
  console.error('❌ Setup failed:', err.message);
  process.exit(1);
});
