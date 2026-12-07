import * as migration_20261206_113441 from './20261206_113441';
import * as migration_20261206_114432 from './20261206_114432';
import * as migration_20261206_121825_project_video_gallery from './20261206_121825_project_video_gallery';
import * as migration_20261206_153407_legal_configuration from './20261206_153407_legal_configuration';
import * as migration_20261207_114541_private_project_media_storage from './20261207_114541_private_project_media_storage';

export const migrations = [
  {
    up: migration_20261206_113441.up,
    down: migration_20261206_113441.down,
    name: '20261206_113441',
  },
  {
    up: migration_20261206_114432.up,
    down: migration_20261206_114432.down,
    name: '20261206_114432',
  },
  {
    up: migration_20261206_121825_project_video_gallery.up,
    down: migration_20261206_121825_project_video_gallery.down,
    name: '20261206_121825_project_video_gallery',
  },
  {
    up: migration_20261206_153407_legal_configuration.up,
    down: migration_20261206_153407_legal_configuration.down,
    name: '20261206_153407_legal_configuration',
  },
  {
    up: migration_20261207_114541_private_project_media_storage.up,
    down: migration_20261207_114541_private_project_media_storage.down,
    name: '20261207_114541_private_project_media_storage'
  },
];
