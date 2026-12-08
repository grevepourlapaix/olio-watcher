const OLIO_SESSION_ID = 'c0c010c3bcb3b0bd7ecb1d9caaa4dbbf';
const NTFY_TOPIC = 'olio-alerts-simon-123';
const WATCHED_SHOPS = ['Tesco', 'Sainsbury', 'Lidl'];

async function checkCollections() {
  try {
    // We ask Olio's website directly for your available collections
    const response = await fetch('https://volunteers.olioex.com/api/v1/collections/available', {
      headers: {
        'Cookie': `_session_id=${OLIO_SESSION_ID}`,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-GB,en;q=0.9',
        'Referer': 'https://volunteers.olioex.com/available-collections',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin'
      }
    });

    if (!response.ok) {
      throw new Error(`Olio returned status: ${response.status}`);
    }

    const data = await response.json();
    const collections = data.collections || [];

    for (const collection of collections) {
      const shopName = collection.business?.name || collection.store?.name || '';
      
      if (WATCHED_SHOPS.some(w => shopName.toLowerCase().includes(w.toLowerCase()))) {
        console.log(`🎯 Found: ${shopName}`);
        await sendNotification(shopName, collection.id);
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
    body: `New collection at ${shopName}! ID: ${collectionId}`,
    headers: { 'Title': 'Olio Alert', 'Priority': 'urgent', 'Tags': 'rotating_light' }
  });
}

checkCollections();
