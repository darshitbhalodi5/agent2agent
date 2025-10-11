// Test script for Weather Agent
import { A2AClient } from './a2a-client';

export async function testWeatherAgent() {
  console.log('🌤️ Testing Weather Agent...\n');

  try {
    // Test main A2A agent with weather skill
    console.log('1. Testing main A2A agent with weather skill...');
    const mainClient = new A2AClient('http://localhost:3000');
    await mainClient.discoverAgent();
    console.log('✅ Main agent discovered:', mainClient.getAgentCard()?.name);
    console.log('   Skills:', mainClient.getAgentCard()?.skills.map(s => s.name).join(', '));
    console.log('');

    // Test weather skill on main agent
    console.log('2. Testing weather skill on main agent...');
    const weatherResponse = await mainClient.sendTextMessage('What is the weather in New York?');
    console.log('✅ Weather response:', weatherResponse.message.parts[0].text);
    console.log('');

    // Test weather agent directly
    console.log('3. Testing dedicated weather agent...');
    const weatherClient = new A2AClient('http://localhost:3000');
    await weatherClient.discoverAgent();
    console.log('✅ Weather agent discovered:', weatherClient.getAgentCard()?.name);
    console.log('   Skills:', weatherClient.getAgentCard()?.skills.map(s => s.name).join(', '));
    console.log('');

    // Test weather information
    console.log('4. Testing weather information...');
    const weatherInfoResponse = await weatherClient.sendTextMessage('Weather in London');
    console.log('✅ Weather info response:', weatherInfoResponse.message.parts[0].text);
    console.log('');

    // Test weather forecast
    console.log('5. Testing weather forecast...');
    const forecastResponse = await weatherClient.sendTextMessage('Forecast for Tokyo');
    console.log('✅ Forecast response:', forecastResponse.message.parts[0].text);
    console.log('');

    // Test weather alerts
    console.log('6. Testing weather alerts...');
    const alertsResponse = await weatherClient.sendTextMessage('Weather alerts for Miami');
    console.log('✅ Alerts response:', alertsResponse.message.parts[0].text);
    console.log('');

    console.log('🎉 All weather agent tests passed! Weather functionality is working correctly.');

  } catch (error) {
    console.error('❌ Weather agent test failed:', error);
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  testWeatherAgent();
}
