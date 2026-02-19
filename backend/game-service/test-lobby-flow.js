/**
 * Test script for complete lobby-to-game flow
 * 
 * This script simulates:
 * 1. Creating a lobby
 * 2. Multiple players joining
 * 3. Character selection
 * 4. Ready status
 * 5. Game start
 * 6. In-game actions
 */

const API_BASE = 'http://localhost:3000';

// Helper function for API calls
async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        const data = await response.json();
        
        if (!response.ok) {
            console.error(`❌ Error in ${endpoint}:`, data);
            throw new Error(`API call failed: ${response.statusText}`);
        }
        
        return data;
    } catch (error) {
        if (error.cause?.code === 'ECONNREFUSED') {
            throw new Error(`\n❌ Cannot connect to server at ${API_BASE}\n\nPlease start the server first:\n  cd backend/game-service\n  npm run start:dev\n`);
        }
        throw error;
    }
}

// Color codes for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function section(title) {
    console.log('\n' + '='.repeat(60));
    log(`  ${title}`, 'bright');
    console.log('='.repeat(60) + '\n');
}

async function runTest() {
    try {
        section('🎮 Lobby & Game Flow Test');

        // Step 1: Create lobby
        section('📋 Step 1: Create Lobby');
        const lobby = await apiCall('/lobby/create', 'POST');
        const lobbyId = lobby.id;
        log(`✅ Lobby created: ${lobbyId}`, 'green');
        console.log(JSON.stringify(lobby, null, 2));

        // Step 2: Players join
        section('👥 Step 2: Players Join');
        const players = [];
        const playerNames = ['Alice', 'Bob', 'Charlie', 'Diana'];
        const characterClasses = ['mage', 'fighter', 'barbarian', 'rogue'];

        for (let i = 0; i < 4; i++) {
            const result = await apiCall('/lobby/join', 'POST', {
                lobbyId,
                name: playerNames[i],
            });
            
            // Extract the player ID from the result
            const player = result.players.find(p => p.name === playerNames[i]);
            players.push({
                id: player.id,
                name: playerNames[i],
                class: characterClasses[i],
            });
            
            log(`✅ index ${i} ${playerNames[i]} joined (ID: ${player.id})`, 'green');
        }

        // Step 3: List lobbies
        section('📊 Step 3: List Lobbies');
        const lobbies = await apiCall('/lobby', 'GET');
        log(`✅ Found ${lobbies.length} lobby(ies)`, 'green');
        console.log(JSON.stringify(lobbies, null, 2));

        // Step 4: Select characters
        section('🎭 Step 4: Select Characters');
        for (const player of players) {
            await apiCall('/lobby/select-character', 'POST', {
                lobbyId,
                playerId: player.id,
                characterId: player.class,
            });
            log(`✅ ${player.name} selected ${player.class}`, 'green');
        }

        // Step 5: Mark players as ready
        section('✋ Step 5: Mark Players Ready');
        for (const player of players) {
            const result = await apiCall('/lobby/ready', 'POST', {
                lobbyId,
                playerId: player.id,
                ready: true,
            });
            log(`✅ ${player.name} is ready`, 'green');
        }

        // Show lobby state before starting
        const lobbyState = await apiCall('/lobby', 'GET');
        log('\n📊 Lobby state before start:', 'cyan');
        console.log(JSON.stringify(lobbyState, null, 2));

        // Step 6: Start game
        section('🚀 Step 6: Start Game');
        const gameStart = await apiCall('/lobby/start', 'POST', { lobbyId });
        const gameId = gameStart.gameId;
        log(`✅ Game started: ${gameId}`, 'green');
        console.log(JSON.stringify(gameStart, null, 2));

        // Step 7: Get initial game state
        section('🎲 Step 7: Initial Game State');
        const initialState = await apiCall(`/game/${gameId}/state`, 'GET');
        log('✅ Game state retrieved', 'green');
        console.log(JSON.stringify(initialState, null, 2));

        // Step 8: Perform some actions
        section('⚔️  Step 8: Perform Actions');
        
        const activePlayerId = initialState.activePlayerId;
        if (activePlayerId) {
            const activePlayer = initialState.players.find(p => p.id === activePlayerId);
            log(`\n🎯 Active player: ${activePlayer?.name} (${activePlayerId})`, 'yellow');
            
            // Try to move
            log('📍 Action 1: Move', 'cyan');
            try {
                const activePlayer = initialState.players.find(p => p.id === activePlayerId);
                if (!activePlayer) {
                    log('⚠️  Active player not found', 'yellow');
                } else {
                    const targetX = activePlayer.position.x + 1;
                    const targetY = activePlayer.position.y;
                    
                    log(`   Current position: (${activePlayer.position.x}, ${activePlayer.position.y})`, 'cyan');
                    log(`   Target position: (${targetX}, ${targetY})`, 'cyan');
                    
                    const moveResult = await apiCall(`/game/${gameId}/action`, 'POST', {
                        playerId: activePlayerId,
                        action: {
                            type: 'move',
                            x: targetX,
                            y: targetY,
                        },
                    });
                    log('✅ Move action completed', 'green');
                    console.log('Result:', JSON.stringify(moveResult, null, 2));
                }
            } catch (error) {
                log(`⚠️  Move failed: ${error.message}`, 'yellow');
            }

            // Try to attack (if there's an enemy nearby)
            log('\n⚔️  Action 2: Attack', 'cyan');
            try {
                const state = await apiCall(`/game/${gameId}/state`, 'GET');
                const activePlayer = state.players.find(p => p.id === activePlayerId);
                
                // Find another player to attack
                const targetPlayer = state.players.find(p => p.id !== activePlayerId);
                
                if (targetPlayer) {
                    const attackResult = await apiCall(`/game/${gameId}/action`, 'POST', {
                        playerId: activePlayerId,
                        action: {
                            type: 'attack',
                            targetId: targetPlayer.id,
                        },
                    });
                    log('✅ Attack action completed', 'green');
                    console.log('Result:', JSON.stringify(attackResult, null, 2));
                } else {
                    log('⚠️  No target available for attack', 'yellow');
                }
            } catch (error) {
                log(`⚠️  Attack failed: ${error.message}`, 'yellow');
            }

            // End turn
            log('\n🔄 Action 3: End Turn', 'cyan');
            try {
                const endTurnResult = await apiCall(`/game/${gameId}/action`, 'POST', {
                    playerId: activePlayerId,
                    action: {
                        type: 'endTurn',
                    },
                });
                log('✅ Turn ended', 'green');
                console.log('Result:', JSON.stringify(endTurnResult, null, 2));
            } catch (error) {
                log(`⚠️  End turn failed: ${error.message}`, 'yellow');
            }
        }

        // Final game state
        section('🏁 Final Game State');
        const finalState = await apiCall(`/game/${gameId}/state`, 'GET');
        log('✅ Final game state retrieved', 'green');
        console.log(JSON.stringify(finalState, null, 2));

        section('✨ Test Completed Successfully');
        log('All steps executed without critical errors!', 'green');

    } catch (error) {
        console.error('\n❌ Test failed:', error);
        console.error(error.stack);
        process.exit(1);
    }
}

// Run the test
log('Starting lobby flow test...', 'bright');
log(`Target: ${API_BASE}\n`, 'cyan');

runTest().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
