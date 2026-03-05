# 🌱 Firestore Data Seed Guide

This guide explains how to populate your Firestore database with college and exam data from BTECH-26.

---

## 📋 Prerequisites

✅ **You already have:**
- BTECH-26 export files in `~/BTECH26/btech26-app/data/`
  - `exported_colleges.json` (59 colleges)
  - `exported_exams.json` (25 exams)
  - `exported_cutoffs.json` (25 cutoff records)
  - `exported_fees.json` (fee structures)

✅ **You need:**
- Firebase project created (from SETUP.md)
- Firestore database created (from SETUP.md)
- Service account key from Firebase Console

---

## 🔑 Step 1: Get Firebase Service Account Key

This is a special key that allows your Node.js script to write to Firestore (only use this locally, never in production).

### How to Download

1. **Go to Firebase Console**
   - https://console.firebase.google.com
   - Select your "gulf-exam-tracker" project

2. **Navigate to Service Accounts**
   - Click **⚙️ Project Settings** (top-right)
   - Go to **"Service Accounts"** tab
   - Click **"Generate New Private Key"**
   - A JSON file will download

3. **Save as serviceAccountKey.json**
   - Rename the file to `serviceAccountKey.json` (if needed)
   - Place it in your project root:
   ```
   ~/BTECH26/exam-tracker-app/serviceAccountKey.json
   ```

### ⚠️ Important Security Note

**NEVER commit this file to GitHub!**
- Already excluded in `.gitignore` ✅
- Contains sensitive credentials
- Only use locally for seeding
- Delete after development if you prefer

---

## 📥 Step 2: Install Firebase Admin SDK

The seed script needs `firebase-admin` package to write to Firestore.

```bash
cd ~/BTECH26/exam-tracker-app
npm install
```

This will install `firebase-admin` (already in package.json).

---

## 🚀 Step 3: Run the Seed Script

```bash
npm run seed
```

### What It Does

The script will:
1. ✅ Read exported JSON files from `../btech26-app/data/`
2. ✅ Create `/colleges` collection with 59 documents
3. ✅ Create `/exams` collection with 25 documents
4. ✅ Attach cutoff data to each college
5. ✅ Create metadata document
6. ✅ Display summary on completion

### Expected Output

```
═══════════════════════════════════════════════════════════
🚀 GULF EXAM TRACKER - FIRESTORE DATA SEED
═══════════════════════════════════════════════════════════

🔧 Initializing Firebase Admin SDK...
📂 Loading exported data files...
✅ Loaded 59 colleges
✅ Loaded 25 exams
✅ Loaded 25 cutoff records
✅ Loaded 59 fee structures

📚 Seeding colleges collection...
  ✓ 59 colleges committed

📋 Seeding exams collection...
  ✓ 25 exams committed

🎯 Seeding cutoffs (attached to colleges)...
  ✓ 23 colleges updated with cutoffs

📝 Creating seed metadata...
  ✓ Metadata created

═══════════════════════════════════════════════════════════
✅ SEEDING COMPLETE!
═══════════════════════════════════════════════════════════

📊 Summary:
  ✓ Colleges: 59
  ✓ Exams: 25
  ✓ Cutoffs: 25 records

🎯 Next Steps:
  1. Check Firestore Console to verify data
  2. Build the Exam Tracker page
  3. Build the College Browser page
  4. Create custom hooks (useColleges, useExams)

```

---

## ✅ Step 4: Verify the Data

After seeding, verify that data was imported correctly:

```bash
npm run verify-seed
```

### Expected Output

```
🔍 Verifying Firestore data...

📚 Colleges: 59 documents
   Sample: NIT Silchar (Assam)
   Fields: id, name, state, city, type, nirf, location, intake, fees, ...

📋 Exams: 25 documents
   Sample: JEE Main S1 2024
   Deadline: 2/15/2024

🎯 Cutoffs: 23 colleges with cutoff data
   Colleges: NIT Silchar, IIT Delhi, NIT Bombay...

═════════════════════════════════════════════════════════════
✅ DATA VERIFICATION COMPLETE
═════════════════════════════════════════════════════════════

Total Colleges: 59
Total Exams: 25
Colleges with Cutoffs: 23

✓ Ready to build features!
```

---

## 🔍 Step 5: View in Firebase Console

1. Go to **Firebase Console** → Your project
2. Click **Firestore Database** (left sidebar)
3. You should see two collections:
   - ✅ `/colleges` (59 documents)
   - ✅ `/exams` (25 documents)
   - ✅ Each college has a `cutoffs` field

### Explore Sample Data

Click on any college document to see its structure:
```json
{
  "id": "nit-silchar",
  "name": "NIT Silchar",
  "state": "Assam",
  "city": "Silchar",
  "type": "NIT",
  "nirf": 33,
  "intake": {
    "totalCSE": 60,
    "dasaCSE": 10,
    "ciwgCSE": 5,
    "nriDirectCSE": 0
  },
  "fees": {
    "general": 120000,
    "dasa": "$8000",
    "ciwg": 140000,
    ...
  },
  "cutoffs": {
    "jee_main": {
      2024: {
        "general": 15000,
        "dasa": 18000,
        "ciwg": 16500,
        ...
      }
    },
    ...
  }
}
```

---

## 🐛 Troubleshooting

### Error: "serviceAccountKey.json not found"

**Solution:**
1. Download serviceAccountKey.json from Firebase Console
2. Save in project root: `~/BTECH26/exam-tracker-app/`
3. Verify filename is exactly `serviceAccountKey.json`

### Error: "Data directory not found"

**Solution:**
1. Check that BTECH-26 exports exist: `~/BTECH26/btech26-app/data/`
2. Verify files:
   - `exported_colleges.json`
   - `exported_exams.json`
   - `exported_cutoffs.json`

### Error: "Permission denied (reading Firestore)"

**Solution:**
1. Check Firestore is in test mode (allows all read/write)
2. In Firebase Console → Firestore Database
3. Should say "Status: Running"
4. Rules should be in test mode (for development)

### Error: "Invalid JSON in exported files"

**Solution:**
1. Check that JSON files are valid
2. Try opening in VS Code to verify syntax
3. Make sure no trailing commas or syntax errors

### Seed ran but data not appearing

**Solution:**
1. Wait 10-15 seconds (Firestore eventual consistency)
2. Refresh Firebase Console
3. Run `npm run verify-seed` to check
4. Check browser console for errors

---

## 📊 Data Structure After Seeding

### Collections Created

```
firestore/
├── colleges/          (59 documents)
│   ├── nit-silchar
│   │   ├── id, name, state, city, type
│   │   ├── nirf, location, intake
│   │   ├── fees: {general, dasa, ciwg, nriQuota, ...}
│   │   ├── website, dataStatus
│   │   └── cutoffs: {
│   │       jee_main: { 2024: {general, dasa, ciwg, ...} },
│   │       comedk: { 2024: {...} },
│   │       ...
│   │     }
│   ├── iit-delhi
│   ├── ...
│   └── [59 total]
│
├── exams/            (25 documents)
│   ├── jee-main-s1
│   │   ├── id, name, category
│   │   ├── registrationDeadline, examDate
│   │   ├── fee, mode, conductingBody
│   │   └── linkedColleges: [college IDs]
│   ├── bitsat-2024
│   ├── ...
│   └── [25 total]
│
└── _metadata/
    └── seed
        ├── seedDate
        ├── source: "BTECH-26 Exports"
        └── status: "completed"
```

---

## 🎯 What Each Field Means

### College Fields
| Field | Type | Example | Use |
|-------|------|---------|-----|
| `id` | string | "nit-silchar" | Unique identifier |
| `name` | string | "NIT Silchar" | Display name |
| `state` | string | "Assam" | Filtering, grouping |
| `type` | string | "NIT" | Category filtering |
| `nirf` | number | 33 | Ranking, sorting |
| `intake.totalCSE` | number | 60 | Seats available |
| `fees.general` | number | 120000 | Cost comparison |
| `cutoffs.jee_main.2024.general` | number | 15000 | Eligibility check |

### Exam Fields
| Field | Type | Example | Use |
|-------|------|---------|-----|
| `id` | string | "jee-main-s1" | Unique identifier |
| `name` | string | "JEE Main S1 2024" | Display name |
| `registrationDeadline` | timestamp | Feb 15, 2024 | Deadline reminders |
| `examDate` | timestamp | April 2, 2024 | Calendar display |
| `fee` | number | 650 | Total cost calculation |
| `linkedColleges` | array | [50+ college IDs] | Which colleges accept this exam |

---

## 🔄 Updating/Re-seeding Data

### Scenario: Imported wrong data?

**Option 1: Delete and re-seed**
```bash
# 1. Manually delete collections in Firebase Console
#    - Delete /colleges
#    - Delete /exams
#    - Delete /_metadata

# 2. Re-run seed
npm run seed
```

**Option 2: Update specific data**

Edit `seed.cjs` to update only certain fields, then run again.

### Scenario: Adding new colleges later?

1. Add new college to BTECH-26 exports
2. Export new JSON
3. Modify `seed.cjs` to handle incremental updates
4. Or manually add via Firebase Console

---

## 🚀 Next Steps After Seeding

Once data is in Firestore:

### 1. Create Custom Hooks
- `useColleges()` - fetch all colleges
- `useExams()` - fetch all exams
- `useCutoffs()` - fetch cutoffs for a college
- `useStudentData()` - fetch user-specific data

### 2. Build Exam Tracker Page
- List exams from Firestore
- Allow add/remove
- Show exam details (deadline, fee, date)

### 3. Build College Browser Page
- List all 59 colleges
- Filter by state, type, NIRF rank
- Show college details
- Add to shortlist feature

### 4. Build Other Features
- Calendar (exam dates from Firestore)
- Results Analysis (compare rank vs cutoffs)
- Eligibility Checker (auto-calculate based on exam results)
- College Comparison (side-by-side details)

---

## 📚 Firestore Best Practices

### For Reading Data
```javascript
// ✅ GOOD: Listen to changes in real-time
const [colleges, setColleges] = useState([]);
useEffect(() => {
  const unsubscribe = db.collection('colleges')
    .onSnapshot(snapshot => {
      setColleges(snapshot.docs.map(doc => doc.data()));
    });
  return unsubscribe;
}, []);

// ❌ AVOID: Multiple reads
for (const collegeId of collegeIds) {
  db.collection('colleges').doc(collegeId).get(); // Expensive!
}
```

### For Filtering Data
```javascript
// ✅ GOOD: Use Firestore queries
db.collection('colleges')
  .where('state', '==', 'Karnataka')
  .where('type', '==', 'NIT')
  .get();

// ❌ AVOID: Fetch all and filter in JavaScript
db.collection('colleges').get()
  .then(snapshot => {
    // Fetches all 59 colleges, then filters
    snapshot.docs.filter(doc => doc.data().state === 'Karnataka');
  });
```

---

## ✨ You're Ready!

Once seeding is complete:
- ✅ 59 colleges in database
- ✅ 25 exams in database
- ✅ Cutoff data attached to colleges
- ✅ Ready to build features

**Next Step:** Build the `useColleges()` and `useExams()` custom hooks

---

**Questions?** Check the main README.md or PROJECT_STATUS.md
