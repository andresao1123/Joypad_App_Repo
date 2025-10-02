import { Server, Socket } from "socket.io";
import http from "http";

class SocketManager {
  private static instance: SocketManager;
  private io: Server;

  private constructor(server: http.Server) {
    this.io = new Server(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST","PUT","DELETE"],
      },
    });

    this.io.on("connection", (socket: Socket) => {
      console.log("Nuevo cliente conectado:", socket.id);

      socket.on("registerUserSocket", (userId: string) => {
        socket.join(userId);
        console.log(`Socket ${socket.id} registrado en room ${userId}`);
      });

      socket.on("disconnect", () => {
        console.log(`Cliente desconectado: ${socket.id}`);
      });
    });
  }

  // inicializar una vez
  public static init(server: http.Server): SocketManager {
    if (!SocketManager.instance) {
      SocketManager.instance = new SocketManager(server);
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
}

export default SocketManager;
