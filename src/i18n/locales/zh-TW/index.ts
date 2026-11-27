import { app } from './app';
import { shell } from './shell';
import { kanban } from './kanban';
import { terminal } from './terminal';
import { projectSettings } from './projectSettings';
import { diff } from './diff';
import { github } from './github';
import { system } from './system';

export const zhTW = {
  ...app,
  ...shell,
  ...kanban,
  ...terminal,
  ...projectSettings,
  ...diff,
  ...github,
  ...system,
};
