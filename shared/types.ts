// Export shared types here

// Enums
export enum RolUsuario {
  ADMIN = 'ADMIN',
  JUGADOR = 'JUGADOR',
  INVITADO = 'INVITADO'
}

// Interfaces Base
export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
}

// DTOs para Login
export interface LoginDTO {
  email: string;
  password: string;
}

export interface RespuestaAuth {
  token: string;
  usuario: Usuario;
}