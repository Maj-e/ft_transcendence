/**
 * Script de prueba para el sistema de armas e inventario
 * Ejecutar: node test-weapons.js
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

async function testWeaponSystem() {
  console.log('\n⚔️  Iniciando test del sistema de armas...\n');
  
  try {
    // 1. Unir jugador Ranger (tiene arco y daga)
    const p1 = await api('/join', 'POST', {
      name: 'Legolas',
      classType: 'ranger'
    });
    log('1. Legolas (Ranger) se une', {
      playerId: p1.playerId,
      inventory: p1.gameState.players[0].inventory,
      weapon: p1.gameState.players[0].weapon
    });
    
    // 2. Unir jugador Fighter
    const p2 = await api('/join', 'POST', {
      name: 'Aragorn',
      classType: 'fighter'
    });
    log('2. Aragorn (Fighter) se une', {
      playerId: p2.playerId,
      inventory: p2.gameState.players[1].inventory,
      weapon: p2.gameState.players[1].weapon
    });
    
    // 3. Ver estado inicial
    let state = await api('/state');
    console.log('\n📊 Inventarios iniciales:');
    state.players.forEach(p => {
      console.log(`  ${p.name}: ${JSON.stringify(p.inventory)} | Equipado: ${p.weapon?.name || 'none'}`);
    });
    
    // 4. P1 cambia de arma (de bow a dagger)
    console.log('\n🔄 TURNO 1 - Legolas cambia de arma');
    const change1 = await api('/action', 'POST', {
      playerId: 'p1',
      action: { 
        type: 'changeWeapon', 
        weaponId: 'dagger'
      }
    });
    log('4. Legolas cambia a daga', {
      result: change1.result,
      weaponEquipped: change1.weapon?.name,
      turnStillActive: change1.gameState.activePlayerId === 'p1'
    });
    
    // 5. P1 intenta cambiar a un arma que no tiene (debe fallar)
    console.log('\n❌ Intenta equipar arma que no tiene');
    const change2 = await api('/action', 'POST', {
      playerId: 'p1',
      action: { 
        type: 'changeWeapon', 
        weaponId: 'two_handed_sword'
      }
    });
    log('5. Legolas intenta equipar espada 2H (no la tiene)', change2);
    
    // 6. P1 se mueve (debe terminar su turno)
    console.log('\n🚶 Legolas se mueve');
    state = await api('/state');
    const p1Pos = state.players[0].position;
    const move1 = await api('/action', 'POST', {
      playerId: 'p1',
      action: { 
        type: 'move', 
        x: p1Pos.x + 2, 
        y: p1Pos.y + 1
      }
    });
    log('6. Legolas se mueve', {
      result: move1.result,
      newActivePlayer: move1.gameState.activePlayerId,
      turnNumber: move1.gameState.turnNumber
    });
    
    // 7. P2 cambia de arma
    console.log('\n🔄 TURNO 2 - Aragorn cambia de arma');
    state = await api('/state');
    console.log(`Inventario de Aragorn:`, state.players[1].inventory);
    
    const change3 = await api('/action', 'POST', {
      playerId: 'p2',
      action: { 
        type: 'changeWeapon', 
        weaponId: state.players[1].inventory[1] // Segunda arma
      }
    });
    log('7. Aragorn cambia de arma', {
      result: change3.result,
      newWeapon: change3.weapon?.name,
      stillHisTurn: change3.gameState ? change3.gameState.activePlayerId === 'p2' : 'N/A'
    });
    
    // 8. P2 se mueve
    console.log('\n🚶 Aragorn se mueve');
    state = await api('/state');
    const p2Pos = state.players[1].position;
    const move2 = await api('/action', 'POST', {
      playerId: 'p2',
      action: { 
        type: 'move', 
        x: p2Pos.x + 1, 
        y: p2Pos.y + 2
      }
    });
    log('8. Aragorn se mueve', {
      result: move2.result,
      newActivePlayer: move2.gameState.activePlayerId
    });
    
    // 9. Estado final
    state = await api('/state');
    log('9. Estado final del juego', {
      turnNumber: state.turnNumber,
      activePlayer: state.activePlayerId,
      players: state.players.map(p => ({
        name: p.name,
        position: p.position,
        weapon: p.weapon?.name,
        inventory: p.inventory
      }))
    });
    
    console.log('\n✅ Test completado exitosamente!\n');
    
  } catch (error) {
    console.error('\n❌ Error en el test:', error.message);
    console.error(error);
  }
}

// Ejecutar el test
testWeaponSystem();
