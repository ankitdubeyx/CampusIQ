/**
 * ==============================================================================
 * CampusIQ - 2,000 Students Comprehensive Multi-Format Dataset Generator
 * ==============================================================================
 * Generates 2,000 realistic, production-grade student records across all supported
 * data formats (CSV, XLSX, Hierarchical JSON, Flat JSON, TSV) representing
 * 4 distinct student personas across 6 engineering departments and 4 academic batches.
 * ==============================================================================
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const XLSX = require('../public/xlsx.full.min.js');

const firstNames = [
  'Aarav', 'Ananya', 'Rohan', 'Priya', 'Aditya', 'Sneha', 'Vikram', 'Isha',
  'Kunal', 'Neha', 'Kabir', 'Riya', 'Arjun', 'Meera', 'Dev', 'Pooja',
  'Siddharth', 'Kavya', 'Rahul', 'Tanvi', 'Ayush', 'Diya', 'Manish', 'Shreya',
  'Nikhil', 'Simran', 'Varun', 'Anushka', 'Harsh', 'Tara', 'Rishi', 'Kritika',
  'Abhishek', 'Swati', 'Gaurav', 'Aditi', 'Pranav', 'Nandini', 'Karan', 'Sanjana',
  'Yash', 'Bhavna', 'Akash', 'Shruti', 'Deepak', 'Payal', 'Tushar', 'Vidya',
  'Suresh', 'Mallika', 'Armaan', 'Rhea', 'Dhruv', 'Kiara', 'Ishaan', 'Avani',
  'Samar', 'Navya', 'Reyansh', 'Anvi', 'Advait', 'Myra', 'Shaurya', 'Aanya',
  'Vivaan', 'Siya', 'Aryan', 'Samaira', 'Vihaan', 'Ira', 'Kabir', 'Prisha',
  'Atharv', 'Aarohi', 'Aadhav', 'Anika', 'Aayush', 'Saumya', 'Tejas', 'Riddhi'
];

const lastNames = [
  'Sharma', 'Verma', 'Patel', 'Iyer', 'Gupta', 'Singh', 'Reddy', 'Mehta',
  'Nair', 'Joshi', 'Chopra', 'Rao', 'Bose', 'Kulkarni', 'Deshmukh', 'Saxena',
  'Mishra', 'Bhat', 'Malhotra', 'Chatterjee', 'Agarwal', 'Pillai', 'Menon', 'Bansal',
  'Ghosh', 'Pandey', 'Chauhan', 'Shetty', 'Venkatesh', 'Jain', 'Trivedi', 'Bhattacharya',
  'Sengupta', 'Mukherjee', 'Dubey', 'Soni', 'Kashyap', 'Choudhury', 'Pandit', 'Thakur'
];

const departments = [
  {
    name: 'Computer Science & Engineering',
    code: 'CSE',
    hod: 'Dr. Kavita Verma',
    classes: ['CSE-A', 'CSE-B', 'CSE-C', 'CSE-D'],
    mentors: ['Prof. Amit Sharma', 'Prof. Sneha Kulkarni', 'Prof. Arvind Swaminathan', 'Prof. Rohit Bhat']
  },
  {
    name: 'Information Technology',
    code: 'IT',
    hod: 'Dr. Rajiv Sen',
    classes: ['IT-A', 'IT-B', 'IT-C'],
    mentors: ['Prof. Rajesh Nair', 'Prof. Deepa Nambiar', 'Prof. Meenakshi Soni']
  },
  {
    name: 'Data Science & Artificial Intelligence',
    code: 'DSAI',
    hod: 'Dr. Sunita Rao',
    classes: ['DSAI-A', 'DSAI-B', 'DSAI-C'],
    mentors: ['Prof. Siddharth Joshi', 'Prof. Varun Saxena', 'Prof. Pallavi Ghosh']
  },
  {
    name: 'Electronics & Communication Engineering',
    code: 'ECE',
    hod: 'Dr. Vikram Bose',
    classes: ['ECE-A', 'ECE-B', 'ECE-C'],
    mentors: ['Prof. Ananya Iyer', 'Prof. Alok Mukherjee', 'Prof. Sunita Deshmukh']
  },
  {
    name: 'Electrical & Electronics Engineering',
    code: 'EEE',
    hod: 'Dr. Meenakshi Sundaram',
    classes: ['EEE-A', 'EEE-B'],
    mentors: ['Prof. Harish Chandra', 'Prof. Suresh Raina', 'Prof. Pooja Trivedi']
  },
  {
    name: 'Mechanical Engineering',
    code: 'MECH',
    hod: 'Dr. Harish Chandra',
    classes: ['MECH-A', 'MECH-B'],
    mentors: ['Prof. Rakesh Kulkarni', 'Prof. Manoj Pandey', 'Prof. Swati Bansal']
  }
];

const batchConfigs = [
  { batch: '2021-2025', semester: 7, batchHead: 'Prof. Suresh Raina' },
  { batch: '2022-2026', semester: 5, batchHead: 'Prof. Alok Mukherjee' },
  { batch: '2023-2027', semester: 3, batchHead: 'Prof. Deepa Nambiar' },
  { batch: '2024-2028', semester: 1, batchHead: 'Prof. Rakesh Kulkarni' }
];

const certificationsLibrary = [
  { name: 'AWS Certified Solutions Architect - Associate', provider: 'Amazon Web Services' },
  { name: 'Google Cloud Associate Cloud Engineer', provider: 'Google Cloud' },
  { name: 'Certified Kubernetes Administrator (CKA)', provider: 'Linux Foundation' },
  { name: 'Meta Full-Stack Developer Professional Certificate', provider: 'Meta' },
  { name: 'Deep Learning Specialization (DeepLearning.AI)', provider: 'Coursera' },
  { name: 'IBM Data Science Professional Certificate', provider: 'IBM' },
  { name: 'Microsoft Certified: Azure Fundamentals (AZ-900)', provider: 'Microsoft' },
  { name: 'Oracle Certified Professional: Java SE 17 Developer', provider: 'Oracle' },
  { name: 'HashiCorp Certified: Terraform Associate', provider: 'HashiCorp' },
  { name: 'TensorFlow Developer Certificate', provider: 'Google' }
];

const clubOptions = [
  ['Coding Club', 'Open Source Developers Society'],
  ['Robotics & IoT Club', 'AI Research Group'],
  ['Placement Cell Student Volunteer', 'Literary Society'],
  ['Debate Society', 'Class Representative'],
  ['Competitive Programming Club', 'Google Developer Student Club (GDSC)'],
  ['Cultural Committee', 'Web Development Club'],
  ['Sports Club', 'Tech Fest Organizing Core'],
  ['Peer Academic Tutoring Cell', 'Mathematical Modeling Society'],
  ['Cybersecurity & CTF Team', 'Cloud Computing Chapter']
];

function randomChoice(arr, seed) {
  return arr[seed % arr.length];
}

function seededFloat(min, max, seed, decimals = 1) {
  const pseudo = ((seed * 9301 + 49297) % 233280) / 233280;
  const val = pseudo * (max - min) + min;
  return parseFloat(val.toFixed(decimals));
}

function seededInt(min, max, seed) {
  const pseudo = ((seed * 9301 + 49297) % 233280) / 233280;
  return Math.floor(pseudo * (max - min + 1)) + min;
}

console.log('Generating 2,000 student records across all supported formats...');

const hierarchicalRecords = [];
const flatRecords = [];

for (let i = 1; i <= 2000; i++) {
  const idNum = String(i).padStart(4, '0');
  const id = `STU${idNum}`;

  // Deterministic name generation
  const fName = randomChoice(firstNames, i * 7 + 13);
  const lName = randomChoice(lastNames, i * 11 + 29);
  const fullName = `${fName} ${lName}`;
  const email = `${fName.toLowerCase()}.${lName.toLowerCase()}${i}@university.edu`;

  // Department & hierarchy
  const deptObj = departments[(i - 1) % departments.length];
  const department = deptObj.name;
  const deptCode = deptObj.code;
  const hod = deptObj.hod;
  const studentClass = deptObj.classes[(i - 1) % deptObj.classes.length];
  const mentor = deptObj.mentors[(i - 1) % deptObj.mentors.length];
  const school = 'School of Engineering & Computing';
  const dean = 'Dr. Arthur Pendelton';

  // Batch
  const batchObj = batchConfigs[(i - 1) % batchConfigs.length];
  const batch = batchObj.batch;
  const semester = batchObj.semester;
  const batchHead = batchObj.batchHead;

  // Persona Assignment:
  // 1-400 (20%): High Academic / Low Placement
  // 401-900 (25%): Low Attendance / High Skills (Hacker)
  // 901-1700 (40%): Average All-Rounders
  // 1701-2000 (15%): Critical Retention Vulnerability
  let persona;
  let cgpa, backlogs, midsem, endsem;
  let classAttn, eventsAttn, remedialAttn, extraAttn, overallAttn, attnStatus;
  let lmsFrequency, lmsHours, assignmentsOnTime;
  let hackathons, hackathonWins, clubs;
  let mockInterview, technicalRound, hrRound, placementStatus;
  let codingScore, languages, leetcode, certCount, certs;
  let facultyFeedback, mentorFeedback, strengths, areasForImprovement;

  if (i <= 400) {
    // -------------------------------------------------------------------------
    // Persona 1: High Academic / Low Placement (20%)
    // -------------------------------------------------------------------------
    persona = 'High Academic / Low Placement';
    cgpa = seededFloat(8.8, 9.85, i * 3, 2);
    backlogs = 0;
    midsem = seededInt(88, 99, i * 5);
    endsem = seededInt(89, 99, i * 7);

    classAttn = seededFloat(88.0, 97.5, i * 13, 1);
    eventsAttn = seededFloat(85.0, 95.0, i * 17, 1);
    remedialAttn = seededFloat(90.0, 98.0, i * 19, 1);
    extraAttn = seededFloat(82.0, 92.0, i * 23, 1);
    overallAttn = parseFloat(((classAttn * 0.6) + (eventsAttn * 0.15) + (remedialAttn * 0.15) + (extraAttn * 0.10)).toFixed(1));
    attnStatus = 'Excellent Attendance (Compliant)';

    lmsFrequency = randomChoice(['Daily (6-7 days/week)', 'Daily (5-6 days/week)'], i);
    lmsHours = seededFloat(15.0, 24.0, i * 29, 1);
    assignmentsOnTime = seededInt(95, 100, i * 31);

    hackathons = seededInt(0, 1, i * 37);
    hackathonWins = 0;
    clubs = randomChoice(clubOptions.slice(0, 4), i * 41);

    mockInterview = seededInt(28, 54, i * 43); // Placement Deficit!
    technicalRound = seededInt(42, 66, i * 47);
    hrRound = seededInt(28, 52, i * 53);
    placementStatus = 'Needs Intensive Soft-Skill & Mock Interview Scaffolding';

    codingScore = seededInt(52, 68, i * 59);
    languages = randomChoice([
      ['C++', 'Java'],
      ['Python', 'SQL'],
      ['Java', 'C'],
      ['C++', 'Python']
    ], i * 61);
    leetcode = seededInt(35, 95, i * 67);
    certCount = 1;
    certs = [
      {
        course_name: randomChoice(certificationsLibrary, i).name,
        completion_status: 'Completed',
        score: seededInt(88, 98, i * 71)
      }
    ];

    facultyFeedback = 'Consistently tops theoretical and laboratory assessments. Punctual, disciplined, and maintains stellar attendance.';
    mentorFeedback = 'Exceptional conceptual foundation but experiences anxiety under timed live interview settings. Immediate soft-skill and mock interview coaching recommended.';
    strengths = ['Advanced theoretical mastery', 'Flawless academic compliance', 'Consistent high exam marks'];
    areasForImprovement = ['Live technical interviews', 'Spontaneous communication and HR readiness', 'Open-source practical building'];

  } else if (i <= 900) {
    // -------------------------------------------------------------------------
    // Persona 2: Low Attendance / High Skills (Hacker) (25%)
    // -------------------------------------------------------------------------
    persona = 'Low Attendance / High Skills';
    cgpa = seededFloat(6.4, 7.7, i * 3, 2);
    backlogs = seededInt(0, 1, i * 5);
    midsem = seededInt(68, 82, i * 7);
    endsem = seededInt(70, 85, i * 11);

    // CRITICAL: Attendance below 75% threshold!
    classAttn = seededFloat(52.0, 73.0, i * 13, 1);
    eventsAttn = seededFloat(60.0, 80.0, i * 17, 1);
    remedialAttn = seededFloat(55.0, 72.0, i * 19, 1);
    extraAttn = seededFloat(75.0, 95.0, i * 23, 1);
    overallAttn = parseFloat(((classAttn * 0.6) + (eventsAttn * 0.15) + (remedialAttn * 0.15) + (extraAttn * 0.10)).toFixed(1));
    attnStatus = 'Statutory Attendance Debarment Warning (<75%)';

    lmsFrequency = randomChoice(['1-2 days/week', 'Occasional (2-3 days/week)'], i);
    lmsHours = seededFloat(3.0, 7.5, i * 29, 1);
    assignmentsOnTime = seededInt(62, 78, i * 31);

    hackathons = seededInt(3, 8, i * 37);
    hackathonWins = seededInt(1, 4, i * 41);
    clubs = randomChoice(clubOptions.slice(4, 9), i * 43);

    mockInterview = seededInt(84, 98, i * 47); // Top-tier placement readiness!
    technicalRound = seededInt(88, 99, i * 53);
    hrRound = seededInt(82, 95, i * 59);
    placementStatus = 'Ready for Top Tier-1 Tech Placements';

    codingScore = seededInt(84, 99, i * 61); // Elite coding skills!
    languages = randomChoice([
      ['Python', 'Rust', 'Docker', 'Go'],
      ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      ['C++', 'Kubernetes', 'Python', 'AWS'],
      ['Go', 'Kafka', 'GraphQL', 'Linux']
    ], i * 67);
    leetcode = seededInt(280, 640, i * 71);
    certCount = 3;
    certs = [
      {
        course_name: randomChoice(certificationsLibrary, i * 2).name,
        completion_status: 'Completed',
        score: seededInt(90, 99, i * 73)
      },
      {
        course_name: randomChoice(certificationsLibrary, i * 3).name,
        completion_status: 'Completed',
        score: seededInt(92, 98, i * 79)
      }
    ];

    facultyFeedback = 'Frequently absent from early morning lectures and departmental events. Must remediate attendance deficit to avert statutory exam debarment.';
    mentorFeedback = 'Elite coder and builder with production repositories on GitHub. Solves LeetCode Hard problems with ease. Recommend project-based attendance waiver.';
    strengths = ['Advanced algorithms & system design', 'Proven hackathon champion', 'Full-stack & cloud architecture'];
    areasForImprovement = ['Classroom attendance compliance (<75%)', 'On-time LMS assignment submission', 'Theoretical coursework review'];

  } else if (i <= 1700) {
    // -------------------------------------------------------------------------
    // Persona 3: Average All-Rounders (40%)
    // -------------------------------------------------------------------------
    persona = 'Average All-Rounders';
    cgpa = seededFloat(7.3, 8.45, i * 3, 2);
    backlogs = seededInt(0, 1, i * 5);
    midsem = seededInt(74, 86, i * 7);
    endsem = seededInt(76, 88, i * 11);

    classAttn = seededFloat(77.0, 88.0, i * 13, 1);
    eventsAttn = seededFloat(76.0, 88.0, i * 17, 1);
    remedialAttn = seededFloat(78.0, 89.0, i * 19, 1);
    extraAttn = seededFloat(75.0, 86.0, i * 23, 1);
    overallAttn = parseFloat(((classAttn * 0.6) + (eventsAttn * 0.15) + (remedialAttn * 0.15) + (extraAttn * 0.10)).toFixed(1));
    attnStatus = 'Good Academic Standing (Compliant)';

    lmsFrequency = randomChoice(['3-4 days/week', 'Regular (4-5 days/week)'], i);
    lmsHours = seededFloat(8.5, 14.0, i * 29, 1);
    assignmentsOnTime = seededInt(84, 94, i * 31);

    hackathons = seededInt(1, 3, i * 37);
    hackathonWins = seededInt(0, 1, i * 41);
    clubs = randomChoice(clubOptions, i * 43);

    mockInterview = seededInt(68, 82, i * 47);
    technicalRound = seededInt(70, 84, i * 53);
    hrRound = seededInt(68, 85, i * 59);
    placementStatus = 'On Track (Balanced Potential)';

    codingScore = seededInt(68, 82, i * 61);
    languages = randomChoice([
      ['Java', 'SQL', 'JavaScript'],
      ['Python', 'HTML/CSS', 'MySQL'],
      ['C++', 'Python', 'React'],
      ['JavaScript', 'Node.js', 'MongoDB']
    ], i * 67);
    leetcode = seededInt(120, 240, i * 71);
    certCount = 2;
    certs = [
      {
        course_name: randomChoice(certificationsLibrary, i).name,
        completion_status: 'Completed',
        score: seededInt(78, 89, i * 73)
      }
    ];

    facultyFeedback = 'Dependable and cooperative student with steady attendance and reliable coursework submission.';
    mentorFeedback = 'Solid fundamentals with strong team collaboration. Advised to practice advanced dynamic programming to crack top-bracket campus drives.';
    strengths = ['Balanced overall profile', 'Consistent academic progress', 'Effective team player'];
    areasForImprovement = ['Advanced competitive coding speed', 'Complex system design depth'];

  } else {
    // -------------------------------------------------------------------------
    // Persona 4: Critical Retention Vulnerability (15%)
    // -------------------------------------------------------------------------
    persona = 'Critical Retention Vulnerability';
    cgpa = seededFloat(4.3, 5.8, i * 3, 2);
    backlogs = seededInt(2, 5, i * 5); // Multiple Active Arrears!
    midsem = seededInt(35, 58, i * 7);
    endsem = seededInt(38, 62, i * 11);

    // Severe attendance deficit
    classAttn = seededFloat(34.0, 64.0, i * 13, 1);
    eventsAttn = seededFloat(40.0, 60.0, i * 17, 1);
    remedialAttn = seededFloat(35.0, 58.0, i * 19, 1);
    extraAttn = seededFloat(30.0, 55.0, i * 23, 1);
    overallAttn = parseFloat(((classAttn * 0.6) + (eventsAttn * 0.15) + (remedialAttn * 0.15) + (extraAttn * 0.10)).toFixed(1));
    attnStatus = 'Critical Statutory Debarment Alert (<65%)';

    lmsFrequency = randomChoice(['Rarely (0-1 day/week)', 'Inactive (Last active 2 weeks ago)'], i);
    lmsHours = seededFloat(1.2, 4.8, i * 29, 1);
    assignmentsOnTime = seededInt(32, 58, i * 31);

    hackathons = 0;
    hackathonWins = 0;
    clubs = ['None (Disengaged)'];

    mockInterview = seededInt(22, 44, i * 47);
    technicalRound = seededInt(25, 48, i * 53);
    hrRound = seededInt(20, 45, i * 59);
    placementStatus = 'Critical Academic & Placement Intervention Required';

    codingScore = seededInt(26, 48, i * 61);
    languages = randomChoice([
      ['C (Beginner)'],
      ['Python (Basics)'],
      ['HTML/CSS'],
      ['Java (Beginner)']
    ], i * 67);
    leetcode = seededInt(10, 45, i * 71);
    certCount = 0;
    certs = [];

    facultyFeedback = 'Persistent non-attendance and unsubmitted lab assignments. At imminent risk of semester debarment and academic probation.';
    mentorFeedback = 'Urgent parental conference and counseling intervention required. High risk of course non-completion. Prescribed immediate remedial bridge modules.';
    strengths = ['Responds positively to one-on-one counseling'];
    areasForImprovement = ['Immediate attendance recovery', 'Clearance of multiple active backlogs', 'LMS engagement & basic coding practice'];
  }

  // Hierarchical JSON Format (Universal 7-Pillar CampusIQ Spec)
  const hierarchicalStudent = {
    id,
    name: fullName,
    email,
    school,
    dean,
    department,
    hod,
    batch,
    batchHead,
    class: studentClass,
    mentor,
    persona,
    categories: {
      academic: {
        cgpa,
        backlogs,
        semester,
        exam_scores: {
          midsem,
          endsem
        }
      },
      attendance: {
        overall: overallAttn,
        classes: classAttn,
        events: eventsAttn,
        remedial: remedialAttn,
        extracurricular: extraAttn,
        overallPercentage: overallAttn,
        status: attnStatus
      },
      lms: {
        loginFrequency: lmsFrequency,
        weeklyHours: lmsHours,
        assignmentsSubmittedOnTimePercentage: assignmentsOnTime
      },
      engagement: {
        hackathonsParticipated: hackathons,
        hackathonWins,
        clubsOrActivities: clubs
      },
      placement: {
        mockInterviewScore: mockInterview,
        technicalRoundScore: technicalRound,
        hrRoundScore: hrRound,
        readinessStatus: placementStatus
      },
      skills: {
        codingAssessmentScore: codingScore,
        primaryLanguages: languages,
        leetcodeProblemsSolved: leetcode,
        certificationsCount: certCount,
        certifications: certs
      },
      feedback: {
        facultyFeedback,
        mentorFeedback,
        strengths,
        areasForImprovement
      }
    }
  };

  hierarchicalRecords.push(hierarchicalStudent);

  // Tabular Flat Format (Ideal for CSV, TSV, and Excel Spreadsheets)
  const flatStudent = {
    id,
    name: fullName,
    email,
    school,
    dean,
    department,
    hod,
    batch,
    batch_head: batchHead,
    class: studentClass,
    mentor,
    persona,
    semester,
    cgpa,
    backlogs,
    midsem_score: midsem,
    endsem_score: endsem,
    attendance_overall: overallAttn,
    attendance_classes: classAttn,
    attendance_events: eventsAttn,
    attendance_remedial: remedialAttn,
    attendance_extracurricular: extraAttn,
    attendance_status: attnStatus,
    lms_frequency: lmsFrequency,
    lms_weekly_hours: lmsHours,
    assignments_ontime_pct: assignmentsOnTime,
    hackathons_participated: hackathons,
    hackathon_wins: hackathonWins,
    clubs_activities: Array.isArray(clubs) ? clubs.join('; ') : clubs,
    placement_readiness_score: mockInterview,
    technical_round_score: technicalRound,
    hr_round_score: hrRound,
    placement_readiness_status: placementStatus,
    coding_assessment_score: codingScore,
    primary_languages: Array.isArray(languages) ? languages.join(', ') : languages,
    leetcode_problems_solved: leetcode,
    certifications_count: certCount,
    faculty_feedback: facultyFeedback,
    mentor_feedback: mentorFeedback
  };

  flatRecords.push(flatStudent);
}

// Ensure output directories exist
const dataDir = path.join(__dirname, 'sample_datasets_2000');
const publicDir = path.join(__dirname, '..', 'public', 'samples');
const artifactDir = '/Users/ankitdubeyx/.gemini/antigravity/brain/620aba91-1c1f-4ebc-809d-53fdd6eb96f6';

[dataDir, publicDir, artifactDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// 1. JSON (Hierarchical 7-Vector)
const jsonHierarchicalStr = JSON.stringify(hierarchicalRecords, null, 2);
fs.writeFileSync(path.join(dataDir, 'students_2000.json'), jsonHierarchicalStr, 'utf8');
fs.writeFileSync(path.join(publicDir, 'students_2000.json'), jsonHierarchicalStr, 'utf8');
fs.writeFileSync(path.join(artifactDir, 'students_2000.json'), jsonHierarchicalStr, 'utf8');
console.log('✅ Generated students_2000.json (Hierarchical JSON)');

// 2. JSON (Flat Tabular)
const jsonFlatStr = JSON.stringify(flatRecords, null, 2);
fs.writeFileSync(path.join(dataDir, 'students_2000_flat.json'), jsonFlatStr, 'utf8');
fs.writeFileSync(path.join(publicDir, 'students_2000_flat.json'), jsonFlatStr, 'utf8');
fs.writeFileSync(path.join(artifactDir, 'students_2000_flat.json'), jsonFlatStr, 'utf8');
console.log('✅ Generated students_2000_flat.json (Flat Tabular JSON)');

// 3. CSV (Comma-Separated Values)
const csvHeaders = Object.keys(flatRecords[0]);
function escapeCsv(val) {
  if (val === null || val === undefined) return '';
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
const csvRows = [csvHeaders.join(',')];
for (const row of flatRecords) {
  csvRows.push(csvHeaders.map(h => escapeCsv(row[h])).join(','));
}
const csvContent = csvRows.join('\r\n');
fs.writeFileSync(path.join(dataDir, 'students_2000.csv'), csvContent, 'utf8');
fs.writeFileSync(path.join(publicDir, 'students_2000.csv'), csvContent, 'utf8');
fs.writeFileSync(path.join(artifactDir, 'students_2000.csv'), csvContent, 'utf8');
console.log('✅ Generated students_2000.csv (Comma-Separated Values)');

// 4. TSV (Tab-Separated Values)
function escapeTsv(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
}
const tsvRows = [csvHeaders.join('\t')];
for (const row of flatRecords) {
  tsvRows.push(csvHeaders.map(h => escapeTsv(row[h])).join('\t'));
}
const tsvContent = tsvRows.join('\r\n');
fs.writeFileSync(path.join(dataDir, 'students_2000.tsv'), tsvContent, 'utf8');
fs.writeFileSync(path.join(publicDir, 'students_2000.tsv'), tsvContent, 'utf8');
fs.writeFileSync(path.join(artifactDir, 'students_2000.tsv'), tsvContent, 'utf8');
console.log('✅ Generated students_2000.tsv (Tab-Separated Values)');

// 5. Excel (.xlsx Workbook)
const worksheet = XLSX.utils.json_to_sheet(flatRecords);
// Set professional column widths
const colWidths = csvHeaders.map(h => {
  const maxLen = Math.max(h.length, ...flatRecords.slice(0, 50).map(r => String(r[h] || '').length));
  return { wch: Math.min(Math.max(maxLen + 3, 10), 45) };
});
worksheet['!cols'] = colWidths;
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Students Cohort 2000');
const xlsxBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
fs.writeFileSync(path.join(dataDir, 'students_2000.xlsx'), xlsxBuffer);
fs.writeFileSync(path.join(publicDir, 'students_2000.xlsx'), xlsxBuffer);
fs.writeFileSync(path.join(artifactDir, 'students_2000.xlsx'), xlsxBuffer);
console.log('✅ Generated students_2000.xlsx (Microsoft Excel OpenXML)');

console.log('\n--- Dataset Generation Complete! ---');
console.log(`Total Students: ${flatRecords.length.toLocaleString()}`);
console.log(`Personas:`);
console.log(`- High Academic / Low Placement: 400 (20%)`);
console.log(`- Low Attendance / High Skills: 500 (25%) [Statutory Debarment Risk]`);
console.log(`- Average All-Rounders: 800 (40%)`);
console.log(`- Critical Retention Vulnerability: 300 (15%) [Multiple Backlogs + Debarment Alert]`);
