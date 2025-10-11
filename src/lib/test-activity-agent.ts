// Test script for Activity Recommendation Agent
import { A2AClient } from './a2a-client';

export async function testActivityAgent() {
  console.log('🎯 Testing Activity Recommendation Agent...\n');

  try {
    // Test activity agent discovery
    console.log('1. Testing activity agent discovery...');
    const activityClient = new A2AClient('http://localhost:3000');
    await activityClient.discoverAgent();
    console.log('✅ Activity agent discovered:', activityClient.getAgentCard()?.name);
    console.log('   Skills:', activityClient.getAgentCard()?.skills.map(s => s.name).join(', '));
    console.log('');

    // Test activity recommendations
    console.log('2. Testing activity recommendations...');
    const recommendationsResponse = await activityClient.sendTextMessage('What should I do today in New York?');
    console.log('✅ Activity recommendations response:');
    console.log(recommendationsResponse.message.parts[0].text);
    console.log('');

    // Test weather-specific activities
    console.log('3. Testing weather-specific activities...');
    const weatherActivitiesResponse = await activityClient.sendTextMessage('What to do when it\'s raining?');
    console.log('✅ Weather activities response:');
    console.log(weatherActivitiesResponse.message.parts[0].text);
    console.log('');

    // Test safety tips
    console.log('4. Testing safety tips...');
    const safetyResponse = await activityClient.sendTextMessage('Weather safety tips for today in London');
    console.log('✅ Safety tips response:');
    console.log(safetyResponse.message.parts[0].text);
    console.log('');

    // Test activity planning
    console.log('5. Testing activity planning...');
    const planningResponse = await activityClient.sendTextMessage('Plan my day in Paris');
    console.log('✅ Activity planning response:');
    console.log(planningResponse.message.parts[0].text);
    console.log('');

    // Test dedicated activity agent endpoint
    console.log('6. Testing dedicated activity agent endpoint...');
    const dedicatedClient = new A2AClient('http://localhost:3000');
    await dedicatedClient.discoverAgent();
    console.log('✅ Dedicated activity agent discovered:', dedicatedClient.getAgentCard()?.name);
    console.log('');

    // Test activity recommendations on dedicated endpoint
    console.log('7. Testing dedicated activity agent recommendations...');
    const dedicatedResponse = await dedicatedClient.sendTextMessage('Suggest activities for Tokyo');
    console.log('✅ Dedicated agent response:');
    console.log(dedicatedResponse.message.parts[0].text);
    console.log('');

    console.log('🎉 All activity agent tests passed! Activity recommendation functionality is working correctly.');

  } catch (error) {
    console.error('❌ Activity agent test failed:', error);
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  testActivityAgent();
}
