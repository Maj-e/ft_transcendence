/*
**  Test del sistema de combate completo
**  Valida: movimiento, cambio de arma, ataque, y sistema hasCommitted
*/

const baseUrl = 'http://localhost:3000';

// Helper para hacer requests
async function api(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) options.body = JSON.stringify(body);
    
    const response = await fetch(`${baseUrl}${endpoint}`, options);
    return response.json();
}

async function testCombatSystem() {
    console.log('\n⚔️  Iniciando test del sistema de combate...\n');
    
    // Generate unique names per test run
    const timestamp = Date.now();
    const player1Name = `Gandalf${timestamp}`;
    const player2Name = `Aragorn${timestamp}`;
    
    try {
        // 1. Unir dos jugadores
        console.log('1️⃣  Uniendo jugadores al juego...');
        const joinResult1 = await api('/game/join', 'POST', {
            name: player1Name,
            classType: 'mage'
        });
        
        if (!joinResult1 || !joinResult1.gameState) {
            throw new Error(`Error joining player 1: ${JSON.stringify(joinResult1)}`);
        }
        
        const player1Id = joinResult1.playerId;
        const player1 = joinResult1.gameState.players.find(p => p.id === player1Id);
        console.log(`   ✅ ${player1.name} (${player1.id}) unido - Posición: (${player1.position.x}, ${player1.position.y})`);
        
        const joinResult2 = await api('/game/join', 'POST', {
            name: player2Name,
            classType: 'fighter'
        });
        
        if (!joinResult2 || !joinResult2.gameState) {
            throw new Error(`Error joining player 2: ${JSON.stringify(joinResult2)}`);
        }
        
        const player2Id = joinResult2.playerId;
        const player2 = joinResult2.gameState.players.find(p => p.id === player2Id);
        console.log(`   ✅ ${player2.name} (${player2.id}) unido - Posición: (${player2.position.x}, ${player2.position.y})`);
        
        // 2. Obtener estado inicial
        console.log('\n2️⃣  Estado inicial del juego:');
        let state = await api('/game/state');
        console.log(`   Turno: ${state.turnNumber}`);
        console.log(`   Jugador activo: ${state.activePlayerId}`);
        console.log(`   Jugadores: ${state.players.length}`);
        state.players.forEach(p => {
            console.log(`   - ${p.name}: HP ${p.currentHP}/${p.maxHP}, Arma: ${p.weapon?.name}, Inventario: [${p.inventory.join(', ')}]`);
        });
        
        // 3. Test de movimiento
        console.log('\n3️⃣  Test de movimiento:');
        const activePlayerId = state.activePlayerId;
        const activePlayer = state.players.find(p => p.id === activePlayerId);
        const newPosition = {
            x: activePlayer.position.x + 1,
            y: activePlayer.position.y
        };
        
        const moveResult = await api('/game/action', 'POST', {
            playerId: activePlayerId,
            action: {
                type: 'move',
                x: newPosition.x,
                y: newPosition.y
            }
        });
        console.log(`   ${moveResult.success ? '✅' : '❌'} Movimiento: ${moveResult.message}`);
        
        // 4. Actualizar estado
        state = await api('/game/state');
        const movedPlayer = state.players.find(p => p.id === activePlayerId);
        console.log(`   Nueva posición: (${movedPlayer.position.x}, ${movedPlayer.position.y})`);
        
        // 5. Test de cambio de arma
        console.log('\n4️⃣  Test de cambio de arma:');
        console.log(`   Arma actual: ${movedPlayer.weapon.name}`);
        console.log(`   Inventario: [${movedPlayer.inventory.join(', ')}]`);
        
        const secondWeaponId = movedPlayer.inventory[1];
        const changeResult = await api('/game/action', 'POST', {
            playerId: activePlayerId,
            action: {
                type: 'changeWeapon',
                weaponId: secondWeaponId
            }
        });
        console.log(`   ${changeResult.success ? '✅' : '❌'} Cambio de arma: ${changeResult.message}`);
        
        state = await api('/game/state');
        const playerAfterChange = state.players.find(p => p.id === activePlayerId);
        console.log(`   Nueva arma: ${playerAfterChange.weapon.name}`);
        
        // 6. Test de ataque
        console.log('\n5️⃣  Test de ataque:');
        const targetId = state.players.find(p => p.id !== activePlayerId).id;
        const targetBefore = state.players.find(p => p.id === targetId);
        console.log(`   Atacante: ${playerAfterChange.name} con ${playerAfterChange.weapon.name}`);
        console.log(`   Objetivo: ${targetBefore.name} - HP antes: ${targetBefore.currentHP}/${targetBefore.maxHP}`);
        
        const attackResult = await api('/game/action', 'POST', {
            playerId: activePlayerId,
            action: {
                type: 'attack',
                targetId: targetId
            }
        });
        console.log(`   ${attackResult.success ? '✅' : '❌'} Ataque: ${attackResult.message}`);
        
        state = await api('/game/state');
        const targetAfter = state.players.find(p => p.id === targetId);
        console.log(`   HP después: ${targetAfter.currentHP}/${targetAfter.maxHP}`);
        if (targetBefore.currentHP > targetAfter.currentHP) {
            console.log(`   💥 Daño infligido: ${targetBefore.currentHP - targetAfter.currentHP}`);
        } else {
            console.log(`   ⚠️  Ataque falló (no pasó roll de ataque)`);
        }
        
        // 7. Test: Intentar mover después de atacar (DEBE FALLAR)
        console.log('\n6️⃣  Test: Intentar mover después de atacar (debe fallar):');
        const moveAfterAttack = await api('/game/action', 'POST', {
            playerId: activePlayerId,
            action: {
                type: 'move',
                x: playerAfterChange.position.x + 1,
                y: playerAfterChange.position.y
            }
        });
        console.log(`   ${!moveAfterAttack.success ? '✅' : '❌'} Validación correcta: ${moveAfterAttack.message}`);
        
        // 8. Pasar turno y test del segundo jugador
        console.log('\n7️⃣  Turno del segundo jugador:');
        state = await api('/game/state');
        console.log(`   Jugador activo: ${state.activePlayerId}`);
        const currentPlayerId = state.activePlayerId;
        const currentPlayerData = state.players.find(p => p.id === currentPlayerId);
        
        // 9. Test: Atacar primero sin mover
        console.log('\n8️⃣  Test: Atacar sin mover primero:');
        const target2Id = state.players.find(p => p.id !== currentPlayerId).id;
        const attackFirst = await api('/game/action', 'POST', {
            playerId: currentPlayerId,
            action: {
                type: 'attack',
                targetId: target2Id
            }
        });
        console.log(`   ${attackFirst.success ? '✅' : '❌'} Ataque: ${attackFirst.message}`);
        
        // 10. Test: Intentar mover después de atacar (DEBE FALLAR)
        console.log('\n9️⃣  Test: Intentar mover tras atacar primero (debe fallar):');
        const moveAfterAttackFirst = await api('/game/action', 'POST', {
            playerId: currentPlayerId,
            action: {
                type: 'move',
                x: currentPlayerData.position.x + 1,
                y: currentPlayerData.position.y
            }
        });
        console.log(`   ${!moveAfterAttackFirst.success ? '✅' : '❌'} Validación correcta: ${moveAfterAttackFirst.message}`);
        
        // 11. Test: Cambiar arma después de atacar (DEBE FUNCIONAR)
        console.log('\n🔟 Test: Cambiar arma después de atacar (debe funcionar):');
        const changeAfterAttack = await api('/game/action', 'POST', {
            playerId: currentPlayerId,
            action: {
                type: 'changeWeapon',
                weaponId: currentPlayerData.inventory[1]
            }
        });
        console.log(`   ${changeAfterAttack.success ? '✅' : '❌'} Cambio de arma: ${changeAfterAttack.message}`);
        
        // 12. Estado final
        console.log('\n📊 Estado final del juego:');
        state = await api('/game/state');
        console.log(`   Turno: ${state.turnNumber}`);
        console.log(`   Jugador activo: ${state.activePlayerId}`);
        state.players.forEach(p => {
            console.log(`   - ${p.name}: HP ${p.currentHP}/${p.maxHP}, Arma: ${p.weapon?.name}`);
        });
        
        console.log('\n✅ Test completado exitosamente!\n');
        
    } catch (error) {
        console.error('\n❌ Error en el test:', error.message);
        console.error(error);
    }
}

// Ejecutar test
testCombatSystem();
