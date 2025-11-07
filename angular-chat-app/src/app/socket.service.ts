import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket: Socket;
  private readonly serverUrl: string = 'http://localhost:3000'; 

  constructor() {
    this.socket = io(this.serverUrl);
  }


 
  public notifyUserConnected(username: string): void {
    this.socket.emit('user_connected', username);
  }

 
  public sendMessage(data: { user: string; message: string }): void {
    this.socket.emit('message', data);
  }

  
  public getMessages(): Observable<{ user: string; message: string }> {
    return new Observable(observer => {
      this.socket.on('message', (data) => {
        observer.next(data);
      });

      return () => this.socket.off('message');
    });
  }


  public getNewUser(): Observable<string> {
    return new Observable(observer => {
      this.socket.on('user_connected', (username) => {
        observer.next(username);
      });

      // Manejo de desconexión para limpiar el listener
      return () => this.socket.off('user_connected');
    });
  }


  public onDisconnect(): Observable<void> {
    return new Observable(observer => {
      this.socket.on('disconnect', () => {
        observer.next();
      });
    });
  }
}