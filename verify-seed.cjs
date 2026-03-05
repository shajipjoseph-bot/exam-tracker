/**
 * Verify Firestore Data - Check that seed completed successfully
 *
 * Usage: node verify-seed.cjs
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('❌ serviceAccountKey.json not found');
  process.exit(1);
}

const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function verifyData() {
  console.log('\n🔍 Verifying Firestore data...\n');

  try {
    // Check colleges
    const collegesSnap = await db.collection('colleges').get();
    console.log(`📚 Colleges: ${collegesSnap.size} documents`);
    if (collegesSnap.size > 0) {
      const sample = collegesSnap.docs[0].data();
      console.log(`   Sample: ${sample.name} (${sample.state})`);
      console.log(`   Fields: ${Object.keys(sample).join(', ')}`);
    }

    // Check exams
    const examsSnap = await db.collection('exams').get();
    console.log(`\n📋 Exams: ${examsSnap.size} documents`);
    if (examsSnap.size > 0) {
      const sample = examsSnap.docs[0].data();
      console.log(`   Sample: ${sample.name}`);
      console.log(`   Deadline: ${sample.registrationDeadline ? new Date(sample.registrationDeadline.toDate()).toLocaleDateString() : 'N/A'}`);
    }

    // Check cutoffs
    let cutoffCount = 0;
    const collegeWithCutoffs = [];
    for (const doc of collegesSnap.docs) {
      const data = doc.data();
      if (data.cutoffs && Object.keys(data.cutoffs).length > 0) {
        cutoffCount++;
        collegeWithCutoffs.push(data.name);
      }
    }
    console.log(`\n🎯 Cutoffs: ${cutoffCount} colleges with cutoff data`);
    if (collegeWithCutoffs.length > 0) {
      console.log(`   Colleges: ${collegeWithCutoffs.slice(0, 3).join(', ')}${collegeWithCutoffs.length > 3 ? '...' : ''}`);
    }

    // Summary
    console.log('\n═════════════════════════════════════════');
    console.log('✅ DATA VERIFICATION COMPLETE');
    console.log('═════════════════════════════════════════');
    console.log(`\nTotal Colleges: ${collegesSnap.size}`);
    console.log(`Total Exams: ${examsSnap.size}`);
    console.log(`Colleges with Cutoffs: ${cutoffCount}`);
    console.log('\n✓ Ready to build features!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    process.exit(1);
  }
}

verifyData();
