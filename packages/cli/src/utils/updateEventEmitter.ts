/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { EventEmitter } from 'node:events';

/**
 * A shared 事件 emitter for application-宽阔 communication
 * between decoupled parts of the CLI.
 */
export const updateEventEmitter = new EventEmitter();
