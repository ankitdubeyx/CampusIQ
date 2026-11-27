/**
 * Test Suite: CampusIQ Real-Time Gemini AI Chatbot & Telemetry Engine
 */
const http = require('http');
const app = require('./server');

const server = app.listen(3098, async () => {
  console.log('\n======================================================');
  console.log('🤖 Running Comprehensive Gemini Chatbot Verification Tests');
  console.log('======================================================\n');

  function postChat(payload) {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify(payload);
      const req = http.request({
        hostname: 'localhost',
        port: 3098,
        path: '/api/chat',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data)
        }
      }, res => {
        let body = '';
        res.on('data', chunk => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(body) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: body });
          }
        });
      });
      req.on('error', reject);
      req.write(data);
      req.end();
    });
  }

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Reset database to 0 students to test clean/stateless boot
    await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3098,
        path: '/api/reset',
        method: 'POST'
      }, res => {
        res.on('data', () => {});
        res.on('end', resolve);
      });
      req.on('error', reject);
      req.end();
    });
    console.log('[Setup] Database reset to 0 students (stateless scenario).\n');

    // TEST 1: System inquiry (Developer & Attribution)
    console.log('--- Test 1: Developer Attribution ---');
    const t1 = await postChat({ message: 'Who developed CampusIQ?' });
    assert(t1.status === 200, 'HTTP 200 status returned');
    assert(t1.data.success === true, 'Success flag is true');
    assert(t1.data.reply.includes('Ankit Kumar Dubey'), 'Attribution confirms Ankit Kumar Dubey');
    console.log('    Provider:', t1.data.provider, '| Model:', t1.data.model);

    // TEST 2: Cohort inquiry in 0-student state (Verifies fallback to reference cohort)
    console.log('\n--- Test 2: Cohort Query on Fresh Database (Auto-Cohort Fallback) ---');
    const t2 = await postChat({ message: 'Who are the top 5 students needing attendance remediation in CSE?' });
    assert(t2.status === 200, 'HTTP 200 status returned');
    assert(t2.data.success === true, 'Success flag is true');
    assert(t2.data.reply.length > 50, 'Substantive response provided');
    assert(!t2.data.reply.includes('0 records (awaiting dataset ingestion)'), 'Gracefully used reference cohort rather than failing with 0 records');
    console.log('    Provider:', t2.data.provider, '| Model:', t2.data.model);
    console.log('    Snippet:', t2.data.reply.slice(0, 120).replace(/\n/g, ' '));

    // TEST 3: Individual student encouraging note
    console.log('\n--- Test 3: Individual Student Note Drafting ---');
    const t3 = await postChat({ message: 'Draft an encouraging note for Aarav' });
    assert(t3.status === 200, 'HTTP 200 status returned');
    assert(t3.data.success === true, 'Success flag is true');
    assert(t3.data.reply.toLowerCase().includes('aarav'), 'Contains Aarav name');
    console.log('    Provider:', t3.data.provider, '| Model:', t3.data.model);

    // TEST 4: Statutory Attendance Recovery Math
    console.log('\n--- Test 4: Statutory Attendance Recovery Roadmap ---');
    const t4 = await postChat({ message: 'What is the statutory attendance recovery formula and how many classes are needed for 75%?' });
    assert(t4.status === 200, 'HTTP 200 status returned');
    assert(t4.data.success === true, 'Success flag is true');
    assert(t4.data.reply.includes('75%') || t4.data.reply.includes('Attendance'), 'Explains 75% statutory recovery');
    console.log('    Provider:', t4.data.provider, '| Model:', t4.data.model);

    // TEST 5: Mathematical calculation
    console.log('\n--- Test 5: Mathematical Arithmetic Evaluation ---');
    const t5 = await postChat({ message: 'calculate (42 / 60) * 100' });
    assert(t5.status === 200, 'HTTP 200 status returned');
    assert(t5.data.success === true, 'Success flag is true');
    assert(t5.data.reply.includes('70'), 'Correctly computed 70%');

    // TEST 6: Client-forwarded students payload
    console.log('\n--- Test 6: Client-Forwarded In-Memory Students Payload ---');
    const mockClientStudents = [
      {
        id: 'CS-901',
        name: 'Devansh Verma',
        department: 'Computer Science & Engineering',
        categories: {
          attendance: { classes: 62 },
          academic: { cgpa: 8.5 }
        }
      }
    ];
    const t6 = await postChat({
      message: 'Draft a remediation notice for Devansh',
      students: mockClientStudents
    });
    assert(t6.status === 200, 'HTTP 200 status returned');
    assert(t6.data.success === true, 'Success flag is true');
    assert(t6.data.reply.toLowerCase().includes('devansh'), 'Recognized client-forwarded student Devansh');
    console.log('    Provider:', t6.data.provider, '| Model:', t6.data.model);

    // Load sample for general state
    await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3098,
        path: '/api/load-sample',
        method: 'POST'
      }, res => {
        res.on('data', () => {});
        res.on('end', resolve);
      });
      req.on('error', reject);
      req.end();
    });

    console.log('\n======================================================');
    console.log(`Summary: ${passed} PASSED, ${failed} FAILED`);
    console.log('======================================================\n');
  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
});
