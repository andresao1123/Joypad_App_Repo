import { Server, Socket } from "socket.io";
import http from "http";

class SocketManager {
  private static instance: SocketManager;
  private io: Server;

  private constructor(server: http.Server) {
    this.io = new Server(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
      },
      transports: ["websocket", "polling"],
      pingTimeout: 60000,
      pingInterval: 25000,

      allowUpgrades: true,

      path: "/socket.io/",
    });

    this.io.on("connection", (socket: Socket) => {
      console.log("Nuevo cliente conectado:", socket.id);

      const userId = socket.handshake.auth.userId;

      if (userId) {
        socket.join(userId);
        console.log(` Socket ${socket.id} registrado en room: ${userId}`);
      } else {
        console.warn("Socket conectado sin userId");
      }

      socket.on("registerUserSocket", (userId: string) => {
        socket.join(userId);
        console.log(
          `Socket ${socket.id} registrado manualmente en room: ${userId}`
        );
      });

      socket.conn.on("upgrade", (transport) => {
        console.log(`Transport actualizado a: ${transport.name}`);
      });

      socket.on("disconnect", () => {
        console.log(`Cliente desconectado: ${socket.id}`);
      });
      socket.on("error", (error) => {
        console.error(` Error en socket ${socket.id}:`, error);
      });
    });
    this.io.engine.on("connection_error", (err) => {
      console.error("Connection error:", err);
    });
  }

  // inicializar una vez
  public static init(server: http.Server): SocketManager {
    if (!SocketManager.instance) {
      SocketManager.instance = new SocketManager(server);
      console.log("SocketManager inicializado");
    }
    return SocketManager.instance;
  }

  // obtener la instancia desde cualquier archivo
  public static getInstance(): SocketManager {
    if (!SocketManager.instance) {
      throw new Error("SocketManager no ha sido inicializado");
    }
    return SocketManager.instance;
  }

  // métodos públicos
  public emitToUser(userId: string, event: string, data: any): void {
    console.log(`Emitiendo evento ${event} al usuario ${userId}`);
    this.io.to(userId).emit(event, data);
  }

  public emitToAll(event: string, data: any): void {
    this.io.emit(event, data);
  }

  public getConnectedSockets(): number {
    return this.io.sockets.sockets.size;
  }

  public getRoomInfo(roomId: string) {
    const room = this.io.sockets.adapter.rooms.get(roomId);
    return {
      exists: !!room,
      size: room?.size || 0,
      sockets: room ? Array.from(room) : [],
    };
  }
}

export default SocketManager;
