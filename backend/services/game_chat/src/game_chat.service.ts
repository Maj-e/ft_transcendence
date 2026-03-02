import { Injectable } from '@nestjs/common';

export interface ChatMessage {
  id: number;
  sender: string;
  text: string;
  timestamp: number;
}

@Injectable()
export class GameChatService {
  /** Per-room message storage keyed by roomId */
  private rooms = new Map<string, ChatMessage[]>();
  private nextIds = new Map<string, number>();

  private getRoom(roomId: string): ChatMessage[] {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, []);
      this.nextIds.set(roomId, 1);
    }
    return this.rooms.get(roomId)!;
  }

  private getNextId(roomId: string): number {
    const id = this.nextIds.get(roomId) ?? 1;
    this.nextIds.set(roomId, id + 1);
    return id;
  }

  /** Return all messages for a room, or only those after a given id. */
  getMessages(roomId: string, sinceId?: number): ChatMessage[] {
    const msgs = this.getRoom(roomId);
    if (sinceId != null && sinceId > 0) {
      return msgs.filter((m) => m.id > sinceId);
    }
    return [...msgs];
  }

  /** Add a new message to a room. Returns the created message. */
  addMessage(roomId: string, sender: string, text: string): ChatMessage {
    const msgs = this.getRoom(roomId);
    const msg: ChatMessage = {
      id: this.getNextId(roomId),
      sender,
      text: text.slice(0, 500),
      timestamp: Date.now(),
    };
    msgs.push(msg);
    // Keep last 200 messages per room
    if (msgs.length > 200) {
      this.rooms.set(roomId, msgs.slice(-200));
    }
    return msg;
  }

  /** Clear all messages for a room. */
  clear(roomId: string): void {
    this.rooms.delete(roomId);
    this.nextIds.delete(roomId);
  }

  /** Clear all rooms (global reset). */
  clearAll(): void {
    this.rooms.clear();
    this.nextIds.clear();
  }
}
