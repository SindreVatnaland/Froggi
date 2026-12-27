import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { LayerEntity } from './entities/overlay/layerEntity';
import { OverlayEntity } from './entities/overlay/overlayEntity';
import { SceneEntity } from './entities/overlay/sceneEntity';
import { OverlayHistoryEntity } from './entities/overlay/overlayHistoryEntity';
import { OverlayChangeEntity } from './entities/overlay/overlayChangeEntity';
import { PlayerTypeEntity } from './entities/player/playerEntity';
import { GameStatsEntity } from './entities/game/gameStatsEntity';
import { GameSettingsEntity } from './entities/game/gameSettingsEntity';
import { GameEndTypeEntity } from './entities/game/gameEndTypeEntity';
import { MatchInfoEntity } from './entities/game/matchInfoEntity';
import { PostGameStatsEntity } from './entities/game/postGameStatsEntity';
import { FrameEntryTypeEntity } from './entities/game/frameEntryTypeEntity';
import { FrameStartTypeEntity } from './entities/game/frameStartTypeEntity';
import { CurrentPlayerEntity } from './entities/currentPlayer/currentPlayerEntity';
import { CurrentPlayerRankEntity } from './entities/currentPlayer/currentPlayerRankEntity';
import { GameInfoTypeEntity } from './entities/game/gameInfoBlockEntity';
import { FlowEntity } from './entities/flow/flowEntity';
import { ChatEntity } from './entities/chat/chatEntity';
import { ChatNoteEntity } from './entities/chat/chatNoteEntity';
import { MediaFileEntity } from './entities/media/mediaFileEntity';
import { ControllerCommandEntity, SceneCommandEntity, WebhookProfileEntity } from './entities/automation/automationEntities';

// Single source of truth for the entity set + DataSource config, shared by the utilityProcess
// host (dbHost.ts) and the in-process fallback (initiSqlite.ts, used under jest where Electron's
// utilityProcess isn't available).
export const ENTITIES = [
	OverlayEntity, SceneEntity, LayerEntity, OverlayHistoryEntity, OverlayChangeEntity,
	CurrentPlayerEntity, CurrentPlayerRankEntity,
	PlayerTypeEntity,
	GameStatsEntity, GameSettingsEntity, GameEndTypeEntity, MatchInfoEntity,
	PostGameStatsEntity, FrameEntryTypeEntity, FrameStartTypeEntity, GameInfoTypeEntity,
	FlowEntity, WebhookProfileEntity, ControllerCommandEntity, SceneCommandEntity,
	MediaFileEntity, ChatEntity, ChatNoteEntity,
];

export const createDataSource = (dbPath: string): DataSource =>
	new DataSource({
		type: 'better-sqlite3',
		database: dbPath,
		entities: ENTITIES,
		synchronize: true,
		logging: false,
		// Load each relation with its own query instead of one big JOIN. OverlayEntity eager-loads 7
		// OneToOne scenes, each eager-loading a OneToMany layers — a single joined query becomes a
		// cartesian product of the per-scene layer counts (an overlay with a 15-layer inGame scene
		// explodes into thousands of duplicated rows), which hung/aborted the better-sqlite3 host
		// (~75s → exit code 6) and left overlays never loading. Per-query strategy avoids the blowup.
		relationLoadStrategy: 'query',
	});
