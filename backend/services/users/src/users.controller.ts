// backend/services/users/src/users.controller.ts

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {
    console.log("[users] Controller initialized");
  }

  // ── Health ────────────────────────────────────────────────────────────────

  @Get("health")
  getHealth() {
    return {
      status: "ok",
      service: "users",
      timestamp: Date.now(),
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ENDPOINT PRINCIPAL: Auth → Users
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * POST /find-or-create
   * Llamado por el AuthService tras un login exitoso en 42.
   * Busca al usuario por ftId; si no existe, lo crea.
   * Retorna el usuario completo (nuevo o existente actualizado).
   */
  @Post("find-or-create")
  @HttpCode(HttpStatus.OK)
  async findOrCreate(@Body() dto: CreateUserDto) {
    return this.usersService.findOrCreate(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // CRUD REST
  // ══════════════════════════════════════════════════════════════════════════

  @Get()
  async findAll() {
    return this.usersService.findAll();
  }

  @Get(":id")
  async findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.usersService.findById(id);
  }

  @Get("by-ft-id/:ftId")
  async findByFtId(@Param("ftId") ftId: string) {
    return this.usersService.findByFtId(Number(ftId));
  }

  @Get("by-login/:login")
  async findByLogin(@Param("login") login: string) {
    return this.usersService.findByLogin(login);
  }

  @Patch(":id")
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param("id", ParseUUIDPipe) id: string) {
    await this.usersService.remove(id);
  }
}
