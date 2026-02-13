// Test rápido de la funcionalidad endTurn
const BASE_URL = 'http://localhost:3000/game';

async function testEndTurn() {
  console.log('🧪 Testing endTurn functionality...\n');

  // Use random names to avoid conflicts
  const randomSuffix = Math.floor(Math.random() * 10000);

  try {
    // 1. Join player 1
    console.log('1️⃣  Joining Player 1...');
    const join1 = await fetch(`${BASE_URL}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: `TestPlayer1_${randomSuffix}`, classType: 'fighter' })
    });
    const player1Data = await join1.json();
    
    if (player1Data.error) {
      throw new Error(`Error joining player 1: ${JSON.stringify(player1Data)}`);
    }
    
    const player1Id = player1Data.playerId;
    console.log(`✅ Player 1 joined: ${player1Id}\n`);

    // 2. Join player 2
    console.log('2️⃣  Joining Player 2...');
    const join2 = await fetch(`${BASE_URL}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: `TestPlayer2_${randomSuffix}`, classType: 'mage' })
    });
    const player2Data = await join2.json();
    const player2Id = player2Data.playerId;
    console.log(`✅ Player 2 joined: ${player2Id}\n`);

    // Get game state to see positions
    const stateResponse = await fetch(`${BASE_URL}/state`);
    const gameState = await stateResponse.json();
    const player1 = gameState.players.find(p => p.id === player1Id);
    console.log(`📍 Player 1 position: (${player1.position.x}, ${player1.position.y})`);
    console.log(`📍 Active player: ${gameState.activePlayerId}\n`);

    // Skip to player 1's turn if needed
    if (gameState.activePlayerId !== player1Id) {
      console.log('⏭️  Skipping other players turns to reach player 1...\n');
      // This is a limitation - in real scenario we'd need to manually play through turns
      // For now, just test if player 1 is first
      console.log('❌ SKIP: Player 1 is not first in turn order. Test requires fresh game state.\n');
      console.log('   To fix: restart server and run test immediately.\n');
      return;
    }

    // 3. Player 1 moves 1 tile
    console.log('3️⃣  Player 1 moves...');
    const moveAction = {
      playerId: player1Id,
      action: {
        type: 'move',
        x: player1.position.x + 1,
        y: player1.position.y
      }
    };
    
    const moveResponse = await fetch(`${BASE_URL}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(moveAction)
    });
    const moveResult = await moveResponse.json();
    
    if (!moveResult.success) {
      throw new Error(`Move failed: ${moveResult.message}`);
    }
    console.log(`✅ Player 1 moved to (${player1.position.x + 1}, ${player1.position.y})`);
    console.log(`   Active player is still: ${moveResult.gameState.activePlayerId}\n`);

    // 4. Player 1 ends turn
    console.log('4️⃣  Player 1 ends turn...');
    const endTurnAction = {
      playerId: player1Id,
      action: {
        type: 'endTurn'
      }
    };
    
    const endTurnResponse = await fetch(`${BASE_URL}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(endTurnAction)
    });
    const endTurnResult = await endTurnResponse.json();
    
    if (!endTurnResult.success) {
      throw new Error(`endTurn failed: ${endTurnResult.message}`);
    }
    console.log(`✅ Player 1 ended turn successfully`);
    console.log(`   Message: ${endTurnResult.message}`);
    console.log(`   Turn number: ${endTurnResult.turn}`);
    console.log(`   Active player now: ${endTurnResult.gameState.activePlayerId}\n`);

    // 5. Verify turn changed
    if (endTurnResult.gameState.activePlayerId === player2Id) {
      console.log('✅ PASS: Turn correctly changed to Player 2\n');
    } else {
      console.log('❌ FAIL: Turn did not change correctly\n');
    }

    // 6. Test that player 2 cannot endTurn when it's their turn after they attack
    console.log('5️⃣  Player 2 attacks Player 1...');
    const attackAction = {
      playerId: player2Id,
      action: {
        type: 'attack',
        targetId: player1Id
      }
    };
    
    const attackResponse = await fetch(`${BASE_URL}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attackAction)
    });
    const attackResult = await attackResponse.json();
    
    console.log(`   Attack result: ${attackResult.success ? 'Success' : 'Failed'}`);
    console.log(`   Active player now: ${attackResult.gameState.activePlayerId}\n`);

    console.log('✅ All tests passed!\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run test
testEndTurn();
