import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { ChatAi, ChatMessage } from '../../../../../frontend/src/lib/models/types/chat';

/** A chat with the AI in Froggi's own panel (services/chat). */
@Entity()
export class ChatEntity {
  @PrimaryColumn()
  id: string;

  /** The first question, cut short. */
  @Column({ default: '' })
  title: string;

  /** The AI that answered last. */
  @Column({ type: 'text' })
  ai: ChatAi;

  @Column({ type: 'simple-json' })
  messages: ChatMessage[];

  /** Ms. */
  @Column({ type: 'integer' })
  updatedAt: number;
}
