import { createServerRegistry } from '@mcp-z/client';

// ===== YOUR SETTINGS =====
const OLIO_SESSION_ID = '7c693c14478480e49681a0fa25558a2d';
const NTFY_TOPIC = 'olio-alerts-simon-123';
const WATCHED_SHOPS = ['Tesco', 'Sainsbury', 'Lidl']; 
// =========================

const registry = createServerRegistry({
  olio: {
    command: 'npx',
    args: ['-y', 'olio-volunteer-mcp'],
    env: { OLIO_SESSION_ID }
  }
});

async function checkCollections() {
  let client;
  try {
    client = await registry.connect('olio');
    // The 'limit' argument has been removed here to fix the error
    const response = await client.callTool('list_available_collections');
    const data = response.json();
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
  } finally {
    if (client) await client.close();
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
setInterval(checkCollections, 2 * 60 * 1000);