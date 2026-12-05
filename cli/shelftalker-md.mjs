#!/usr/bin/env node
// Entry point for `npx shelftalker-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/shelftalker-md/scripts/shelftalker-md.mjs';

main();
