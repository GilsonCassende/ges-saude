import * as enrollment_integrity from './20261207_213000_enrollment_integrity';
import * as migration_20261202_165211_foundation from './20261202_165211_foundation';
import * as migration_20261203_221600_institutional_content from './20261203_221600_institutional_content';
import * as migration_20261204_213432_services_and_legal from './20261204_213432_services_and_legal';
import * as migration_20261205_212733_academy from './20261205_212733_academy';
import * as migration_20261206_212047_relationship from './20261206_212047_relationship';
import * as migration_20261206_220000_request_deletion_audit from './20261206_220000_request_deletion_audit';
import * as migration_20261207_202635_enrollment from './20261207_202635_enrollment';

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
    name: '20261205_212733_academy',
  },
  {
    up: migration_20261206_212047_relationship.up,
    down: migration_20261206_212047_relationship.down,
    name: '20261206_212047_relationship',
  },
  {
    up: migration_20261206_220000_request_deletion_audit.up,
    down: migration_20261206_220000_request_deletion_audit.down,
    name: '20261206_220000_request_deletion_audit',
  },
  {
    up: migration_20261207_202635_enrollment.up,
    down: migration_20261207_202635_enrollment.down,
    name: '20261207_202635_enrollment'
  },
  {up:enrollment_integrity.up,down:enrollment_integrity.down,name:'20261207_213000_enrollment_integrity'},
];
