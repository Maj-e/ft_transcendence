import { Controller, Get, Post, Delete, Body, Query, Param } from '@nestjs/common';
import { GameChatService } from './game_chat.service';

@Controller('messages')
export class GameChatController {
  constructor(private readonly gameChatService: GameChatService) {}

  /**
   * GET /messages?room=ROOMID           → all messages for room
   * GET /messages?room=ROOMID&since=5   → messages with id > 5
   * Backwards-compatible: if no room param, uses 'default'
   */
  @Get()
  getMessages(@Query('since') since?: string, @Query('room') room?: string) {
    const roomId = room || 'default';
    const sinceId = since ? parseInt(since, 10) : undefined;
    return { messages: this.gameChatService.getMessages(roomId, sinceId) };
  }

  /** POST /messages { sender, text, room? } → creates a message */
  @Post()
  sendMessage(@Body() body: { sender: string; text: string; room?: string }) {
    if (!body.sender || !body.text?.trim()) {
      return { success: false, message: 'sender and text are required' };
    }
    const roomId = body.room || 'default';
    const msg = this.gameChatService.addMessage(roomId, body.sender, body.text.trim());
    return { success: true, message: msg };
  }

  /** DELETE /messages?room=ROOMID → clears messages for a room */
  @Delete()
  clear(@Query('room') room?: string) {
    const roomId = room || 'default';
    this.gameChatService.clear(roomId);
    return { success: true };
  }
}
