import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { GridContentItem } from '../../../../../frontend/src/lib/models/types/overlay';
import { SceneEntity } from './sceneEntity';

@Entity()
export class LayerEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'simple-json' })
  items: GridContentItem[];

  @Column({ default: 0 })
  index: number = 0;

  @Column({ default: true })
  preview: boolean = true;

  @Column({ type: 'text', nullable: true })
  title?: string;

  /** What it is for, written by the AI (Layer.note). */
  @Column({ type: 'text', nullable: true })
  note?: string | null;

  @ManyToOne(() => SceneEntity, (scene) => scene.layers, {
    onDelete: "CASCADE",
  })
  scene: SceneEntity;
}
