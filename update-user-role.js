const admin = require('firebase-admin');
const serviceAccount = require('./service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function updateUserRole() {
  try {
    // Get all users
    const usersRef = db.collection('users');
    const snapshot = await usersRef.get();
    
    console.log('Current users in Firestore:');
    snapshot.forEach(doc => {
      console.log(`  UID: ${doc.id}, Role: ${doc.data().role}, Email: ${doc.data().email}`);
    });
    
    // Find user with email "divesh.jaitley" (or similar)
    const userEmail = 'divesh.jaitley@gmail.com'; // Change if different
    
    const userQuery = await usersRef.where('email', '==', userEmail).get();
    
    if (userQuery.empty) {
      console.log(`\nNo user found with email: ${userEmail}`);
      console.log('Please check the email in the console output above and update the script');
      return;
    }
    
    userQuery.forEach(async doc => {
      const userData = doc.data();
      console.log(`\nFound user: ${doc.id} (${userData.email}) - Current role: ${userData.role}`);
      
      if (userData.role !== 'parent') {
        await doc.ref.update({ role: 'parent', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
        console.log('✅ Updated role to "parent"');
      } else {
        console.log('✅ User is already parent');
      }
    });
    
  } catch (error) {
    console.error('Error:', error);
  }
}

updateUserRole();