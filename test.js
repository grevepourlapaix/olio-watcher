const OLIO_SESSION_ID = 'c0c010c3bcb3b0bd7ecb1d9caaa4dbbf';

async function checkCollections() {
  try {
    const response = await fetch('https://volunteers.olioex.com/api/v4/collections/schedules', {
      headers: {
        'Cookie': `_session_id=${OLIO_SESSION_ID}`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Referer': 'https://volunteers.olioex.com/available-collections'
      }
    });

    const data = await response.json();
    
    // We just print the first 2 items so we can see the exact structure
    console.log("--- RAW DATA SAMPLE ---");
    if (Array.isArray(data)) {
       console.log(JSON.stringify(data.slice(0, 2), null, 2));
    } else {
       const items = data.collections || data.schedules || [];
       console.log(JSON.stringify(items.slice(0, 2), null, 2));
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkCollections();
