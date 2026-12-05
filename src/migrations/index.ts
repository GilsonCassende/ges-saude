import * as migration_20261202_165211_foundation from './20261202_165211_foundation';
import * as migration_20261203_221600_institutional_content from './20261203_221600_institutional_content';
import * as migration_20261204_213432_services_and_legal from './20261204_213432_services_and_legal';
import * as migration_20261205_212733_academy from './20261205_212733_academy';

export const migrations = [
  {
    up: migration_20261202_165211_foundation.up,
    down: migration_20261202_165211_foundation.down,
    name: '20261202_165211_foundation',
  },
  {
    up: migration_20261203_221600_institutional_content.up,
    down: migration_20261203_221600_institutional_content.down,
    name: '20261203_221600_institutional_content',
  },
  {
    up: migration_20261204_213432_services_and_legal.up,
    down: migration_20261204_213432_services_and_legal.down,
    name: '20261204_213432_services_and_legal',
  },
  {
    up: migration_20261205_212733_academy.up,
    down: migration_20261205_212733_academy.down,
    name: '20261205_212733_academy'
  },
];
