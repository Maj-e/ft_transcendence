import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // o tu frontend 'http://localhost:5173'
  },
})
export class HealthGateway {
  @WebSocketServer()
  server: Server;

  // Escucha evento 'button_click' desde cualquier cliente
  @SubscribeMessage('button_click')
  handleButtonClick(@MessageBody() data: any) {
    console.log('Botón pulsado por un cliente:', data);
    // Reenvía el evento a todos los clientes conectados
    this.server.emit('button_clicked', data);
  }
}
