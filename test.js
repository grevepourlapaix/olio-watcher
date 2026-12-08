const OLIO_SESSION_ID = 'c0c010c3bcb3b0bd7ecb1d9caaa4dbbf';
const NTFY_TOPIC = 'olio-alerts-simon-123';
// Hardcoded to Iceland for this test
const WATCHED_SHOPS = ['Iceland']; 

async function checkCollections() {
  try {
    const response = await fetch('https://volunteers.olioex.com/api/v4/collections/schedules', {
      headers: {
        'Cookie': `_session_id=${OLIO_SESSION_ID}`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-GB,en;q=0.9',
        'Referer': 'https://volunteers.olioex.com/available-collections'
      }
    });

    if (!response.ok) {
      throw new Error(`Olio returned status: ${response.status}`);
    }

    const data = await response.json();
    const items = Array.isArray(data) ? data : (data.collections || data.schedules || []);

    let foundCount = 0;

    for (const item of items) {
      const shopName = item.business?.name || item.store?.name || item.business_name || '';
      
      if (WATCHED_SHOPS.some(w => shopName.toLowerCase().includes(w.toLowerCase()))) {
        console.log(`🎯 Found: ${shopName}`);
        await sendNotification(shopName, item.id || item.collection_id);
        foundCount++;
      }
    }
    
    if (foundCount > 0) {
      console.log(`Test Successful: Sent ${foundCount} notification(s) to your phone!`);
    } else {
      console.log('Check done. (No Iceland slots available right now)');
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function sendNotification(shopName, collectionId) {
  await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: 'POST',
    body: `New collection at ${shopName}!`,
    headers: { 'Title': 'Olio Alert', 'Priority': 'urgent', 'Tags': 'rotating_light' }
  });
}

checkCollections();
