// backend/services/friends/src/friends.service.ts
//
// FRIENDS SERVICE — Gestiona relaciones de amistad entre usuarios.

import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  FriendshipEntity,
  FriendshipStatus,
} from "./entities/friendship.entity";
import { CreateFriendshipDto } from "./dto/create-friendship.dto";

@Injectable()
export class FriendsService {
  private readonly logger = new Logger(FriendsService.name);

  constructor(
    @InjectRepository(FriendshipEntity)
    private readonly friendRepo: Repository<FriendshipEntity>,
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // FRIEND REQUESTS
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Envía una solicitud de amistad.
   * - No se puede enviar solicitud a uno mismo.
   * - Si ya existe una relación (en cualquier dirección), lanza ConflictException.
   */
  async sendRequest(dto: CreateFriendshipDto): Promise<FriendshipEntity> {
    if (dto.requesterId === dto.addresseeId) {
      throw new BadRequestException("Cannot send friend request to yourself");
    }

    // Verificar si ya existe relación en cualquier dirección
    const existing = await this.findExistingRelation(
      dto.requesterId,
      dto.addresseeId,
    );

    if (existing) {
      if (existing.status === FriendshipStatus.ACCEPTED) {
        throw new ConflictException("Already friends");
      }
      if (existing.status === FriendshipStatus.PENDING) {
        // Si la solicitud pendiente es en dirección opuesta → auto-aceptar
        if (existing.addresseeId === dto.requesterId) {
          existing.status = FriendshipStatus.ACCEPTED;
          const saved = await this.friendRepo.save(existing);
          this.logger.log(
            `Auto-accepted: ${dto.requesterId} ↔ ${dto.addresseeId}`,
          );
          return saved;
        }
        throw new ConflictException("Friend request already sent");
      }
      if (existing.status === FriendshipStatus.REJECTED) {
        // Permitir re-enviar si fue rechazada: actualizar a PENDING
        existing.requesterId = dto.requesterId;
        existing.addresseeId = dto.addresseeId;
        existing.status = FriendshipStatus.PENDING;
        return this.friendRepo.save(existing);
      }
      if (existing.status === FriendshipStatus.BLOCKED) {
        throw new ConflictException("This user relationship is blocked");
      }
    }

    const friendship = this.friendRepo.create({
      requesterId: dto.requesterId,
      addresseeId: dto.addresseeId,
      status: FriendshipStatus.PENDING,
    });

    const saved = await this.friendRepo.save(friendship);
    this.logger.log(
      `Request sent: ${dto.requesterId} → ${dto.addresseeId}`,
    );
    return saved;
  }

  /**
   * Acepta una solicitud de amistad.
   * Solo el addressee (receptor) puede aceptar.
   */
  async acceptRequest(id: string, userId: string): Promise<FriendshipEntity> {
    const friendship = await this.findById(id);

    if (friendship.addresseeId !== userId) {
      throw new BadRequestException(
        "Only the addressee can accept a friend request",
      );
    }

    if (friendship.status !== FriendshipStatus.PENDING) {
      throw new BadRequestException(
        `Cannot accept a friendship with status '${friendship.status}'`,
      );
    }

    friendship.status = FriendshipStatus.ACCEPTED;
    const saved = await this.friendRepo.save(friendship);
    this.logger.log(
      `Accepted: ${friendship.requesterId} ↔ ${friendship.addresseeId}`,
    );
    return saved;
  }

  /**
   * Rechaza una solicitud de amistad.
   * Solo el addressee puede rechazar.
   */
  async rejectRequest(id: string, userId: string): Promise<FriendshipEntity> {
    const friendship = await this.findById(id);

    if (friendship.addresseeId !== userId) {
      throw new BadRequestException(
        "Only the addressee can reject a friend request",
      );
    }

    if (friendship.status !== FriendshipStatus.PENDING) {
      throw new BadRequestException(
        `Cannot reject a friendship with status '${friendship.status}'`,
      );
    }

    friendship.status = FriendshipStatus.REJECTED;
    const saved = await this.friendRepo.save(friendship);
    this.logger.log(
      `Rejected: ${friendship.requesterId} → ${friendship.addresseeId}`,
    );
    return saved;
  }

  /**
   * Elimina una relación de amistad.
   * Cualquiera de los dos usuarios puede eliminar.
   */
  async removeFriendship(id: string, userId: string): Promise<void> {
    const friendship = await this.findById(id);

    if (
      friendship.requesterId !== userId &&
      friendship.addresseeId !== userId
    ) {
      throw new BadRequestException(
        "You are not part of this friendship",
      );
    }

    await this.friendRepo.remove(friendship);
    this.logger.log(`Removed friendship: ${id}`);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // QUERIES
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Lista todos los amigos aceptados de un usuario.
   * Retorna la lista de friendships con status ACCEPTED donde el usuario participa.
   */
  async getFriends(userId: string): Promise<FriendshipEntity[]> {
    return this.friendRepo
      .createQueryBuilder("f")
      .where(
        "(f.requesterId = :userId OR f.addresseeId = :userId) AND f.status = :status",
        { userId, status: FriendshipStatus.ACCEPTED },
      )
      .orderBy("f.updatedAt", "DESC")
      .getMany();
  }

  /**
   * Lista las solicitudes de amistad pendientes recibidas por el usuario.
   */
  async getPendingReceived(userId: string): Promise<FriendshipEntity[]> {
    return this.friendRepo.find({
      where: {
        addresseeId: userId,
        status: FriendshipStatus.PENDING,
      },
      order: { createdAt: "DESC" },
    });
  }

  /**
   * Lista las solicitudes de amistad pendientes enviadas por el usuario.
   */
  async getPendingSent(userId: string): Promise<FriendshipEntity[]> {
    return this.friendRepo.find({
      where: {
        requesterId: userId,
        status: FriendshipStatus.PENDING,
      },
      order: { createdAt: "DESC" },
    });
  }

  /**
   * Retorna los IDs de amigos de un usuario (ambas direcciones, solo ACCEPTED).
   */
  async getFriendIds(userId: string): Promise<string[]> {
    const friends = await this.getFriends(userId);
    return friends.map((f) =>
      f.requesterId === userId ? f.addresseeId : f.requesterId,
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HELPERS
  // ══════════════════════════════════════════════════════════════════════════

  private async findById(id: string): Promise<FriendshipEntity> {
    const friendship = await this.friendRepo.findOne({ where: { id } });
    if (!friendship) {
      throw new NotFoundException(`Friendship ${id} not found`);
    }
    return friendship;
  }

  /**
   * Elimina TODAS las relaciones de amistad de un usuario.
   * Llamado en cascada cuando se elimina una cuenta de usuario.
   * Retorna el número de registros eliminados.
   */
  async removeAllByUserId(userId: string): Promise<number> {
    const result = await this.friendRepo
      .createQueryBuilder()
      .delete()
      .from(FriendshipEntity)
      .where("requesterId = :userId OR addresseeId = :userId", { userId })
      .execute();
    const count = result.affected ?? 0;
    this.logger.log(`Cascade delete: removed ${count} friendships for user ${userId}`);
    return count;
  }

  /**
   * Returns the friendship status between two specific users.
   * Used by inter-service calls (e.g., Chat → Friends).
   */
  async getRelationStatus(
    userA: string,
    userB: string,
  ): Promise<{ status: string; friendshipId: string | null }> {
    const relation = await this.findExistingRelation(userA, userB);
    if (!relation) {
      return { status: "none", friendshipId: null };
    }
    return { status: relation.status, friendshipId: relation.id };
  }

  /**
   * Busca una relación existente entre dos usuarios en cualquier dirección.
   */
  private async findExistingRelation(
    userA: string,
    userB: string,
  ): Promise<FriendshipEntity | null> {
    return this.friendRepo
      .createQueryBuilder("f")
      .where(
        "(f.requesterId = :userA AND f.addresseeId = :userB) OR (f.requesterId = :userB AND f.addresseeId = :userA)",
        { userA, userB },
      )
      .getOne();
  }
}
