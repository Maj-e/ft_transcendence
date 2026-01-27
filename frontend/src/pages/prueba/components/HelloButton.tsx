import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

type HelloWorldPayload = {
  message: string;
  from?: string;
};

export default function HelloButton() {
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState("disconnected");
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    const socket = io(window.location.origin, {
      path: "/api/prueba/socket.io",
    });

    socketRef.current = socket;

    const onHelloWorld = (data: HelloWorldPayload) => {
      setLastMessage(data.message);
    };

    socket.on("helloWorld", onHelloWorld);
    socket.on("connect", () => setStatus("connected"));
    socket.on("disconnect", () => setStatus("disconnected"));
    socket.on("connect_error", (err) => {
      setStatus("error");
      setLastError(err?.message ?? "connect_error");
    });

    return () => {
      socket.off("helloWorld", onHelloWorld);
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const sendHello = () => {
    socketRef.current?.emit("hello", { from: "frontend" });
  };

  return (
    <div>
      <button type="button" onClick={sendHello}>
        Enviar Hello World
      </button>
      <p>Estado: {status}</p>
      {lastError && <p>Error: {lastError}</p>}
      {lastMessage && <p>Mensaje: {lastMessage}</p>}
    </div>
  );
}
