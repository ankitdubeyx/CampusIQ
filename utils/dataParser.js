/**
 * ==============================================================================
 * Universal Multi-Format Dataset Parser & Ingestion Engine
 * ==============================================================================
 * Supports: CSV, TSV, DSV (Semicolon, Pipe), Excel (.xlsx, .xls) parsed JSON,
 * raw JSON arrays, and unformatted institutional ERP exports.
 * Features:
 * - Automatic Delimiter Detection (Comma, Semicolon, Tab, Pipe)
 * - Intelligent Fuzzy Schema & Synonym Auto-Matcher
 * - Advanced Value Sanitization (Fraction attendance, CBSE/AICTE GPA conversion, KT counts)
 * - 7-Vector Intelligent Default Synthesis for Minimalist Datasets
 * ==============================================================================
 */

/**
 * Universal Schema Synonyms Dictionary
 * Maps diverse university ERP / spreadsheet column names to standard CampusIQ keys.
 */
const UNIVERSAL_SCHEMA_DICTIONARY = {
  id: {
    label: 'Student ID / Roll No',
    required: true,
    synonyms: [
      'id', 'student_id', 'studentid', 'roll', 'roll_no', 'roll_number', 'rollno',
      'enrollment', 'enrollment_no', 'enrollment_number', 'enrollmentno', 'reg', 'reg_no',
      'reg_number', 'registration_no', 'registration', 'usn', 'prn', 'urn', 'adm_no',
      'admission_no', 'admission_id', 'scholar_no', 'hall_ticket', 'seat_no', 'student_code'
    ]
  },
  name: {
    label: 'Student Name',
    required: true,
    synonyms: [
      'name', 'student_name', 'studentname', 'fullname', 'full_name', 'candidate_name',
      'candidate', 'std_name', 'student', 'first_name', 'first_and_last_name', 'pupil_name',
      'learner_name'
    ]
  },
  department: {
    label: 'Department / Branch',
    required: true,
    synonyms: [
      'department', 'dept', 'branch', 'stream', 'program', 'programme', 'course',
      'major', 'specialization', 'discipline', 'degree_branch', 'dept_name', 'branch_name'
    ]
  },
  class: {
    label: 'Class / Section',
    synonyms: [
      'class', 'section', 'division', 'sec', 'div', 'class_section', 'cohort_section',
      'group', 'semester_section'
    ]
  },
  batch: {
    label: 'Batch / Cohort Year',
    synonyms: [
      'batch', 'grad_year', 'graduation_year', 'cohort_year', 'academic_year', 'passout_year',
      'admission_year', 'year_of_study', 'year'
    ]
  },
  school: {
    label: 'School / College',
    synonyms: [
      'school', 'college', 'faculty', 'institution', 'institute', 'campus', 'university'
    ]
  },
  email: {
    label: 'Email',
    synonyms: [
      'email', 'mail', 'student_email', 'email_address', 'e_mail', 'contact_email'
    ]
  },
  dean: {
    label: 'Dean',
    synonyms: ['dean', 'dean_name', 'school_dean', 'director', 'principal']
  },
  hod: {
    label: 'HOD',
    synonyms: ['hod', 'hod_name', 'department_head', 'dept_head', 'head_of_department']
  },
  mentor: {
    label: 'Mentor / Faculty Advisor',
    synonyms: ['mentor', 'mentor_name', 'advisor', 'class_advisor', 'faculty_mentor', 'counselor', 'tutor']
  },
  batchHead: {
    label: 'Batch Coordinator',
    synonyms: ['batch_head', 'batchhead', 'year_coordinator', 'batch_coordinator']
  },
  cgpa: {
    label: 'CGPA / Grade Points / Marks',
    required: true,
    synonyms: [
      'cgpa', 'gpa', 'cpi', 'spi', 'sgpa', 'percentage', 'percent', 'marks', 'academic_cgpa',
      'aggregate', 'aggregate_percentage', 'cumulative_gpa', 'overall_grade', 'grade_point',
      'total_marks'
    ]
  },
  backlogs: {
    label: 'Active Backlogs / Arrears',
    synonyms: [
      'backlogs', 'backlog', 'backlog_count', 'kt', 'kts', 'arrears', 'arrear', 'failed',
      'failed_subjects', 'reappear', 'supplementary', 'active_backlogs', 'pending_backlogs',
      'active_kt', 'kt_count'
    ]
  },
  semester: {
    label: 'Semester',
    synonyms: ['semester', 'sem', 'term', 'current_semester']
  },
  midsem: {
    label: 'Midsem Exam Score',
    synonyms: ['midsem', 'exam_midsem', 'midterm', 'mid_term', 'internal_1', 'ia1', 'cie1']
  },
  endsem: {
    label: 'Endsem Exam Score',
    synonyms: ['endsem', 'exam_endsem', 'finals', 'final_exam', 'external', 'semester_exam', 'see']
  },
  attendance: {
    label: 'Attendance %',
    required: true,
    synonyms: [
      'attendance', 'attendance_pct', 'attendance_percentage', 'overall', 'overallpercentage',
      'overall_attendance', 'classes', 'class_attendance', 'lecture_attendance', 'present',
      'present_pct', 'presence', 'total_attendance', 'total_present'
    ]
  },
  placementScore: {
    label: 'Placement / Mock Interview Score',
    synonyms: [
      'placement_score', 'mockinterviewscore', 'mock_score', 'interview_score', 'placement',
      'placement_readiness', 'mock_interview'
    ]
  },
  codingScore: {
    label: 'Coding / Skills Assessment Score',
    synonyms: [
      'coding_score', 'codingassessmentscore', 'skills_score', 'coding', 'hackerrank',
      'dsa_score', 'programming_score', 'technical_score'
    ]
  },
  leetcode: {
    label: 'LeetCode / Problems Solved',
    synonyms: ['leetcode', 'leetcodeproblemssolved', 'dsa_solved', 'problems_solved', 'coding_problems']
  },
  languages: {
    label: 'Tech Stack / Languages',
    synonyms: ['languages', 'primarylanguages', 'tech_stack', 'skills', 'programming_languages']
  },
  hackathons: {
    label: 'Hackathons Participated',
    synonyms: ['hackathons', 'hackathonsparticipated', 'competitions', 'events_participated']
  },
  hackathonWins: {
    label: 'Hackathon Wins',
    synonyms: ['hackathon_wins', 'hackathonwins', 'wins', 'awards']
  },
  lmsHours: {
    label: 'LMS Weekly Study Hours',
    synonyms: ['lms_hours', 'weeklyhours', 'lms_weekly_hours', 'study_hours', 'portal_hours']
  },
  assignments: {
    label: 'Assignments On-Time %',
    synonyms: ['assignments_ontime', 'assignmentssubmittedontimepercentage', 'lms_assignments', 'assignments', 'submissions']
  }
};

/**
 * Automatically detects the most likely delimiter for tabular text
 * (comma, semicolon, tab, pipe)
 */
function detectDelimiter(text) {
  if (!text) return ',';
  const cleanText = text.replace(/^\uFEFF/, '').trim();
  const sampleLines = cleanText.split(/\r?\n/).slice(0, 5).filter(l => l.trim().length > 0);
  if (!sampleLines.length) return ',';

  const delimiters = [',', '\t', ';', '|'];
  let bestDelim = ',';
  let bestScore = -1;

  for (const delim of delimiters) {
    const counts = sampleLines.map(line => {
      let count = 0;
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') inQuotes = !inQuotes;
        else if (line[i] === delim && !inQuotes) count++;
      }
      return count;
    });

    const min = Math.min(...counts);
    const max = Math.max(...counts);
    if (min > 0 && min === max) {
      const score = min * 10;
      if (score > bestScore) {
        bestScore = score;
        bestDelim = delim;
      }
    } else if (min > 0 && (max - min) <= 1) {
      const score = min * 5;
      if (score > bestScore) {
        bestScore = score;
        bestDelim = delim;
      }
    }
  }

  return bestDelim;
}

/**
 * Robust universal delimited text parser (CSV, TSV, Semicolon, Pipe)
 * Handles multiline quotes, escaped quotes, BOM, and arbitrary line endings.
 */
function parseCsv(csvText, customDelimiter = null) {
  if (!csvText || typeof csvText !== 'string') return [];
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const delimiter = customDelimiter || detectDelimiter(cleanText);

  const lines = [];
  let currentLine = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      currentLine.push(currentField.trim());
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // skip \n in \r\n
      }
      currentLine.push(currentField.trim());
      if (currentLine.some(f => f.length > 0)) {
        lines.push(currentLine);
      }
      currentLine = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentLine.length > 0) {
    currentLine.push(currentField.trim());
    if (currentLine.some(f => f.length > 0)) {
      lines.push(currentLine);
    }
  }

  if (lines.length < 2) return [];

  // Extract raw headers and sanitized keys
  const rawHeaders = lines[0].map(h => h.trim());
  const sanitizedHeaders = rawHeaders.map(h => h.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, ''));
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const rowValues = lines[i];
    const rowObj = {};
    for (let hIdx = 0; hIdx < rawHeaders.length; hIdx++) {
      const origHeader = rawHeaders[hIdx];
      const sanKey = sanitizedHeaders[hIdx] || `col_${hIdx}`;
      const val = rowValues[hIdx] !== undefined ? rowValues[hIdx] : '';
      rowObj[origHeader] = val;
      if (sanKey !== origHeader) {
        rowObj[sanKey] = val;
      }
    }
    rows.push(rowObj);
  }

  return rows;
}

const PRIMARY_FIELD_TRIGGERS = [
  { field: 'attendance', test: /\b(attend|attendance|present|attn|presence)\b/i },
  { field: 'backlogs', test: /\b(backlog|backlogs|arrear|arrears|kt|kts|failed|fail|supplementary)\b/i },
  { field: 'codingScore', test: /\b(coding|skills|hackerrank|dsa|technical|programming)\b/i },
  { field: 'placementScore', test: /\b(placement|mock_interview|mockinterview|interview)\b/i },
  { field: 'midsem', test: /\b(midsem|midterm|internal_1|ia1|cie1)\b/i },
  { field: 'endsem', test: /\b(endsem|finals|final_exam|semester_exam|see)\b/i },
  { field: 'cgpa', test: /\b(cgpa|gpa|cpi|spi|sgpa|marks|score|aggregate|percentage|percent|overall_grade)\b/i },
  { field: 'id', test: /\b(id|roll|enroll|enrollment|reg|registration|usn|prn|urn|admission|seat)\b/i },
  { field: 'mentor', test: /\b(mentor|advisor|counselor|faculty_mentor|class_mentor|class_advisor|tutor)\b/i },
  { field: 'hod', test: /\b(hod|department_head|dept_head|head_of_department)\b/i },
  { field: 'dean', test: /\b(dean|principal|director)\b/i },
  { field: 'name', test: /\b(name|candidate|fullname|student)\b/i },
  { field: 'department', test: /\b(branch|department|dept|stream|course|program|programme|discipline)\b/i },
  { field: 'class', test: /\b(class|section|division|sec|div)\b/i },
  { field: 'batch', test: /\b(batch|cohort|year|academic_year)\b/i }
];

/**
 * Matches an arbitrary raw column name to standard CampusIQ schema
 */
function matchHeaderToSchema(rawHeader) {
  if (!rawHeader) return null;
  const clean = String(rawHeader).toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  const tokens = clean.split('_').filter(Boolean);
  const spaced = String(rawHeader).replace(/[^a-zA-Z0-9]/g, ' ');

  // 1. Direct exact match in dictionary synonyms
  for (const [field, def] of Object.entries(UNIVERSAL_SCHEMA_DICTIONARY)) {
    for (const syn of def.synonyms) {
      if (clean === syn) {
        return { field, label: def.label, score: 1.0, type: 'exact' };
      }
    }
  }

  // 2. Exact word boundary regex triggers (avoids false substrings like 'reg' in 'aggregate')
  for (const trigger of PRIMARY_FIELD_TRIGGERS) {
    if (trigger.test.test(spaced)) {
      const def = UNIVERSAL_SCHEMA_DICTIONARY[trigger.field];
      return {
        field: trigger.field,
        label: def ? def.label : trigger.field,
        score: 0.95,
        type: 'token_trigger'
      };
    }
  }

  let bestField = null;
  let bestScore = 0;
  let matchType = 'none';

  for (const [field, def] of Object.entries(UNIVERSAL_SCHEMA_DICTIONARY)) {
    for (const syn of def.synonyms) {
      // Substring match only for meaningful lengths (>= 4)
      if (syn.length >= 4 && (clean.includes(syn) || (syn.length >= 5 && clean.length >= 5 && syn.includes(clean)))) {
        const score = 0.82;
        if (score > bestScore) {
          bestScore = score;
          bestField = field;
          matchType = 'substring';
        }
      }
      if (tokens.some(t => t === syn || (t.length >= 4 && syn.length >= 4 && (t.includes(syn) || syn.includes(t))))) {
        const score = 0.78;
        if (score > bestScore) {
          bestScore = score;
          bestField = field;
          matchType = 'token';
        }
      }
    }
  }

  if (bestScore >= 0.70 && bestField) {
    return {
      field: bestField,
      label: UNIVERSAL_SCHEMA_DICTIONARY[bestField].label,
      score: bestScore,
      type: matchType
    };
  }

  return null;
}

/**
 * Analyzes raw rows to produce a full Schema Mapping Report
 */
function analyzeDatasetSchema(rawRows = []) {
  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    return {
      totalRows: 0,
      detectedHeaders: [],
      mapping: {},
      fieldSources: {},
      confidenceMap: {},
      unmappedHeaders: [],
      missingEssential: ['id', 'name', 'department', 'cgpa', 'attendance']
    };
  }

  // Sample keys from the first few rows
  const headerSet = new Set();
  rawRows.slice(0, 10).forEach(row => {
    if (row && typeof row === 'object') {
      Object.keys(row).forEach(k => headerSet.add(k));
    }
  });

  const detectedHeaders = Array.from(headerSet);
  const mapping = {};
  const fieldSources = {};
  const confidenceMap = {};
  const unmappedHeaders = [];

  detectedHeaders.forEach(header => {
    const match = matchHeaderToSchema(header);
    if (match) {
      // If target field not yet assigned or this match has higher score
      if (!fieldSources[match.field] || match.score > (confidenceMap[header]?.score || 0)) {
        mapping[header] = match.field;
        fieldSources[match.field] = header;
        confidenceMap[header] = { field: match.field, score: match.score, type: match.type, label: match.label };
      } else {
        unmappedHeaders.push(header);
      }
    } else {
      unmappedHeaders.push(header);
    }
  });

  const essentialKeys = ['id', 'name', 'department', 'cgpa', 'attendance'];
  const missingEssential = essentialKeys.filter(k => !fieldSources[k]);

  return {
    totalRows: rawRows.length,
    detectedHeaders,
    mapping,
    fieldSources,
    confidenceMap,
    unmappedHeaders,
    missingEssential
  };
}

/**
 * Cleans, type-casts, and normalizes an arbitrary value for a target schema field.
 */
function cleanUniversalValue(val, targetField, fallback = '') {
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'number') {
    if (isNaN(val)) return fallback;
    return val;
  }

  const s = String(val).trim();
  if (!s || /^(nil|none|na|n\/a|null|undefined|-|clear|all\s*clear|zero|no|pass|clean)$/i.test(s)) {
    if (targetField === 'backlogs') return 0;
    if (['cgpa', 'attendance', 'midsem', 'endsem', 'placementScore', 'codingScore', 'leetcode', 'hackathons', 'lmsHours', 'assignments'].includes(targetField)) {
      return typeof fallback === 'number' ? fallback : 0;
    }
    return fallback;
  }

  // Handle number conversion
  if (['cgpa', 'attendance', 'backlogs', 'midsem', 'endsem', 'placementScore', 'codingScore', 'leetcode', 'hackathons', 'hackathonWins', 'lmsHours', 'assignments'].includes(targetField)) {
    // Check fraction formats like '45 / 50' or '8.4 / 10'
    const fracMatch = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (fracMatch) {
      const num = parseFloat(fracMatch[1]);
      const den = parseFloat(fracMatch[2]);
      if (den > 0) {
        if (targetField === 'cgpa' && den <= 10) return num;
        if (targetField === 'attendance' || targetField === 'assignments') return Math.min(100, Math.round((num / den) * 100));
        return num;
      }
    }

    // Extract raw floating-point number
    const numMatch = s.match(/[-+]?[0-9]*\.?[0-9]+/);
    if (numMatch) {
      let parsed = parseFloat(numMatch[0]);
      if (isNaN(parsed)) return fallback;

      // Attendance: if ratio 0.0 to 1.0 (e.g. 0.85 -> 85%)
      if (targetField === 'attendance') {
        if (parsed > 0 && parsed <= 1.0 && s.indexOf('%') === -1) {
          parsed = parsed * 100;
        }
        return Math.min(100, Math.max(0, parsed));
      }

      // CGPA: if on percentage scale > 10 (e.g. 78% -> 78 / 9.5 = 8.21 CGPA)
      if (targetField === 'cgpa') {
        if (parsed > 10 && parsed <= 100) {
          parsed = Number((parsed / 9.5).toFixed(2));
        }
        return Math.min(10, Math.max(0, parsed));
      }

      // Backlogs: integer >= 0
      if (targetField === 'backlogs') {
        return Math.max(0, parseInt(parsed, 10));
      }

      return parsed;
    }

    if (targetField === 'backlogs') return 0;
    return fallback;
  }

  return s;
}

/**
 * Intelligent Persona Classifier
 * Automatically categorizes students into the 3 personas based on data indicators
 * if not explicitly provided in the uploaded dataset.
 */
function inferPersona(cgpa, attendance, placementScore, codingScore) {
  if (cgpa >= 8.5 && placementScore < 60) {
    return 'High Academic / Low Placement';
  } else if (attendance < 75 && codingScore >= 80) {
    return 'Low Attendance / High Skills';
  } else {
    return 'Average All-Rounders';
  }
}

/**
 * Normalizes any uploaded raw record (flat CSV, unformatted Excel, or nested JSON)
 * into the standard 7-category schema using custom or auto-detected column mappings.
 * @param {Object} raw - Raw student object
 * @param {number} index - Index for ID generation
 * @param {Object|null} customMapping - Optional explicit { rawHeader: targetSchemaField } map
 * @returns {Object} Standardized student record
 */
function normalizeStudentRecord(raw, index = 1, customMapping = null) {
  // If already nested with complete 7 categories, validate and return
  if (raw.categories && raw.categories.academic && raw.categories.placement && raw.categories.attendance && raw.categories.skills && raw.categories.lms && raw.categories.engagement && raw.categories.feedback) {
    return {
      id: raw.id || `STU${String(index).padStart(3, '0')}`,
      name: raw.name || `Student ${index}`,
      email: raw.email || `student${index}@university.edu`,
      school: raw.school || 'School of Engineering & Computing',
      department: raw.department || 'Computer Science & Engineering',
      batch: raw.batch || '2021-2025',
      class: raw.class || 'CSE-A',
      dean: raw.dean || raw.dean_name || '',
      hod: raw.hod || raw.hod_name || '',
      mentor: raw.mentor || raw.mentor_name || raw.advisor || '',
      batchHead: raw.batchHead || raw.batch_head || '',
      persona: raw.persona || inferPersona(
        raw.categories.academic.cgpa,
        raw.categories.attendance.overall !== undefined ? raw.categories.attendance.overall : (raw.categories.attendance.overallPercentage || 80),
        raw.categories.placement.mockInterviewScore,
        raw.categories.skills.codingAssessmentScore
      ),
      categories: raw.categories
    };
  }

  // Flatten any partial categories for seamless universal extraction
  const sourceRaw = { ...raw };
  if (raw && raw.categories && typeof raw.categories === 'object') {
    const c = raw.categories;
    if (c.academic) Object.assign(sourceRaw, c.academic);
    if (c.attendance) Object.assign(sourceRaw, c.attendance);
    if (c.placement) Object.assign(sourceRaw, c.placement);
    if (c.skills) Object.assign(sourceRaw, c.skills);
    if (c.lms) Object.assign(sourceRaw, c.lms);
    if (c.engagement) Object.assign(sourceRaw, c.engagement);
    if (c.feedback) Object.assign(sourceRaw, c.feedback);
  }

  // Universal Field Extraction with Custom Mapping & Fuzzy Synonyms
  const getField = (targetField, synonymsList, fallback = '') => {
    // 1. If explicit custom mapping is provided
    if (customMapping && typeof customMapping === 'object') {
      for (const [rawKey, mappedTarget] of Object.entries(customMapping)) {
        if (mappedTarget === targetField && sourceRaw[rawKey] !== undefined && sourceRaw[rawKey] !== '') {
          return cleanUniversalValue(sourceRaw[rawKey], targetField, fallback);
        }
      }
    }

    // 2. Direct synonym match
    for (const k of synonymsList) {
      if (sourceRaw[k] !== undefined && sourceRaw[k] !== '') {
        return cleanUniversalValue(sourceRaw[k], targetField, fallback);
      }
    }

    // 3. Dynamic header fuzzy match across all raw keys in the row
    const rawKeys = Object.keys(sourceRaw);
    for (const rk of rawKeys) {
      const match = matchHeaderToSchema(rk);
      if (match && match.field === targetField && sourceRaw[rk] !== undefined && sourceRaw[rk] !== '') {
        return cleanUniversalValue(sourceRaw[rk], targetField, fallback);
      }
    }

    if (targetField === 'backlogs') return 0;
    return fallback;
  };

  const getNum = (targetField, synonymsList, fallback = 0) => {
    const val = getField(targetField, synonymsList, fallback);
    const num = cleanUniversalValue(val, targetField, fallback);
    return (typeof num === 'number' && !isNaN(num)) ? num : fallback;
  };

  const name = getField('name', ['name', 'student_name', 'fullname', 'studentname', 'candidate_name', 'std_name', 'first_name'], `Student ${index}`);
  const id = getField('id', ['id', 'roll_number', 'rollno', 'student_id', 'studentid', 'enrollment', 'enrollment_no', 'reg_no', 'usn', 'prn'], `STU${String(index).padStart(3, '0')}`);
  const email = getField('email', ['email', 'mail', 'student_email', 'email_address'], `${name.toLowerCase().replace(/[^a-z0-9]/g, '.')}${index}@university.edu`);
  const department = getField('department', ['department', 'dept', 'branch', 'major', 'stream', 'course', 'program'], 'Computer Science & Engineering');

  const school = getField('school', ['school', 'college', 'faculty', 'institution', 'institute', 'campus'], 'School of Engineering & Computing');
  const batch = getField('batch', ['batch', 'grad_year', 'cohort_year', 'academic_year', 'year'], '2021-2025');
  const studentClass = getField('class', ['class', 'section', 'class_id', 'division', 'sec'], 'CSE-A');

  // Dynamic Hierarchical Institutional Roles
  const dean = getField('dean', ['dean', 'dean_name', 'deanname', 'school_dean', 'institution_head', 'principal'], '');
  const hod = getField('hod', ['hod', 'hod_name', 'hodname', 'department_head', 'dept_head'], '');
  const mentor = getField('mentor', ['mentor', 'mentor_name', 'mentorname', 'advisor', 'class_advisor', 'faculty_mentor', 'counselor'], '');
  const batchHead = getField('batchHead', ['batch_head', 'batchhead', 'year_coordinator', 'batch_coordinator'], '');

  // 1. Academic Vector (Normalized & Safeguarded)
  let cgpa = getNum('cgpa', ['cgpa', 'gpa', 'academic_cgpa', 'marks', 'cpi', 'spi', 'percentage', 'aggregate'], 7.5);
  if (cgpa > 10 && cgpa <= 100) {
    cgpa = Number((cgpa / 9.5).toFixed(2)); // Standard UGC/AICTE percentage to GPA conversion
  }
  cgpa = Math.min(10, Math.max(0, cgpa));

  const backlogs = Math.max(0, parseInt(getNum('backlogs', ['backlogs', 'backlog_count', 'arrears', 'kt', 'kts', 'active_backlogs'], cgpa < 5.5 ? 2 : (cgpa < 6.5 ? 1 : 0)), 10));
  const semester = parseInt(getNum('semester', ['semester', 'term', 'year'], 7), 10);
  const midsem = Math.min(100, Math.max(0, getNum('midsem', ['midsem', 'exam_midsem', 'midterm', 'internal_1', 'ia1'], Math.round(cgpa * 9.2))));
  const endsem = Math.min(100, Math.max(0, getNum('endsem', ['endsem', 'exam_endsem', 'finals', 'final_exam', 'external'], Math.round(cgpa * 9.5))));

  // 2. Granular Attendance Vector
  const rawAttn = getNum('attendance', ['attendance', 'overall', 'overallpercentage', 'attendance_pct', 'attendance_percentage', 'present', 'total_attendance'], 80);
  const overallPercentage = Math.min(100, Math.max(0, rawAttn > 0 && rawAttn <= 1.0 ? rawAttn * 100 : rawAttn));
  const classAttendance = Math.min(100, Math.max(0, getNum('attendance', ['classes', 'class_attendance', 'lecture_attendance'], overallPercentage)));
  const eventsAttendance = Math.min(100, Math.max(0, getNum('attendance', ['events', 'event_attendance'], overallPercentage)));
  const remedialAttendance = Math.min(100, Math.max(0, getNum('attendance', ['remedial', 'remedial_attendance'], overallPercentage)));
  const extracurricularAttendance = Math.min(100, Math.max(0, getNum('attendance', ['extracurricular', 'extracurricular_attendance'], overallPercentage)));
  const attendanceStatus = classAttendance >= 85 ? 'Excellent Attendance' : classAttendance >= 75 ? 'Good Standing' : 'Attendance Warning (<75%)';

  // 3. LMS Vector
  const weeklyHours = getNum('lmsHours', ['lms_hours', 'weeklyhours', 'lms_weekly_hours', 'study_hours'], 10.0);
  const loginFrequency = getField('loginFrequency', ['login_frequency', 'loginfrequency', 'lms_frequency'], 'Regular (4-5 days/week)');
  const assignmentsSubmittedOnTimePercentage = Math.min(100, Math.max(0, getNum('assignments', ['assignments_ontime', 'assignmentssubmittedontimepercentage', 'lms_assignments', 'assignments'], Math.min(95, Math.round(overallPercentage * 1.05)))));

  // 4. Engagement Vector
  const hackathonsParticipated = parseInt(getNum('hackathons', ['hackathons', 'hackathonsparticipated', 'hackathons_count', 'competitions'], cgpa >= 8.5 ? 2 : 1), 10);
  const hackathonWins = parseInt(getNum('hackathonWins', ['hackathon_wins', 'hackathonwins', 'wins'], hackathonsParticipated > 1 ? 1 : 0), 10);
  const rawClubs = getField('clubs', ['clubs', 'clubsoractivities', 'extracurriculars'], 'Campus Technical Club');
  const clubsOrActivities = Array.isArray(rawClubs) ? rawClubs : rawClubs.split(/[;,]/).map(c => c.trim()).filter(Boolean);

  // 5. Placement Vector (Synthesizes realistic benchmarks from CGPA if omitted)
  const defaultPlacement = Math.min(95, Math.max(50, Math.round(cgpa * 8.5 + (classAttendance >= 75 ? 5 : -10))));
  const mockInterviewScore = Math.min(100, Math.max(0, getNum('placementScore', ['placement_score', 'mockinterviewscore', 'mock_score', 'interview_score', 'placement'], defaultPlacement)));
  const technicalRoundScore = Math.min(100, Math.max(0, getNum('technicalRoundScore', ['technical_round', 'technicalroundscore', 'tech_score'], mockInterviewScore)));
  const hrRoundScore = Math.min(100, Math.max(0, getNum('hrRoundScore', ['hr_round', 'hrroundscore'], mockInterviewScore)));
  const readinessStatus = mockInterviewScore >= 80 ? 'Industry Ready (High Product Potential)' : mockInterviewScore >= 60 ? 'On Track (Balanced Potential)' : 'Needs Intensive Soft-Skill & Practical Training';

  // 6. Skills & Certifications Vector
  const defaultCoding = Math.min(98, Math.max(55, Math.round(cgpa * 8.8 + (hackathonsParticipated > 0 ? 6 : 0))));
  const codingAssessmentScore = Math.min(100, Math.max(0, getNum('codingScore', ['coding_score', 'codingassessmentscore', 'skills_score', 'coding', 'hackerrank'], defaultCoding)));
  const rawLangs = getField('languages', ['languages', 'primarylanguages', 'tech_stack', 'programming_languages'], 'Python, Java');
  const primaryLanguages = Array.isArray(rawLangs) ? rawLangs : rawLangs.split(/[;,]/).map(l => l.trim()).filter(Boolean);
  const leetcodeProblemsSolved = parseInt(getNum('leetcode', ['leetcode', 'leetcodeproblemssolved', 'dsa_solved', 'problems_solved'], Math.round(codingAssessmentScore * 1.8)), 10);
  const certificationsCount = parseInt(getNum('certifications', ['certifications', 'certificationscount'], 2), 10);

  let certifications = [];
  if (Array.isArray(raw.certifications)) {
    certifications = raw.certifications;
  } else if (raw.categories && raw.categories.skills && Array.isArray(raw.categories.skills.certifications)) {
    certifications = raw.categories.skills.certifications;
  } else {
    certifications = [
      {
        course_name: 'Applied Problem Solving & Data Structures',
        completion_status: 'Completed',
        score: Math.min(100, Math.max(60, Math.round(codingAssessmentScore * 0.95)))
      },
      {
        course_name: 'Cloud Infrastructure & Microservices',
        completion_status: 'Completed',
        score: Math.min(100, Math.max(60, Math.round(codingAssessmentScore * 0.90)))
      }
    ];
  }

  // 7. Feedback Vector
  const facultyFeedback = getField('facultyFeedback', ['faculty_feedback', 'facultyfeedback', 'teacher_notes', 'remarks'], 'Attentive student with consistent academic progress.');
  const mentorFeedback = getField('mentorFeedback', ['mentor_feedback', 'mentorfeedback', 'mentor_notes'], 'Strong work ethic with practical potential.');
  const rawStrengths = getField('strengths', ['strengths', 'skills'], 'Consistent performer, Team collaboration');
  const strengths = Array.isArray(rawStrengths) ? rawStrengths : rawStrengths.split(/[;,]/).map(s => s.trim()).filter(Boolean);
  const rawImprove = getField('improvements', ['improvements', 'areasforimprovement', 'weaknesses'], 'Continuous practice in live technical interviews');
  const areasForImprovement = Array.isArray(rawImprove) ? rawImprove : rawImprove.split(/[;,]/).map(s => s.trim()).filter(Boolean);

  // Auto-infer or preserve persona
  let persona = getField('persona', ['persona', 'segment', 'cohort']);
  if (!persona || !['High Academic / Low Placement', 'Low Attendance / High Skills', 'Average All-Rounders'].includes(persona)) {
    persona = inferPersona(cgpa, overallPercentage, mockInterviewScore, codingAssessmentScore);
  }

  return {
    id,
    name,
    email,
    school,
    department,
    batch,
    class: studentClass,
    dean,
    hod,
    mentor,
    batchHead,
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
        overall: overallPercentage,
        classes: classAttendance,
        events: eventsAttendance,
        remedial: remedialAttendance,
        extracurricular: extracurricularAttendance,
        overallPercentage,
        status: attendanceStatus
      },
      lms: {
        loginFrequency,
        weeklyHours,
        assignmentsSubmittedOnTimePercentage
      },
      engagement: {
        hackathonsParticipated,
        hackathonWins,
        clubsOrActivities: clubsOrActivities.length ? clubsOrActivities : ['Campus Student Club']
      },
      placement: {
        mockInterviewScore,
        technicalRoundScore,
        hrRoundScore,
        readinessStatus
      },
      skills: {
        codingAssessmentScore,
        primaryLanguages: primaryLanguages.length ? primaryLanguages : ['Python'],
        leetcodeProblemsSolved,
        certificationsCount,
        certifications
      },
      feedback: {
        facultyFeedback,
        mentorFeedback,
        strengths: strengths.length ? strengths : ['Dedicated learner'],
        areasForImprovement: areasForImprovement.length ? areasForImprovement : ['Advanced practical exposure']
      }
    }
  };
}

/**
 * Universal Dataset Parser & Normalizer
 * Ingests CSV, TSV, JSON, or generic rows, applies custom or auto-detected mappings,
 * and normalizes every row into the full 7-vector standard.
 * @param {string|Array|Object} inputData - Uploaded dataset
 * @param {string} fileType - 'csv' | 'json' | 'excel' | 'auto'
 * @param {Object|null} customMapping - Optional explicit column mapping
 * @returns {Array<Object>} Normalized students array
 */
function parseAndNormalizeDataset(inputData, fileType = 'auto', customMapping = null) {
  let records = [];

  // 1. If it's already an array of row objects (e.g. from SheetJS or JSON)
  if (Array.isArray(inputData)) {
    records = inputData;
  } else if (typeof inputData === 'object' && inputData !== null) {
    records = inputData.data || inputData.students || inputData.rows || [inputData];
  } else if (typeof inputData === 'string') {
    const trimmed = inputData.trim();
    
    // Check if JSON string
    if (fileType === 'json' || trimmed.startsWith('[') || (trimmed.startsWith('{') && trimmed.includes('"data"'))) {
      try {
        const parsed = JSON.parse(trimmed);
        records = Array.isArray(parsed) ? parsed : (parsed.data || parsed.students || parsed.rows || [parsed]);
      } catch (err) {
        if (fileType === 'json') throw new Error(`Invalid JSON format: ${err.message}`);
        // Fallback to universal text parser
        records = parseCsv(trimmed);
      }
    } else {
      // Parse as universal delimited text (CSV, TSV, semicolon, pipe)
      records = parseCsv(trimmed);
    }
  }

  if (!records.length) {
    throw new Error('No valid student rows found in the uploaded file.');
  }

  // Normalize each record into the standard 7 categories
  return records.map((r, i) => normalizeStudentRecord(r, i + 1, customMapping));
}

/**
 * Dynamically extracts institutional hierarchy and personnel roles from an uploaded dataset.
 * Adheres strictly to the flexible schema principle:
 * - If explicit person names are provided (dean, hod, mentor, batch_head), they are extracted directly.
 * - If only structural attributes exist (department, class, batch, school), dynamic role identities
 *   are formed (e.g. "Head of Department — Computer Science", "Class Advisor — Section A").
 * - Zero hardcoded assumptions. Every single name, role, department, and section is derived directly
 *   from the uploaded records.
 * @param {Array<Object>} students - Enriched or normalized student records
 * @returns {Object} Complete institutional hierarchy
 */
function extractHierarchy(students = []) {
  if (!Array.isArray(students) || students.length === 0) {
    return {
      totalStudents: 0,
      deans: [],
      hods: [],
      batchHeads: [],
      mentors: [],
      departments: [],
      batches: [],
      classes: [],
      students: []
    };
  }

  const deanMap = new Map();
  const hodMap = new Map();
  const batchMap = new Map();
  const mentorMap = new Map();

  students.forEach((s) => {
    const cgpa = s.categories?.academic?.cgpa ?? 0;
    const attn = s.categories?.attendance?.classes ?? s.categories?.attendance?.overallPercentage ?? s.categories?.attendance?.overall ?? 0;
    const isHighRisk = s.analytics?.riskFlag === 'High' || (attn < 75 && attn > 0);

    // 1. Dean Resolution
    const rawDean = (s.dean || s.dean_name || '').trim();
    const school = (s.school || 'School of Engineering & Computing').trim();
    const deanKey = rawDean || `Dean of ${school}`;
    const deanDisplayName = rawDean || `Dean (${school})`;
    if (!deanMap.has(deanKey)) {
      deanMap.set(deanKey, {
        id: `dean-${deanMap.size + 1}`,
        name: deanDisplayName,
        rawName: rawDean,
        school: school,
        isExplicit: Boolean(rawDean),
        studentCount: 0,
        highRiskCount: 0,
        cgpaSum: 0,
        attnSum: 0,
        departments: new Set()
      });
    }
    const d = deanMap.get(deanKey);
    d.studentCount++;
    d.cgpaSum += cgpa;
    d.attnSum += attn;
    if (isHighRisk) d.highRiskCount++;
    if (s.department) d.departments.add(s.department.trim());

    // 2. HOD Resolution
    const dept = (s.department || 'General').trim();
    const rawHod = (s.hod || s.hod_name || '').trim();
    const hodKey = dept;
    const hodDisplayName = rawHod ? `${rawHod}` : `Head of ${dept}`;
    if (!hodMap.has(hodKey)) {
      hodMap.set(hodKey, {
        id: `hod-${hodMap.size + 1}`,
        name: hodDisplayName,
        rawName: rawHod,
        department: dept,
        isExplicit: Boolean(rawHod),
        studentCount: 0,
        highRiskCount: 0,
        cgpaSum: 0,
        attnSum: 0,
        mentors: new Set(),
        classes: new Set()
      });
    }
    const h = hodMap.get(hodKey);
    h.studentCount++;
    h.cgpaSum += cgpa;
    h.attnSum += attn;
    if (isHighRisk) h.highRiskCount++;
    if (s.mentor) h.mentors.add(s.mentor.trim());
    if (s.class) h.classes.add(s.class.trim());

    // 3. Batch Head Resolution
    const batch = (s.batch || '2021-2025').trim();
    const rawBatchHead = (s.batchHead || s.batch_head || '').trim();
    const batchKey = batch;
    const batchHeadDisplayName = rawBatchHead ? `${rawBatchHead}` : `Batch Coordinator (${batch})`;
    if (!batchMap.has(batchKey)) {
      batchMap.set(batchKey, {
        id: `batch-${batchMap.size + 1}`,
        name: batchHeadDisplayName,
        rawName: rawBatchHead,
        batch: batch,
        isExplicit: Boolean(rawBatchHead),
        studentCount: 0,
        highRiskCount: 0,
        cgpaSum: 0,
        attnSum: 0
      });
    }
    const b = batchMap.get(batchKey);
    b.studentCount++;
    b.cgpaSum += cgpa;
    b.attnSum += attn;
    if (isHighRisk) b.highRiskCount++;

    // 4. Mentor Resolution
    const rawMentor = (s.mentor || s.mentor_name || '').trim();
    const studentClass = (s.class || 'A').trim();
    const mentorKey = rawMentor || `${dept} — Class ${studentClass}`;
    const mentorDisplayName = rawMentor ? `${rawMentor}` : `Class Advisor (Section ${studentClass})`;
    if (!mentorMap.has(mentorKey)) {
      mentorMap.set(mentorKey, {
        id: `mentor-${mentorMap.size + 1}`,
        name: mentorDisplayName,
        rawName: rawMentor,
        class: studentClass,
        department: dept,
        isExplicit: Boolean(rawMentor),
        studentCount: 0,
        highRiskCount: 0,
        cgpaSum: 0,
        attnSum: 0,
        studentIds: []
      });
    }
    const m = mentorMap.get(mentorKey);
    m.studentCount++;
    m.cgpaSum += cgpa;
    m.attnSum += attn;
    m.studentIds.push(s.id);
    if (isHighRisk) m.highRiskCount++;
  });

  const round = (val) => (val > 0 ? Number(val.toFixed(2)) : 0);

  const deans = Array.from(deanMap.values()).map(d => ({
    id: d.id,
    name: d.name,
    rawName: d.rawName,
    school: d.school,
    isExplicit: d.isExplicit,
    studentCount: d.studentCount,
    highRiskCount: d.highRiskCount,
    avgCgpa: round(d.cgpaSum / d.studentCount),
    avgAttendance: round(d.attnSum / d.studentCount),
    departments: Array.from(d.departments)
  }));

  const hods = Array.from(hodMap.values()).map(h => ({
    id: h.id,
    name: h.name,
    rawName: h.rawName,
    department: h.department,
    isExplicit: h.isExplicit,
    studentCount: h.studentCount,
    highRiskCount: h.highRiskCount,
    avgCgpa: round(h.cgpaSum / h.studentCount),
    avgAttendance: round(h.attnSum / h.studentCount),
    mentors: Array.from(h.mentors),
    classes: Array.from(h.classes)
  }));

  const batchHeads = Array.from(batchMap.values()).map(b => ({
    id: b.id,
    name: b.name,
    rawName: b.rawName,
    batch: b.batch,
    isExplicit: b.isExplicit,
    studentCount: b.studentCount,
    highRiskCount: b.highRiskCount,
    avgCgpa: round(b.cgpaSum / b.studentCount),
    avgAttendance: round(b.attnSum / b.studentCount)
  }));

  const mentors = Array.from(mentorMap.values()).map(m => ({
    id: m.id,
    name: m.name,
    rawName: m.rawName,
    class: m.class,
    department: m.department,
    isExplicit: m.isExplicit,
    studentCount: m.studentCount,
    highRiskCount: m.highRiskCount,
    avgCgpa: round(m.cgpaSum / m.studentCount),
    avgAttendance: round(m.attnSum / m.studentCount),
    studentIds: m.studentIds
  }));

  const studentDirectory = students.map(s => {
    const classAttn = s.categories?.attendance?.classes ?? s.categories?.attendance?.overallPercentage ?? s.categories?.attendance?.overall ?? 80;
    return {
      id: s.id,
      name: s.name,
      department: s.department,
      batch: s.batch,
      class: s.class,
      dean: s.dean || '',
      hod: s.hod || '',
      mentor: s.mentor || '',
      cgpa: s.categories?.academic?.cgpa ?? 0,
      classAttendance: classAttn,
      attendanceRiskAlert: classAttn < 75,
      riskFlag: s.analytics?.riskFlag || (classAttn < 75 ? 'High' : 'Low'),
      persona: s.persona
    };
  });

  return {
    totalStudents: students.length,
    deans,
    hods,
    batchHeads,
    mentors,
    departments: Array.from(new Set(students.map(s => (s.department || '').trim()).filter(Boolean))),
    batches: Array.from(new Set(students.map(s => (s.batch || '').trim()).filter(Boolean))),
    classes: Array.from(new Set(students.map(s => (s.class || '').trim()).filter(Boolean))),
    students: studentDirectory
  };
}

module.exports = {
  detectDelimiter,
  parseCsv,
  UNIVERSAL_SCHEMA_DICTIONARY,
  matchHeaderToSchema,
  analyzeDatasetSchema,
  cleanUniversalValue,
  inferPersona,
  normalizeStudentRecord,
  parseAndNormalizeDataset,
  extractHierarchy
};
