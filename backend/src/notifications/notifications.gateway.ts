import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification, NotificationType } from '../schemas/notification.schema';
import { JwtService } from '@nestjs/jwt';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Map to store userId -> socketId
  private userSockets = new Map<string, string>();

  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<Notification>,
    private jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      if (!token) return client.disconnect();

      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'emp_mgmt_access_secret_key_2024',
      });

      this.userSockets.set(payload.sub, client.id);
      
      // Send unread count on connect
      const unreadCount = await this.notificationModel.countDocuments({
        userId: new Types.ObjectId(payload.sub),
        isRead: false,
      });
      client.emit('notifications.unread_count', unreadCount);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        break;
      }
    }
  }

  async sendNotification(userId: string, message: string, type: NotificationType) {
    // 1. Save to DB
    const notification = await this.notificationModel.create({
      userId: new Types.ObjectId(userId),
      message,
      type,
    });

    // 2. Emit via socket if online
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('notifications.new', notification);
      
      const unreadCount = await this.notificationModel.countDocuments({
        userId: new Types.ObjectId(userId),
        isRead: false,
      });
      this.server.to(socketId).emit('notifications.unread_count', unreadCount);
    }

    return notification;
  }
}
