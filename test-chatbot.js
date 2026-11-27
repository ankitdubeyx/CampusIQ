/**
 * Test Suite: CampusIQ Real-Time Gemini AI Chatbot & Telemetry Engine
 * Verifies universal question answering with API key and dynamic dataset notice behavior.
 */
const http = require('http');
const app = require('./server');

const server = app.listen(3097, async () => {
  console.log('\n======================================================');
  console.log('🤖 Running Comprehensive Gemini Chatbot Verification Tests');
  console.log('======================================================\n');

  function postChat(payload) {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify(payload);
      const req = http.request({
        hostname: 'localhost',
        port: 3097,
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
    // 1. Reset database to 0 students to test stateless/unuploaded scenario
    await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3097,
        path: '/api/reset',
        method: 'POST'
      }, res => {
        res.on('data', () => {});
        res.on('end', resolve);
      });
      req.on('error', reject);
      req.end();
    });
    console.log('[Setup] Database reset to 0 students (dataset NOT uploaded).\n');

    // TEST 1: General Computer Science query when dataset is NOT uploaded
    console.log('--- Test 1: General Programming / CS Query (Dataset NOT Uploaded) ---');
    const t1 = await postChat({
      message: 'Explain how quicksort works in simple terms and its average time complexity.',
      isDatasetUploaded: false
    });
    assert(t1.status === 200, 'HTTP 200 status returned');
    assert(t1.data.success === true, 'Success flag is true');
    assert(t1.data.reply.toLowerCase().includes('quicksort') || t1.data.reply.toLowerCase().includes('pivot'), 'Answers quicksort concept');
    assert(t1.data.reply.toLowerCase().includes('no custom student dataset') || t1.data.reply.toLowerCase().includes('dataset is currently uploaded') || t1.data.reply.toLowerCase().includes('no student dataset'), 'Gives user message that dataset is not uploaded');
    console.log('    Provider:', t1.data.provider, '| Model:', t1.data.model);

    // TEST 2: General Knowledge / Science query when dataset is NOT uploaded
    console.log('\n--- Test 2: General Science Query (Dataset NOT Uploaded) ---');
    const t2 = await postChat({
      message: 'What is photosynthesis and why is it important for living organisms?',
      isDatasetUploaded: false
    });
    assert(t2.status === 200, 'HTTP 200 status returned');
    assert(t2.data.success === true, 'Success flag is true');
    assert(t2.data.reply.toLowerCase().includes('chlorophyll') || t2.data.reply.toLowerCase().includes('light') || t2.data.reply.toLowerCase().includes('photosynthesis'), 'Answers photosynthesis question');
    assert(t2.data.reply.toLowerCase().includes('no custom student dataset') || t2.data.reply.toLowerCase().includes('dataset is currently uploaded') || t2.data.reply.toLowerCase().includes('no student dataset'), 'Gives user message that dataset is not uploaded');

    // TEST 3: Dataset-related query when dataset is NOT uploaded
    console.log('\n--- Test 3: Dataset-Related Query (Dataset NOT Uploaded) ---');
    const t3 = await postChat({
      message: 'Who are the students who need attendance remediation below 75% cutoff?',
      isDatasetUploaded: false
    });
    assert(t3.status === 200, 'HTTP 200 status returned');
    assert(t3.data.success === true, 'Success flag is true');
    assert(t3.data.reply.includes('75%') || t3.data.reply.toLowerCase().includes('attendance'), 'Explains attendance remediation criteria');
    assert(t3.data.reply.toLowerCase().includes('no custom student dataset') || t3.data.reply.toLowerCase().includes('dataset is currently uploaded') || t3.data.reply.toLowerCase().includes('no student dataset') || t3.data.reply.toLowerCase().includes('dataset is not uploaded'), 'Gives user message that dataset is not uploaded');

    // TEST 4: Developer attribution query
    console.log('\n--- Test 4: Developer Attribution ---');
    const t4 = await postChat({ message: 'Who developed CampusIQ?', isDatasetUploaded: false });
    assert(t4.status === 200, 'HTTP 200 status returned');
    assert(t4.data.success === true, 'Success flag is true');
    assert(t4.data.reply.includes('Ankit Kumar Dubey'), 'Attribution confirms Ankit Kumar Dubey');
    assert(t4.data.reply.toLowerCase().includes('no custom student dataset') || t4.data.reply.toLowerCase().includes('dataset'), 'Gives user message that dataset is not uploaded');

    // TEST 5: Dataset query when dataset IS uploaded
    console.log('\n--- Test 5: Dataset-Related Query (Dataset IS Uploaded) ---');
    const mockUploadedStudents = [
      {
        id: 'CS-801',
        name: 'Tanya Sharma',
        department: 'Computer Science & Engineering',
        class: 'CSE-A',
        categories: {
          attendance: { classes: 58 },
          academic: { cgpa: 7.2 }
        }
      },
      {
        id: 'CS-802',
        name: 'Kabir Mehta',
        department: 'Computer Science & Engineering',
        class: 'CSE-A',
        categories: {
          attendance: { classes: 88 },
          academic: { cgpa: 9.1 }
        }
      }
    ];
    const t5 = await postChat({
      message: 'Which students in CSE-A have attendance below 75%?',
      students: mockUploadedStudents,
      isDatasetUploaded: true
    });
    assert(t5.status === 200, 'HTTP 200 status returned');
    assert(t5.data.success === true, 'Success flag is true');
    assert(t5.data.reply.toLowerCase().includes('tanya'), 'Identifies uploaded student Tanya Sharma (58% attendance)');
    assert(!t5.data.reply.includes('No custom student dataset is currently uploaded'), 'Does NOT claim dataset is not uploaded when dataset IS uploaded');
    console.log('    Provider:', t5.data.provider, '| Model:', t5.data.model);

    // TEST 6: General question when dataset IS uploaded
    console.log('\n--- Test 6: General Question (Dataset IS Uploaded) ---');
    const t6 = await postChat({
      message: 'What is the difference between TCP and UDP?',
      students: mockUploadedStudents,
      isDatasetUploaded: true
    });
    assert(t6.status === 200, 'HTTP 200 status returned');
    assert(t6.data.success === true, 'Success flag is true');
    assert(t6.data.reply.toLowerCase().includes('connection') || t6.data.reply.toLowerCase().includes('tcp'), 'Answers TCP vs UDP question');
    assert(!t6.data.reply.includes('No custom student dataset is currently uploaded'), 'Does NOT claim dataset is not uploaded');
    console.log('    Provider:', t6.data.provider, '| Model:', t6.data.model);

    // Load sample for general state restoration
    await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 3097,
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
