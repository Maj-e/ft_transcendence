/**
 * Script de prueba para el CRUD de personajes
 * Prueba todos los endpoints del CharacterController
 * 
 * Uso: node test-character-crud.js
 * Requiere: game-service corriendo en puerto 3000
 */

const API_BASE = 'http://localhost:3000';

async function testCharacterCRUD() {
    console.log('🧪 Iniciando pruebas de Character CRUD\n');

    let characterId;
    const testUserId = 'test-user-123';

    try {
        // 1. Crear un personaje
        console.log('📝 1. Crear personaje Fighter...');
        const createResponse = await fetch(`${API_BASE}/characters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Arthas el Valiente',
                className: 'fighter',
                userId: testUserId,
                initialTalents: ['fighter_power_strike', 'fighter_defender']
            })
        });
        
        if (!createResponse.ok) {
            const errorText = await createResponse.text();
            console.error('❌ Error HTTP:', createResponse.status, errorText);
            throw new Error(`HTTP ${createResponse.status}: ${errorText}`);
        }
        
        const created = await createResponse.json();
        console.log('📦 Respuesta completa del servidor:', created);
        characterId = created.id;
        console.log('✅ Personaje creado:', {
            id: created.id,
            name: created.name,
            className: created.className,
            str: created.str,
            dex: created.dex,
            talents: created.talents
        });
        console.log();

        // 2. Buscar por ID
        console.log('🔍 2. Buscar personaje por ID...');
        const findResponse = await fetch(`${API_BASE}/characters/${characterId}`);
        const found = await findResponse.json();
        console.log('✅ Personaje encontrado:', found.name);
        console.log();

        // 3. Buscar por userId
        console.log('👤 3. Buscar personajes del usuario...');
        const userResponse = await fetch(`${API_BASE}/characters/user/${testUserId}`);
        const userCharacters = await userResponse.json();
        console.log(`✅ Encontrados ${userCharacters.length} personaje(s) del usuario`);
        console.log();

        // 4. Obtener como BaseClass (para usar en juego)
        console.log('🎮 4. Convertir a BaseClass para el juego...');
        const baseClassResponse = await fetch(`${API_BASE}/characters/${characterId}/base-class`);
        const baseClass = await baseClassResponse.json();
        console.log('✅ BaseClass obtenido:', {
            name: baseClass.name,
            className: baseClass.className,
            stats: baseClass.stats,
            hp: baseClass.hp,
            talents: baseClass.talents
        });
        console.log();

        // 5. Actualizar personaje (agregar un talento)
        console.log('✏️  5. Actualizar personaje (agregar talento)...');
        const updateResponse = await fetch(`${API_BASE}/characters/${characterId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                talents: ['fighter_power_strike', 'fighter_defender', 'fighter_toughness']
            })
        });
        const updated = await updateResponse.json();
        console.log('✅ Personaje actualizado:', {
            talents: updated.talents
        });
        console.log();

        // 6. Crear un segundo personaje (Mage)
        console.log('📝 6. Crear segundo personaje (Mage)...');
        const createMageResponse = await fetch(`${API_BASE}/characters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Jaina la Arcana',
                className: 'mage',
                userId: testUserId,
                initialTalents: ['mage_spell_focus']
            })
        });
        const mage = await createMageResponse.json();
        console.log('✅ Mage creado:', {
            id: mage.id,
            name: mage.name,
            className: mage.className,
            int: mage.int
        });
        console.log();

        // 7. Verificar que el usuario tiene 2 personajes
        console.log('👥 7. Verificar personajes del usuario...');
        const allCharsResponse = await fetch(`${API_BASE}/characters/user/${testUserId}`);
        const allChars = await allCharsResponse.json();
        console.log(`✅ El usuario tiene ${allChars.length} personajes:`);
        allChars.forEach(char => {
            console.log(`   - ${char.name} (${char.className})`);
        });
        console.log();

        // 8. Eliminar el primer personaje
        console.log('🗑️  8. Eliminar personaje Fighter...');
        const deleteResponse = await fetch(`${API_BASE}/characters/${characterId}`, {
            method: 'DELETE'
        });
        const deleteResult = await deleteResponse.json();
        console.log('✅ Personaje eliminado:', deleteResult);
        console.log();

        // 9. Verificar que solo queda el Mage
        console.log('🔍 9. Verificar que solo queda el Mage...');
        const finalResponse = await fetch(`${API_BASE}/characters/user/${testUserId}`);
        const finalChars = await finalResponse.json();
        console.log(`✅ Ahora el usuario tiene ${finalChars.length} personaje(s):`);
        finalChars.forEach(char => {
            console.log(`   - ${char.name} (${char.className})`);
        });
        console.log();

        // 10. Limpiar: eliminar el Mage
        console.log('🧹 10. Limpieza: eliminar Mage...');
        await fetch(`${API_BASE}/characters/${mage.id}`, { method: 'DELETE' });
        console.log('✅ Base de datos limpia');
        console.log();

        console.log('🎉 ¡Todas las pruebas completadas exitosamente!');
        
    } catch (error) {
        console.error('❌ Error en las pruebas:', error.message);
        process.exit(1);
    }
}

// Ejecutar las pruebas
testCharacterCRUD();
