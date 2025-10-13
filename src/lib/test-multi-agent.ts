// Test script for Multi-Agent System
import { A2AClient } from './a2a-client';
import { MultiAgentDiscovery } from './multi-agent-discovery';
import { InterAgentCommunication } from './inter-agent-communication';
import { AgentCard } from '../types/a2a';

export async function testMultiAgentSystem() {
  console.log('🤖 Testing Multi-Agent System...\n');

  try {
    // Test multi-agent discovery
    console.log('1. Testing multi-agent discovery...');
    const discovery = new MultiAgentDiscovery();
    const agents = await discovery.discoverAllAgents();
    console.log(`✅ Discovered ${agents.length} agents:`);
    agents.forEach(agent => {
      console.log(`   • ${agent.name} at ${agent.url}`);
      console.log(`     Skills: ${agent.skills.map(s => s.name).join(', ')}`);
    });
    console.log('');

    // Test individual agent communication
    console.log('2. Testing individual agent communication...');
    
    // Test weather agent
    console.log('   Testing Weather Agent (port 3001)...');
    const weatherClient = new A2AClient('http://localhost:3001');
    try {
      await weatherClient.discoverAgent();
      const weatherResponse = await weatherClient.sendTextMessage('What is the weather in New York?');
      const text = weatherResponse.message.parts[0]?.text || 'No text content';
      console.log('   ✅ Weather Agent Response:', text.substring(0, 100) + '...');
    } catch (error) {
      console.log('   ❌ Weather Agent not available:', error);
    }

    // Test activity agent
    console.log('   Testing Activity Agent (port 3002)...');
    const activityClient = new A2AClient('http://localhost:3002');
    try {
      await activityClient.discoverAgent();
      const activityResponse = await activityClient.sendTextMessage('What should I do today in London?');
      const text = activityResponse.message.parts[0]?.text || 'No text content';
      console.log('   ✅ Activity Agent Response:', text.substring(0, 100) + '...');
    } catch (error) {
      console.log('   ❌ Activity Agent not available:', error);
    }

    // Test main A2A agent
    console.log('   Testing Main A2A Agent (port 3000)...');
    const mainClient = new A2AClient('http://localhost:3000');
    try {
      await mainClient.discoverAgent();
      const mainResponse = await mainClient.sendTextMessage('What can you do?');
      const text = mainResponse.message.parts[0]?.text || 'No text content';
      console.log('   ✅ Main Agent Response:', text.substring(0, 100) + '...');
    } catch (error) {
      console.log('   ❌ Main Agent not available:', error);
    }

    console.log('');

    // Test inter-agent communication
    console.log('3. Testing inter-agent communication...');
    const interAgentComm = new InterAgentCommunication();
    
    // Test finding best agent for task
    console.log('   Finding best agent for weather task...');
    const weatherAgentUrl = await interAgentComm.findBestAgentForTask('weather information', 'weather');
    console.log(`   ✅ Best agent for weather: ${weatherAgentUrl || 'None found'}`);

    console.log('   Finding best agent for activity task...');
    const activityAgentUrl = await interAgentComm.findBestAgentForTask('activity recommendations', 'activity-recommendations');
    console.log(`   ✅ Best agent for activities: ${activityAgentUrl || 'None found'}`);

    // Test collaboration workflow
    console.log('   Testing weather-activity collaboration...');
    try {
      const collaborationId = await interAgentComm.createWeatherActivityWorkflow('Paris');
      console.log(`   ✅ Created collaboration: ${collaborationId}`);
      
      const collaboration = await interAgentComm.executeWeatherActivityWorkflow(collaborationId, 'Paris');
      console.log(`   ✅ Collaboration status: ${collaboration.status}`);
      console.log(`   ✅ Results from ${collaboration.results.size} agents`);
    } catch (error) {
      console.log('   ❌ Collaboration failed:', error);
    }

    console.log('');

    // Test discovery service
    console.log('4. Testing discovery service...');
    try {
      const discoveryResponse = await fetch('http://localhost:3000/api/discovery');
      const discoveryData = await discoveryResponse.json();
      console.log(`✅ Discovery service found ${discoveryData.agents.length} agents`);
      discoveryData.agents.forEach((agent: AgentCard) => {
        console.log(`   • ${agent.name} at ${agent.url}`);
      });
    } catch (error) {
      console.log('   ❌ Discovery service not available:', error);
    }

    console.log('');

    // Test skill-based discovery
    console.log('5. Testing skill-based discovery...');
    try {
      const weatherAgents = await discovery.findAgentsByTag('weather');
      console.log(`✅ Found ${weatherAgents.length} weather agents`);
      
      const activityAgents = await discovery.findAgentsByTag('activities');
      console.log(`✅ Found ${activityAgents.length} activity agents`);
    } catch (error) {
      console.log('   ❌ Skill-based discovery failed:', error);
    }

    console.log('\n🎉 Multi-agent system test completed!');

  } catch (error) {
    console.error('❌ Multi-agent system test failed:', error);
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  testMultiAgentSystem();
}
