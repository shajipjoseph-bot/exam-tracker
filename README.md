# 🎯 Gulf Exam Tracker

A comprehensive web application for students navigating engineering college admissions in the Gulf region. Track exams, compare colleges, calculate eligibility, and make informed decisions about your engineering future.

## 🚀 Features

### Phase 1 (MVP - In Progress)
- ✅ Google Authentication
- ✅ Category Selector (General, Kerala, DASA, CIWG, NRI, etc.)
- ✅ Dashboard with quick stats
- 🔄 Exam Tracker (coming soon)
- 🔄 College Browser (coming soon)
- 🔄 Exam Calendar (coming soon)

### Phase 2 & Beyond
- Document Storage & Hall Tickets
- Results Analysis & Eligibility Checker
- Probability Calculator
- College Comparison Tool
- Counseling Tracker
- Advanced Analytics

## 🛠 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Auth, Firestore)
- **Routing**: React Router v6
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 16+ and npm
- Google Account (for authentication)
- Firebase Project (create at https://firebase.google.com)

## ⚙️ Setup Instructions

### 1. Clone the Repository
```bash
cd ~/BTECH26/exam-tracker-app
npm install
```

### 2. Create Firebase Project
1. Go to https://firebase.google.com
2. Click "Get Started"
3. Create a new project (name it something like "gulf-exam-tracker")
4. Enable Google Sign-in in Authentication
5. Create a Firestore Database (Start in test mode)
6. Copy your Firebase config

### 3. Configure Environment Variables
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Firebase credentials:
```
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
...
```

### 4. Seed Sample Data
```bash
# TODO: Create seed script to import data from exported_colleges.json
```

### 5. Run Development Server
```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## 📁 Project Structure

```
src/
├── pages/              # Page components
│   ├── LoginPage.jsx
│   ├── CategorySelector.jsx
│   ├── Dashboard.jsx
│   ├── ExamTracker.jsx
│   ├── CollegeBrowser.jsx
│   ├── ExamCalendar.jsx
│   ├── DocumentStorage.jsx
│   ├── ResultsAnalysis.jsx
│   ├── CounselingTracker.jsx
│   ├── ProbabilityCalculator.jsx
│   └── ComparisonView.jsx
├── components/        # Reusable components
│   ├── Navigation.jsx
│   ├── Loading.jsx
│   ├── ExamCard.jsx
│   ├── CollegeCard.jsx
│   └── ...
├── hooks/            # Custom React hooks
│   ├── useExams.js
│   ├── useColleges.js
│   ├── useStudentData.js
│   └── useCategory.js
├── utils/            # Utility functions
│   ├── calculateEligibility.js
│   ├── calculateProbability.js
│   └── formatData.js
├── firebase.js       # Firebase configuration
├── App.jsx           # Main app component
└── main.jsx          # React entry point
```

## 🗄️ Firestore Schema

### Collections
```
/users/{userId}
  - email
  - displayName
  - categories: ["general", "dasa", ...]
  - createdAt
  - updatedAt

/colleges/{collegeId}
  - name
  - state
  - city
  - type: "NIT|IIIT|Private|..."
  - nirf: number
  - intake: {totalCSE, dasaCSE, ciwgCSE, nriDirectCSE}
  - fees: {general, dasa, ciwg, nri_quota, nri_direct}
  - website
  - location: {latitude, longitude}
  - placement: {percent, avgSalary, topRecruiters}

/exams/{examId}
  - name
  - category: "josaa|aieee|bitsat|..."
  - registrationDeadline: timestamp
  - examDate: timestamp
  - fee: number
  - mode: "online|offline|hybrid"
  - conductingBody
  - linkedColleges: []

/cutoffs/{cutoffId}
  - collegeId
  - collegeName
  - examType
  - year: number
  - general: number
  - dasa: number
  - ciwg: number
  - nri_quota: number
```

## 🚀 Deployment

### Deploy to Vercel
```bash
npm run build
vercel deploy
```

### Environment Variables in Vercel
Add the same Firebase config to Vercel project settings.

## 📊 Data Import

Import sample data from BTECH-26 exports:
```bash
# TODO: Create import script
# Will use exported_colleges.json, exported_exams.json, etc.
```

## 🤝 Contributing

This is a personal project. For contributions or suggestions, contact the maintainer.

## 📄 License

MIT License - Feel free to use for educational purposes.

## 🆘 Support

For issues or questions:
1. Check the GitHub Issues
2. Review the documentation
3. Contact the maintainer

## 🎯 Roadmap

- [ ] Phase 1: MVP (exams, colleges, categories) - 1-2 weeks
- [ ] Phase 2: Results analysis & eligibility - 2 weeks
- [ ] Phase 3: Calendar & document storage - 1 week
- [ ] Phase 4: Advanced calculators & analytics - 2 weeks
- [ ] Phase 5: Mobile optimization & polish - 1 week

## 📈 Version History

- **v0.1.0** (In Progress) - Initial MVP setup
  - Project scaffold
  - Authentication
  - Category selector
  - Dashboard stub
