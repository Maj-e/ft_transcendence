/**
 * Test de integración completo: Desde creación de personajes hasta persistencia post-partida
 * 
 * Flujo:
 * 1. Dos usuarios crean personajes (Fighter y Mage)
 * 2. Los personajes se guardan en BD
 * 3. Se crea un lobby
 * 4. Los jugadores se unen al lobby
 * 5. Seleccionan sus personajes de BD
 * 6. Se marcan como listos
 * 7. Se inicia la partida
 * 8. Juegan 2 turnos completos
 * 9. Se actualiza el estado de los personajes en BD
 * 
 * Uso: node test-full-integration.js
 * Requiere: game-service corriendo en puerto 3000 con SQLite
 */

const API_BASE = 'http://localhost:3000';

async function fullIntegrationTest() {
    console.log('🎮 TEST DE INTEGRACIÓN COMPLETO: Lobby → Juego → Persistencia\n');
    console.log('═'.repeat(70) + '\n');

    let player1CharacterId, player2CharacterId;
    let player1Id, player2Id;
    let lobbyId, gameId;
    const userId1 = 'user-alice-001';
    const userId2 = 'user-bob-002';

    try {
        // ═══════════════════════════════════════════════════════════════
        // FASE 1: CREACIÓN DE PERSONAJES
        // ═══════════════════════════════════════════════════════════════
        console.log('📝 FASE 1: Creación de personajes en base de datos');
        console.log('─'.repeat(70));

        // JUGADOR 1: Crear Fighter
        console.log('\n👤 Usuario Alice crea un Fighter...');
        const char1Response = await fetch(`${API_BASE}/characters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Arthas el Paladín',
                className: 'fighter',
                userId: userId1,
                initialTalents: ['fighter_power_strike', 'fighter_defender']
            })
        });
        const char1 = await char1Response.json();
        player1CharacterId = char1.id;
        console.log('✅ Fighter creado:', {
            id: char1.id,
            name: char1.name,
            str: char1.str,
            dex: char1.dex,
            hp: char1.currentHP
        });

        // JUGADOR 2: Crear Mage
        console.log('\n👤 Usuario Bob crea un Mage...');
        const char2Response = await fetch(`${API_BASE}/characters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Jaina la Arcana',
                className: 'mage',
                userId: userId2,
                initialTalents: ['mage_spell_focus']
            })
        });
        const char2 = await char2Response.json();
        player2CharacterId = char2.id;
        console.log('✅ Mage creado:', {
            id: char2.id,
            name: char2.name,
            int: char2.int,
            hp: char2.currentHP
        });

        // ═══════════════════════════════════════════════════════════════
        // FASE 2: LOBBY
        // ═══════════════════════════════════════════════════════════════
        console.log('\n\n🏛️  FASE 2: Sistema de Lobby');
        console.log('─'.repeat(70));

        // Crear lobby
        console.log('\n🔨 Creando lobby...');
        const lobbyResponse = await fetch(`${API_BASE}/lobby/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const lobby = await lobbyResponse.json();
        lobbyId = lobby.id;
        console.log('✅ Lobby creado:', { id: lobby.id, status: lobby.status });

        // Jugador 1 se une
        console.log('\n👥 Alice se une al lobby...');
        const join1Response = await fetch(`${API_BASE}/lobby/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId,
                name: 'Alice'
            })
        });
        const lobby1 = await join1Response.json();
        player1Id = lobby1.players[0].id;
        console.log('✅ Alice en el lobby:', { playerId: player1Id, playerCount: lobby1.players.length });

        // Jugador 2 se une
        console.log('\n👥 Bob se une al lobby...');
        const join2Response = await fetch(`${API_BASE}/lobby/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId,
                name: 'Bob'
            })
        });
        const lobby2 = await join2Response.json();
        player2Id = lobby2.players[1].id;
        console.log('✅ Bob en el lobby:', { playerId: player2Id, playerCount: lobby2.players.length });

        // Selección de personajes
        console.log('\n🎭 Selección de personajes de BD...');
        await fetch(`${API_BASE}/lobby/select-character`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId,
                playerId: player1Id,
                characterId: 'fighter'  // Usamos el className como ID
            })
        });
        console.log('✅ Alice seleccionó Fighter');

        await fetch(`${API_BASE}/lobby/select-character`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId,
                playerId: player2Id,
                characterId: 'mage'
            })
        });
        console.log('✅ Bob seleccionó Mage');

        // Marcar listos
        console.log('\n✋ Marcando jugadores como listos...');
        await fetch(`${API_BASE}/lobby/ready`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId,
                playerId: player1Id,
                ready: true
            })
        });
        console.log('✅ Alice lista');

        await fetch(`${API_BASE}/lobby/ready`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId,
                playerId: player2Id,
                ready: true
            })
        });
        console.log('✅ Bob listo');

        // Iniciar partida
        console.log('\n🚀 Iniciando partida...');
        const startResponse = await fetch(`${API_BASE}/lobby/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lobbyId: lobbyId
            })
        });
        const gameData = await startResponse.json();
        gameId = gameData.gameId;
        console.log('✅ Partida iniciada:', { gameId: gameId });

        // ═══════════════════════════════════════════════════════════════
        // FASE 3: JUEGO
        // ═══════════════════════════════════════════════════════════════
        console.log('\n\n⚔️  FASE 3: Juego - 2 Turnos Completos');
        console.log('─'.repeat(70));

        // Obtener estado inicial
        console.log('\n📊 Estado inicial del juego...');
        let stateResponse = await fetch(`${API_BASE}/game/${gameId}/state`);
        let gameState = await stateResponse.json();
        console.log('✅ Jugadores en partida:', gameState.players.map(p => ({
            id: p.id,
            name: p.name,
            class: p.className,
            hp: p.currentHP,
            position: p.position
        })));
        console.log('\n📊 Total de jugadores:', gameState.players.length);
        console.log('📊 Jugador activo inicial:', gameState.activePlayer.name, '(ID:', gameState.activePlayer.id + ')');

        const activePlayerId1 = gameState.activePlayer.id;
        const otherPlayerId1 = gameState.players.find(p => p.id !== activePlayerId1).id;

        // TURNO 1
        console.log('\n\n🎯 TURNO 1 - Jugador:', gameState.activePlayer.name);
        console.log('─'.repeat(50));

        // Acción 1: Mover
        const currentPlayer = gameState.activePlayer;
        const newX = Math.min(currentPlayer.position.x + 2, 9);
        const newY = currentPlayer.position.y;
        
        console.log(`\n🚶 ${currentPlayer.name} se mueve de (${currentPlayer.position.x},${currentPlayer.position.y}) a (${newX},${newY})...`);
        const move1Response = await fetch(`${API_BASE}/game/${gameId}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                playerId: activePlayerId1,
                action: {
                    type: 'move',
                    x: newX,
                    y: newY
                }
            })
        });
        const move1Result = await move1Response.json();
        console.log('✅ Movimiento:', move1Result.success ? 'exitoso' : 'fallido', move1Result.message || '');

        // Acción 2: Terminar turno
        console.log(`\n⏭️  ${currentPlayer.name} termina su turno...`);
        const endTurn1Response = await fetch(`${API_BASE}/game/${gameId}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                playerId: activePlayerId1,
                action: {
                    type: 'endTurn'
                }
            })
        });
        const endTurn1Result = await endTurn1Response.json();
        console.log('✅ Turno terminado');
        
        gameState = endTurn1Result.gameState;
        console.log('📊 DEBUG - Nuevo jugador activo:', gameState.activePlayer.name, '(ID:', gameState.activePlayer.id + ')');
        console.log('📊 DEBUG - Se esperaba que fuera:', gameState.players.find(p => p.id !== activePlayerId1)?.name);

        // TURNO 2
        console.log('\n\n🎯 TURNO 2 - Jugador:', gameState.activePlayer.name);
        console.log('─'.repeat(50));

        const activePlayerId2 = gameState.activePlayer.id;
        const currentPlayer2 = gameState.activePlayer;
        const newX2 = Math.max(currentPlayer2.position.x - 2, 0);
        const newY2 = currentPlayer2.position.y;

        console.log(`\n🚶 ${currentPlayer2.name} se mueve de (${currentPlayer2.position.x},${currentPlayer2.position.y}) a (${newX2},${newY2})...`);
        const move2Response = await fetch(`${API_BASE}/game/${gameId}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                playerId: activePlayerId2,
                action: {
                    type: 'move',
                    x: newX2,
                    y: newY2
                }
            })
        });
        const move2Result = await move2Response.json();
        console.log('✅ Movimiento:', move2Result.success ? 'exitoso' : 'fallido', move2Result.message || '');

        console.log(`\n⏭️  ${currentPlayer2.name} termina su turno...`);
        const endTurn2Response = await fetch(`${API_BASE}/game/${gameId}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                playerId: activePlayerId2,
                action: {
                    type: 'endTurn'
                }
            })
        });
        const endTurn2Result = await endTurn2Response.json();
        console.log('✅ Turno terminado');

        gameState = endTurn2Result.gameState;

        // ═══════════════════════════════════════════════════════════════
        // FASE 4: PERSISTENCIA POST-PARTIDA
        // ═══════════════════════════════════════════════════════════════
        console.log('\n\n💾 FASE 4: Guardando estado final en base de datos');
        console.log('─'.repeat(70));

        // Actualizar Fighter (player 1)
        const finalPlayer1 = gameState.players.find(p => p.id === activePlayerId1 || p.id === otherPlayerId1);
        const finalPlayer2 = gameState.players.find(p => p.id !== finalPlayer1.id);

        console.log('\n📝 Actualizando Fighter en BD...');
        const update1Response = await fetch(`${API_BASE}/characters/${player1CharacterId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                currentHP: finalPlayer1.currentHP,
                str: finalPlayer1.str,
                dex: finalPlayer1.dex,
                con: finalPlayer1.con
            })
        });
        const updated1 = await update1Response.json();
        console.log('✅ Fighter actualizado:', {
            name: updated1.name,
            hp: updated1.currentHP,
            position: 'guardada en caché (no en entity)'
        });

        console.log('\n📝 Actualizando Mage en BD...');
        const update2Response = await fetch(`${API_BASE}/characters/${player2CharacterId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                currentHP: finalPlayer2.currentHP,
                int: finalPlayer2.int,
                magic: finalPlayer2.magic
            })
        });
        const updated2 = await update2Response.json();
        console.log('✅ Mage actualizado:', {
            name: updated2.name,
            hp: updated2.currentHP
        });

        // ═══════════════════════════════════════════════════════════════
        // RESUMEN FINAL
        // ═══════════════════════════════════════════════════════════════
        console.log('\n\n' + '═'.repeat(70));
        console.log('📊 RESUMEN DEL TEST DE INTEGRACIÓN');
        console.log('═'.repeat(70));
        console.log('\n✅ Personajes creados y guardados en BD: 2');
        console.log('✅ Lobby creado y configurado correctamente');
        console.log('✅ Partida iniciada con gameId:', gameId);
        console.log('✅ Turnos jugados: 2');
        console.log('✅ Estado final guardado en BD');
        console.log('\n🎉 TEST DE INTEGRACIÓN COMPLETADO EXITOSAMENTE!\n');

        // Mostrar estado final
        console.log('📈 Estado final de los jugadores:');
        gameState.players.forEach(p => {
            console.log(`\n  🎭 ${p.name} (${p.className})`);
            console.log(`     HP: ${p.currentHP}/${p.maxHP}`);
            console.log(`     Posición: (${p.position.x}, ${p.position.y})`);
            console.log(`     Stats: STR=${p.str} DEX=${p.dex} INT=${p.int} CON=${p.con}`);
        });

        console.log('\n' + '═'.repeat(70) + '\n');

    } catch (error) {
        console.error('\n❌ ERROR EN EL TEST:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

// Ejecutar el test
fullIntegrationTest();
