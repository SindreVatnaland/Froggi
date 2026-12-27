import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Something the chat remembers about the person (services/chat/memory.ts). */
@Entity()
export class ChatNoteEntity {
  @PrimaryColumn()
  id: string;

  @Column()
  text: string;

  /** Ms. */
  @Column({ type: 'integer' })
  at: number;
}
