import { Injectable } from '@nestjs/common';

export interface ChatMessage {
  id: number;
  sender: string;
  text: string;
  timestamp: number;
}

@Injectable()
export class GameChatService {
  private messages: ChatMessage[] = [];
  private nextId = 1;

  /** Return all messages, or only those after a given id. */
  getMessages(sinceId?: number): ChatMessage[] {
    if (sinceId != null && sinceId > 0) {
      return this.messages.filter((m) => m.id > sinceId);
    }
    return [...this.messages];
  }

  /** Add a new message. Returns the created message. */
  addMessage(sender: string, text: string): ChatMessage {
    const msg: ChatMessage = {
      id: this.nextId++,
      sender,
      text: text.slice(0, 500),
      timestamp: Date.now(),
    };
    this.messages.push(msg);
    // Keep last 200 messages
    if (this.messages.length > 200) {
      this.messages = this.messages.slice(-200);
    }
    return msg;
  }

  /** Clear all messages (called when game room resets). */
  clear(): void {
    this.messages = [];
    this.nextId = 1;
  }
}
