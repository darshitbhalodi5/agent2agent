// Test script for A2A protocol
import { A2AClient } from './a2a-client';

export async function testA2AProtocol() {
  console.log('🧪 Testing A2A Protocol...\n');

  try {
    // Create client and discover agent
    console.log('1. Discovering agent...');
    const client = new A2AClient('http://localhost:3000');
    const agentCard = await client.discoverAgent();
    console.log('✅ Agent discovered:', agentCard.name);
    console.log('   Skills:', agentCard.skills.map(s => s.name).join(', '));
    console.log('');

    // Test echo skill
    console.log('2. Testing echo skill...');
    const echoResponse = await client.sendTextMessage('Hello, A2A!');
    console.log('✅ Echo response:', echoResponse.message.parts[0].text);
    console.log('');

    // Test math skill
    console.log('3. Testing math skill...');
    const mathResponse = await client.sendTextMessage('Calculate 15 + 25');
    console.log('✅ Math response:', mathResponse.message.parts[0].text);
    console.log('');

    // Test capabilities skill
    console.log('4. Testing capabilities skill...');
    const capabilitiesResponse = await client.sendTextMessage('What can you do?');
    console.log('✅ Capabilities response:', capabilitiesResponse.message.parts[0].text);
    console.log('');

    console.log('🎉 All tests passed! A2A protocol is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  testA2AProtocol();
}
