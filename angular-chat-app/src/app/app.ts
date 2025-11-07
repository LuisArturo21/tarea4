// src/app/app.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms'; 
import { SocketService } from './socket.service'; 
import { Subscription } from 'rxjs';

interface ChatMessage {
  type: 'chat' | 'notification';
  user?: string; 
  message: string;
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  standalone: true, 
  imports: [
    CommonModule, // Añadir CommonModule
    FormsModule   
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, OnDestroy {
  
  public username: string = '';
  public isUserSet: boolean = false;
  
  public message: string = '';
  public messages: ChatMessage[] = [];

  private subscriptions = new Subscription();

  constructor(private socketService: SocketService) {}

  ngOnInit(): void {
    const messageSub = this.socketService.getMessages().subscribe(data => {
      this.messages.push({
        type: 'chat',
        user: data.user,
        message: data.message,
        timestamp: new Date()
      });
      setTimeout(() => this.scrollToBottom(), 50); 
    });

    const newUserSub = this.socketService.getNewUser().subscribe(username => {
      this.messages.push({
        type: 'notification',
        message: `${username} se ha conectado.`,
        timestamp: new Date()
      });
      setTimeout(() => this.scrollToBottom(), 50); // Auto-scroll
    });

    const disconnectSub = this.socketService.onDisconnect().subscribe(() => {
      console.log('Desconectado del servidor');
      this.messages.push({
        type: 'notification',
        message: 'Se ha perdido la conexión con el servidor.',
        timestamp: new Date()
      });
    });

    this.subscriptions.add(messageSub);
    this.subscriptions.add(newUserSub);
    this.subscriptions.add(disconnectSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  public joinChat(): void {
    // Validar que el nombre no esté vacío
    if (this.username && this.username.trim() !== '') {
      this.isUserSet = true;
      this.socketService.notifyUserConnected(this.username.trim());
    } else {
      alert('Por favor, ingresa un nombre de usuario.');
    }
  }

  public sendMessage(): void {
    if (this.message && this.message.trim() !== '') {
      const messageData = {
        user: this.username,
        message: this.message.trim()
      };
      
      this.socketService.sendMessage(messageData);

      this.message = '';
    }
  }

  private scrollToBottom(): void {
    try {
      const chatList = document.querySelector('.chat-messages');
      if (chatList) {
        chatList.scrollTop = chatList.scrollHeight;
      }
    } catch (err) {}
  }
}