const OLIO_SESSION_ID = 'c0c010c3bcb3b0bd7ecb1d9caaa4dbbf';
const NTFY_TOPIC = 'olio-alerts-simon-123';
const WATCHED_SHOPS = ['Tesco', 'Sainsbury', 'Lidl'];

async function checkCollections() {
  try {
    // We are now using the correct v4 API URL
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
    
    // The data structure might be slightly different in v4, so we check both possibilities
    const collections = data.collections || data.schedules || [];
    
    // If the response is an array directly, we use it
    const items = Array.isArray(data) ? data : collections;

    for (const item of items) {
      // Sometimes the business name is nested deeper
      const shopName = item.business?.name || item.store?.name || item.business_name || '';
      
      if (WATCHED_SHOPS.some(w => shopName.toLowerCase().includes(w.toLowerCase()))) {
        console.log(`🎯 Found: ${shopName}`);
        // Using the collection ID to send the alert
        await sendNotification(shopName, item.id || item.collection_id);
      }
    }
    console.log('Check done.');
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
