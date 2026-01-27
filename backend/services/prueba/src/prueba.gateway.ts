import {
	ConnectedSocket,
	MessageBody,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { Server, Socket } from "socket.io";

type HelloPayload = {
	from?: string;
};

@WebSocketGateway({
	cors: { origin: true, credentials: true },
	path: "/socket.io",
})
export class PruebaGateway {
	private readonly logger = new Logger(PruebaGateway.name);

	@WebSocketServer()
	server: Server;

	@SubscribeMessage("hello")
	handleHello(
		@MessageBody() data: HelloPayload,
		@ConnectedSocket() client: Socket,
	): void {
		this.logger.log(`Evento "hello" recibido de ${client.id}`);

		this.server.emit("helloWorld", {
			message: "Hello World!",
			from: data?.from ?? "unknown",
		});
	}
}
