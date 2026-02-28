import { Controller, Get, Post, Delete, Body, Query } from '@nestjs/common';
import { GameChatService } from './game_chat.service';

@Controller('messages')
export class GameChatController {
  constructor(private readonly gameChatService: GameChatService) {}

  /**
   * GET /messages          → all messages
   * GET /messages?since=5  → messages with id > 5
   */
  @Get()
  getMessages(@Query('since') since?: string) {
    const sinceId = since ? parseInt(since, 10) : undefined;
    return { messages: this.gameChatService.getMessages(sinceId) };
  }

  /** POST /messages { sender, text } → creates a message */
  @Post()
  sendMessage(@Body() body: { sender: string; text: string }) {
    if (!body.sender || !body.text?.trim()) {
      return { success: false, message: 'sender and text are required' };
    }
    const msg = this.gameChatService.addMessage(body.sender, body.text.trim());
    return { success: true, message: msg };
  }

  /** DELETE /messages → clears all messages */
  @Delete()
  clear() {
    this.gameChatService.clear();
    return { success: true };
  }
}
