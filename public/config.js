// Scope X — B2B Integrations Configuration
// هذا الملف يجمع إعدادات الربط مع Google Sheets و Firebase Firestore في مكان واحد
window.SCOPE_X_CONFIG = {
  // 1. Google Sheets API Endpoint (مربوط مباشرة عبر Cloudflare Pages Worker مع الشيت الخاص بك)
  // الشيت: https://docs.google.com/spreadsheets/d/14KHVcprtEO5g7SYw8CJ10083kKu-1TpC01GEs17-NsI/edit
  googleSheetsWebAppUrl: "/api/submit",

  // 2. Firebase Configuration (Cloud Firestore — Region: me-central1)
  firebase: {
    apiKey: "AIzaSyChD54VyGbwsPgNdPvPXGZhpO8LtpsjgPQ",
    authDomain: "scope-x-47bac.firebaseapp.com",
    projectId: "scope-x-47bac",
    storageBucket: "scope-x-47bac.firebasestorage.app",
    messagingSenderId: "1051114541412",
    appId: "1:1051114541412:web:3e7b096fd8e987db426a71",
    measurementId: "G-4L9SKVFG1E"
  },

  // اسم مجموعة الطلبات في Firestore
  firestoreCollection: "submissions"
};
