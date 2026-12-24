const admin = require("firebase-admin");
admin.initializeApp();
async function go() {
  const db = admin.firestore();
  const snap = await db.collection("social_posts").orderBy("createdAt", "desc").limit(1).get();
  snap.forEach(doc => {
    console.log("FACT:", doc.data().fact);
  });
}
go();
