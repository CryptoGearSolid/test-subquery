const fetch = require('node-fetch');

const url = "https://gateway.subquery.network/query/QmfWNqomCM2VRRGST2XeZzAPwitBy2zu66UMP3AUcMeCsF?apikey=1YK9T8Q9JVKMKVME28CYLRV1";

const headers = {
  "accept": "application/json, text/plain, */*",
  "accept-language": "en-US,en;q=0.9",
  "content-type": "application/json",
  "priority": "u=1, i",
  "sec-ch-ua": '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"macOS"',
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "cross-site",
  "Referer": "http://localhost:3000/"
};

const body = {
  "query": `   {  legacies(filter: {or: [{recovery: {some: {hash: { equalTo: "0x5726a1d9518c6370a09dddaf5930aaf36f9cf1e2b335f39cdbf23b4ab8df6386" }}}}]}) {   nodes {             id   owner   shareBase   updateInterval   challengeTimeout   lastFeePaidAt   active   tokens   hasInitialPay   previousOwner   challengeCanStart   distributionCanStart     builder {   id   contractsCount   }     beneficiary(orderBy: HASH_DESC) {   nodes {    id    hash    delay    delayUnit    distribution    distributionUnit    share    checkData    messageHash    checkTimestamp    switchLock   }         }         guardians(orderBy: HASH_DESC) {           nodes {              id    hash    messageTimestamp        messageHash               message    messageCheckTimestamp    messageCheck           }         }         recovery(orderBy: HASH_DESC) {           nodes {              id                hash                messageTimestamp        messageHash                message    messageCheckTimestamp    messageCheck           }         }          }  }   }   `,
  "variables": null,
  "operationName": null
};

async function makeRequest(requestNumber) {
  const startTime = Date.now();
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    if (response.ok) {
      console.log(`Request ${requestNumber}: ${responseTime}ms - SUCCESS`);
      return { success: true, responseTime, status: response.status };
    } else {
      console.log(`Request ${requestNumber}: ${responseTime}ms - FAILED (${response.status})`);
      return { success: false, responseTime, status: response.status };
    }
  } catch (error) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    console.log(`Request ${requestNumber}: ${responseTime}ms - ERROR: ${error.message}`);
    return { success: false, responseTime, error: error.message };
  }
}

async function runPerformanceTest() {
  const results = [];
  const totalRequests = 100;
  console.log(`Starting performance test with ${totalRequests} requests...\n`);
  
  // Make requests sequentially to avoid overwhelming the server
  for (let i = 1; i <= totalRequests; i++) {
    const result = await makeRequest(i);
    results.push(result);
    
    // Add a small delay between requests to be respectful to the server
    if (i < totalRequests) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  // Calculate statistics
  const successfulRequests = results.filter(r => r.success);
  const failedRequests = results.filter(r => !r.success);
  
  const responseTimes = successfulRequests.map(r => r.responseTime);
  const avgResponseTime = responseTimes.length > 0 ? 
    responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length : 0;
  
  const minResponseTime = responseTimes.length > 0 ? Math.min(...responseTimes) : 0;
  const maxResponseTime = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;
  
  // Print summary
  console.log('\n=== PERFORMANCE TEST SUMMARY ===');
  console.log(`Total Requests: ${totalRequests}`);
  console.log(`Successful Requests: ${successfulRequests.length}`);
  console.log(`Failed Requests: ${failedRequests.length}`);
  console.log(`Success Rate: ${((successfulRequests.length / totalRequests) * 100).toFixed(2)}%`);
  
  if (successfulRequests.length > 0) {
    console.log(`\nResponse Time Statistics:`);
    console.log(`Average: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`Minimum: ${minResponseTime}ms`);
    console.log(`Maximum: ${maxResponseTime}ms`);
  }
  
  // Save detailed results to file
  const fs = require('fs');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `performance-test-${timestamp}.json`;
  
  const detailedResults = {
    timestamp: new Date().toISOString(),
    summary: {
      totalRequests,
      successfulRequests: successfulRequests.length,
      failedRequests: failedRequests.length,
      successRate: (successfulRequests.length / totalRequests) * 100,
      avgResponseTime,
      minResponseTime,
      maxResponseTime
    },
    results: results
  };
  
  fs.writeFileSync(filename, JSON.stringify(detailedResults, null, 2));
  console.log(`\nDetailed results saved to: ${filename}`);
}

// Run the test
runPerformanceTest().catch(console.error); 