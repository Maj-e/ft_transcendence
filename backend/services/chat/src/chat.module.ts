// backend/services/chat/src/chat.module.ts
//
// CHAT MODULE — Root module for the Chat service.
// Provides REST API + WebSocket gateway for direct messaging.

import { Module, Logger } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig, validateDatabaseConfig } from "./config/database.config";
import { ConversationEntity } from "./entities/conversation.entity";
import { MessageEntity } from "./entities/message.entity";
import { ChatController } from "./chat.controller";
import { ChatService } from "./chat.service";
import { ChatGateway } from "./chat.gateway";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        validateDatabaseConfig();
        return databaseConfig;
      },
    }),
    TypeOrmModule.forFeature([ConversationEntity, MessageEntity]),
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway],
  exports: [ChatService],
})
export class ChatModule {
  private readonly logger = new Logger(ChatModule.name);

  constructor() {
    this.logger.log("Module initialized successfully");
  }
}
