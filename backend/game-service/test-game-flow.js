/**
 * Script de prueba para el flujo completo del juego
 * Ejecutar: node test-game-flow.js
 */

const BASE_URL = 'http://localhost:3000/game';

async function api(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }
  
  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  return response.json();
}

function log(title, data) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📍 ${title}`);
  console.log('='.repeat(60));
  console.log(JSON.stringify(data, null, 2));
}

async function testGameFlow() {
  console.log('\n🎮 Iniciando test del flujo de juego...\n');
  
  try {
    // 1. Estado inicial
    let state = await api('/state');
    log('1. Estado inicial (vacío)', state);
    
    // 2. Unir jugador 1
    const p1 = await api('/join', 'POST', {
      name: 'Aragorn',
      classType: 'fighter'
    });
    log('2. Aragorn se une (Fighter)', {
      playerId: p1.playerId,
      position: p1.gameState.players[0].position,
      movement: p1.gameState.players[0].movement
    });
    
    // 3. Unir jugador 2
    const p2 = await api('/join', 'POST', {
      name: 'Gandalf',
      classType: 'mage'
    });
    log('3. Gandalf se une (Mage)', {
      playerId: p2.playerId,
      position: p2.gameState.players[1].position,
      movement: p2.gameState.players[1].movement
    });
    
    // 4. Ver estado con ambos jugadores
    state = await api('/state');
    log('4. Estado con 2 jugadores', {
      activePlayerId: state.activePlayerId,
      players: state.players.map(p => ({
        id: p.id,
        name: p.name,
        position: p.position,
        movement: p.movement
      }))
    });
    
    const player1Pos = state.players[0].position;
    const player1Movement = state.players[0].movement;
    
    // 5. Turno 1 - P1 mueve dentro de rango
    console.log(`\n🔵 TURNO 1 - ${state.players[0].name} mueve`);
    const validMove = {
      x: player1Pos.x + 2,
      y: player1Pos.y + 1
    };
    const distance = Math.abs(validMove.x - player1Pos.x) + Math.abs(validMove.y - player1Pos.y);
    
    const move1 = await api('/action', 'POST', {
      playerId: 'p1',
      action: { type: 'move', x: validMove.x, y: validMove.y }
    });
    log(`5. P1 mueve de (${player1Pos.x},${player1Pos.y}) a (${validMove.x},${validMove.y})`, {
      distance,
      maxMovement: player1Movement,
      result: move1.result,
      newActivePlayer: move1.gameState.activePlayerId
    });
    
    // 6. Intentar que P1 mueva de nuevo (debe fallar)
    console.log('\n⚠️  Intentando que P1 mueva otra vez (debe fallar)');
    const move1Again = await api('/action', 'POST', {
      playerId: 'p1',
      action: { type: 'move', x: validMove.x + 1, y: validMove.y }
    });
    log('6. P1 intenta moverse de nuevo', move1Again.result);
    
    state = await api('/state');
    const player2Pos = state.players[1].position;
    const player2Movement = state.players[1].movement;
    
    // 7. Turno 2 - P2 mueve dentro de rango
    console.log(`\n🔵 TURNO 2 - ${state.players[1].name} mueve`);
    const validMove2 = {
      x: player2Pos.x + 1,
      y: player2Pos.y + 2
    };
    const distance2 = Math.abs(validMove2.x - player2Pos.x) + Math.abs(validMove2.y - player2Pos.y);
    
    const move2 = await api('/action', 'POST', {
      playerId: 'p2',
      action: { type: 'move', x: validMove2.x, y: validMove2.y }
    });
    log(`7. P2 mueve de (${player2Pos.x},${player2Pos.y}) a (${validMove2.x},${validMove2.y})`, {
      distance: distance2,
      maxMovement: player2Movement,
      result: move2.result,
      turnNumber: move2.gameState.turnNumber,
      newActivePlayer: move2.gameState.activePlayerId
    });
    
    // 8. Intentar que P2 mueva muy lejos (debe fallar)
    console.log('\n⚠️  Intentando que P1 mueva muy lejos (debe fallar)');
    const farMove = await api('/action', 'POST', {
      playerId: 'p1',
      action: { type: 'move', x: 0, y: 0 }
    });
    log('8. P1 intenta moverse muy lejos', farMove.result);
    
    // 9. P1 mueve válido en el Turno 2
    console.log(`\n🔵 TURNO 2 (ronda 2) - ${state.players[0].name} mueve`);
    state = await api('/state');
    const currentP1Pos = state.players[0].position;
    const validMove3 = {
      x: currentP1Pos.x + 2,
      y: currentP1Pos.y
    };
    
    const move3 = await api('/action', 'POST', {
      playerId: 'p1',
      action: { type: 'move', x: validMove3.x, y: validMove3.y }
    });
    log(`9. P1 mueve en turno 2 a (${validMove3.x},${validMove3.y})`, {
      result: move3.result,
      turnNumber: move3.gameState.turnNumber,
      activePlayer: move3.gameState.activePlayerId
    });
    
    // 10. Estado final
    state = await api('/state');
    log('10. Estado final', {
      turnNumber: state.turnNumber,
      activePlayer: state.activePlayerId,
      players: state.players.map(p => ({
        id: p.id,
        name: p.name,
        position: p.position
      }))
    });
    
    console.log('\n✅ Test completado exitosamente!\n');
    
  } catch (error) {
    console.error('\n❌ Error en el test:', error.message);
    console.error(error);
  }
}

// Ejecutar el test
testGameFlow();
