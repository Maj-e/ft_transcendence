/**
 * Quick test script for basic lobby operations
 * 
 * Usage: node test-lobby-quick.js
 */

const API_BASE = 'http://localhost:3000';

async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };
    if (body) options.body = JSON.stringify(body);

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        if (!response.ok) {
            const error = await response.text();
            throw new Error(`${response.status}: ${error}`);
        }
        return response.json();
    } catch (error) {
        if (error.cause?.code === 'ECONNREFUSED') {
            throw new Error(`Cannot connect to server at ${API_BASE}. Is the server running? (npm run start:dev)`);
        }
        throw error;
    }
}

async function quickTest() {
    console.log('🚀 Quick Lobby Test\n');

    // Create lobby
    console.log('1️⃣  Creating lobby...');
    const lobby = await apiCall('/lobby/create', 'POST');
    console.log(`   ✅ Lobby: ${lobby.id}\n`);

    // Join players
    console.log('2️⃣  Adding players...');
    const p1 = await apiCall('/lobby/join', 'POST', {
        lobbyId: lobby.id,
        name: 'TestPlayer1'
    });
    const player1Id = p1.players[0].id;
    console.log(`   ✅ Player 1: ${player1Id}`);

    const p2 = await apiCall('/lobby/join', 'POST', {
        lobbyId: lobby.id,
        name: 'TestPlayer2'
    });
    const player2Id = p2.players[1].id;
    console.log(`   ✅ Player 2: ${player2Id}\n`);

    // Select characters
    console.log('3️⃣  Selecting characters...');
    await apiCall('/lobby/select-character', 'POST', {
        lobbyId: lobby.id,
        playerId: player1Id,
        characterId: 'mage'
    });
    console.log('   ✅ Player 1 → mage');

    await apiCall('/lobby/select-character', 'POST', {
        lobbyId: lobby.id,
        playerId: player2Id,
        characterId: 'fighter'
    });
    console.log('   ✅ Player 2 → fighter\n');

    // Mark ready
    console.log('4️⃣  Marking ready...');
    await apiCall('/lobby/ready', 'POST', {
        lobbyId: lobby.id,
        playerId: player1Id,
        ready: true
    });
    await apiCall('/lobby/ready', 'POST', {
        lobbyId: lobby.id,
        playerId: player2Id,
        ready: true
    });
    console.log('   ✅ All players ready\n');

    // Start game
    console.log('5️⃣  Starting game...');
    const game = await apiCall('/lobby/start', 'POST', { lobbyId: lobby.id });
    console.log(`   ✅ Game: ${game.gameId}\n`);

    // Get state
    console.log('6️⃣  Getting game state...');
    const state = await apiCall(`/game/${game.gameId}/state`);
    
    const activePlayer = state.players.find(p => p.id === state.activePlayerId);
    const activeName = activePlayer?.name || 'Unknown';
    console.log(`   ✅ Turn ${state.turnNumber}, Active: ${activeName}
`);

    // Perform action
    console.log('7️⃣  Performing action...');
    
    if (!activePlayer) {
        console.log('   ⚠️  No active player found, skipping action');
    } else {
        const activeId = activePlayer.id;
        
        // Try to move one cell to the right (east)
        const targetX = activePlayer.position.x + 1;
        const targetY = activePlayer.position.y;
        
        console.log(`   Current: (${activePlayer.position.x}, ${activePlayer.position.y}) → Target: (${targetX}, ${targetY})`);
        
        const result = await apiCall(`/game/${game.gameId}/action`, 'POST', {
            playerId: activeId,
            action: { type: 'move', x: targetX, y: targetY }
        });
        console.log(`   ✅ Action result: ${result.success ? 'Success' : 'Failed'}`);
        if (result.success) {
            console.log(`   📍 Player moved successfully`);
        } else {
            console.log(`   ⚠️  ${result.message}`);
        }
    }

    console.log('✨ Test completed!\n');
    console.log('Game ID:', game.gameId);
    console.log('Lobby ID:', lobby.id);
}

quickTest().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});
