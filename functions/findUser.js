const admin = require('firebase-admin');
admin.initializeApp({ projectId: 'dreamanalysis-39322' });
const db = admin.firestore();

async function run() {
  const users = await db.collection('users').limit(5).get();
  users.forEach(u => console.log('User ID:', u.id, 'Email:', u.data().email));
}
run().catch(console.error);
