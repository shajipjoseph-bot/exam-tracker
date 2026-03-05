/**
 * Gulf Exam Tracker - Firestore Data Seed Script
 * Imports colleges, exams, and cutoffs from BTECH-26 exports
 *
 * Usage:
 * 1. Get serviceAccountKey.json from Firebase Console
 * 2. Place in project root
 * 3. Update DATA_SOURCE_PATH if needed
 * 4. Run: node seed.cjs
 *
 * Data sources:
 * - exported_colleges.json (from BTECH-26)
 * - exported_exams.json (from BTECH-26)
 * - exported_cutoffs.json (from BTECH-26)
 * - exported_fees.json (from BTECH-26)
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

// Configuration
const DATA_SOURCE_PATH = '../btech26-app/data'; // Path to exported JSON files
const BATCH_SIZE = 25; // Firestore batch limit

// Initialize Firebase Admin
console.log('🔧 Initializing Firebase Admin SDK...');
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('❌ ERROR: serviceAccountKey.json not found in project root');
  console.error('');
  console.error('To get serviceAccountKey.json:');
  console.error('1. Go to Firebase Console');
  console.error('2. Project Settings → Service Accounts');
  console.error('3. Click "Generate New Private Key"');
  console.error('4. Save as serviceAccountKey.json in project root');
  process.exit(1);
}

const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

/**
 * Load JSON data from exported files
 */
function loadExportedData() {
  console.log('\n📂 Loading exported data files...');

  const dataPath = path.join(__dirname, DATA_SOURCE_PATH);

  if (!fs.existsSync(dataPath)) {
    console.error(`❌ Data directory not found: ${dataPath}`);
    console.error('Make sure exported files are in: ~/BTECH26/btech26-app/data/');
    process.exit(1);
  }

  let colleges = [];
  let exams = [];
  let cutoffs = [];
  let fees = [];

  try {
    const collegesFile = path.join(dataPath, 'exported_colleges.json');
    if (fs.existsSync(collegesFile)) {
      colleges = JSON.parse(fs.readFileSync(collegesFile, 'utf8'));
      console.log(`✅ Loaded ${colleges.length} colleges`);
    }

    const examsFile = path.join(dataPath, 'exported_exams.json');
    if (fs.existsSync(examsFile)) {
      exams = JSON.parse(fs.readFileSync(examsFile, 'utf8'));
      console.log(`✅ Loaded ${exams.length} exams`);
    }

    const cutoffsFile = path.join(dataPath, 'exported_cutoffs.json');
    if (fs.existsSync(cutoffsFile)) {
      cutoffs = JSON.parse(fs.readFileSync(cutoffsFile, 'utf8'));
      console.log(`✅ Loaded ${cutoffs.length} cutoff records`);
    }

    const feesFile = path.join(dataPath, 'exported_fees.json');
    if (fs.existsSync(feesFile)) {
      fees = JSON.parse(fs.readFileSync(feesFile, 'utf8'));
      console.log(`✅ Loaded ${fees.length} fee structures`);
    }

  } catch (error) {
    console.error('❌ Error loading exported data:', error.message);
    process.exit(1);
  }

  return { colleges, exams, cutoffs, fees };
}

/**
 * Seed colleges collection
 */
async function seedColleges(colleges) {
  console.log('\n📚 Seeding colleges collection...');

  let batch = db.batch();
  let count = 0;

  for (const college of colleges) {
    const collegeRef = db.collection('colleges').doc(college.collegeId);

    const collegeData = {
      id: college.collegeId,
      name: college.collegeName,
      state: college.state,
      city: college.city,
      type: college.type,
      stream: college.stream || 'N/A',
      nirf: college.nirf === 'N/A' ? null : college.nirf,
      location: {
        latitude: college.location?.latitude === 'N/A' ? null : college.location?.latitude,
        longitude: college.location?.longitude === 'N/A' ? null : college.location?.longitude,
        address: college.location?.address || 'N/A',
      },
      intake: {
        totalCSE: college.intake?.totalCSE || 0,
        dasaCSE: college.intake?.dasaCSE || 0,
        ciwgCSE: college.intake?.ciwgCSE || 0,
        nriDirectCSE: college.intake?.nriDirectCSE || 0,
      },
      fees: {
        general: college.fees?.general === 'N/A' ? null : college.fees?.general,
        dasa: college.fees?.dasa === 'N/A' ? null : college.fees?.dasa,
        ciwg: college.fees?.ciwg === 'N/A' ? null : college.fees?.ciwg,
        nriQuota: college.fees?.nriQuota === 'N/A' ? null : college.fees?.nriQuota,
        nriDirect: college.fees?.nriDirect === 'N/A' ? null : college.fees?.nriDirect,
      },
      website: college.website || 'N/A',
      dataStatus: 'imported',
      importedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    batch.set(collegeRef, collegeData);
    count++;

    // Firestore has a 500 operation limit per batch
    if (count % BATCH_SIZE === 0) {
      await batch.commit();
      console.log(`  ✓ ${count}/${colleges.length} colleges committed`);
      batch = db.batch(); // Create new batch after commit
    }
  }

  // Commit remaining
  if (count % BATCH_SIZE !== 0) {
    await batch.commit();
    console.log(`  ✓ All ${count} colleges committed`);
  }
}

/**
 * Seed exams collection
 */
async function seedExams(exams) {
  console.log('\n📋 Seeding exams collection...');

  let batch = db.batch();
  let count = 0;

  for (const exam of exams) {
    const examRef = db.collection('exams').doc(exam.examId);

    const examData = {
      id: exam.examId,
      name: exam.examName,
      category: exam.examCategory || 'N/A',
      registrationDeadline: exam.registrationDeadline === 'N/A' ? null : new Date(exam.registrationDeadline),
      examDate: exam.examDate === 'N/A' ? null : new Date(exam.examDate),
      fee: exam.fee || 0,
      mode: exam.mode || 'N/A',
      conductingBody: exam.conductingBody || 'N/A',
      linkedColleges: exam.linkedColleges || [],
      dataStatus: 'imported',
      importedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    batch.set(examRef, examData);
    count++;

    if (count % BATCH_SIZE === 0) {
      await batch.commit();
      console.log(`  ✓ ${count}/${exams.length} exams committed`);
      batch = db.batch(); // Create new batch after commit
    }
  }

  if (count % BATCH_SIZE !== 0) {
    await batch.commit();
    console.log(`  ✓ All ${count} exams committed`);
  }
}

/**
 * Seed cutoffs (attached to colleges)
 */
async function seedCutoffs(colleges, cutoffs) {
  console.log('\n🎯 Seeding cutoffs (attached to colleges)...');

  let count = 0;
  let batch = db.batch();

  // Group cutoffs by college
  const cutoffsByCollege = {};
  for (const cutoff of cutoffs) {
    if (!cutoffsByCollege[cutoff.collegeId]) {
      cutoffsByCollege[cutoff.collegeId] = [];
    }
    cutoffsByCollege[cutoff.collegeId].push(cutoff);
  }

  // Update colleges with their cutoffs
  for (const [collegeId, collegeCutoffs] of Object.entries(cutoffsByCollege)) {
    const collegeRef = db.collection('colleges').doc(collegeId);

    // Organize cutoffs by exam type and year
    const cutoffsData = {};
    for (const cutoff of collegeCutoffs) {
      const examType = cutoff.examType.toLowerCase();
      const year = cutoff.year || 2024;

      if (!cutoffsData[examType]) {
        cutoffsData[examType] = {};
      }

      cutoffsData[examType][year] = {
        general: cutoff.general === 'N/A' ? null : cutoff.general,
        keralaDomicile: cutoff.keralaDomicile === 'N/A' ? null : cutoff.keralaDomicile,
        dasa: cutoff.dasa === 'N/A' ? null : cutoff.dasa,
        ciwg: cutoff.ciwg === 'N/A' ? null : cutoff.ciwg,
        nriQuota: cutoff.nriQuota === 'N/A' ? null : cutoff.nriQuota,
        nriDirect: cutoff.nriDirect === 'N/A' ? null : cutoff.nriDirect,
      };
    }

    batch.update(collegeRef, { cutoffs: cutoffsData });
    count++;

    if (count % BATCH_SIZE === 0) {
      await batch.commit();
      console.log(`  ✓ ${count}/${Object.keys(cutoffsByCollege).length} colleges updated with cutoffs`);
      batch = db.batch(); // Create new batch after commit
    }
  }

  if (count % BATCH_SIZE !== 0) {
    await batch.commit();
    console.log(`  ✓ All ${count} colleges updated with cutoffs`);
  }

  console.log(`  Total cutoff records processed: ${cutoffs.length}`);
}

/**
 * Create seed metadata document
 */
async function createSeedMetadata() {
  console.log('\n📝 Creating seed metadata...');

  await db.collection('_metadata').doc('seed').set({
    seedDate: admin.firestore.FieldValue.serverTimestamp(),
    source: 'BTECH-26 Exports',
    collections: ['colleges', 'exams'],
    status: 'completed',
  });

  console.log('  ✓ Metadata created');
}

/**
 * Main execution
 */
async function main() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('🚀 GULF EXAM TRACKER - FIRESTORE DATA SEED');
  console.log('═══════════════════════════════════════════════════════');

  try {
    // Load data
    const { colleges, exams, cutoffs, fees } = loadExportedData();

    if (colleges.length === 0 || exams.length === 0) {
      console.error('\n❌ No data to seed. Check file paths and try again.');
      process.exit(1);
    }

    // Seed data
    await seedColleges(colleges);
    await seedExams(exams);
    await seedCutoffs(colleges, cutoffs);
    await createSeedMetadata();

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ SEEDING COMPLETE!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n📊 Summary:');
    console.log(`  ✓ Colleges: ${colleges.length}`);
    console.log(`  ✓ Exams: ${exams.length}`);
    console.log(`  ✓ Cutoffs: ${cutoffs.length} records`);
    console.log('\n🎯 Next Steps:');
    console.log('  1. Check Firestore Console to verify data');
    console.log('  2. Build the Exam Tracker page');
    console.log('  3. Build the College Browser page');
    console.log('  4. Create custom hooks (useColleges, useExams)');
    console.log('\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    console.error('\nStack trace:', error);
    process.exit(1);
  }
}

main();
