// Every migration in order: a numbered file beside this one plus its line here. Files on main are never
// edited, and each one only adds. Plan: CLAUDE.md §1.
import proto from './0001_proto.js';

export const MIGRATIONS = [
  { id: '0001', name: 'proto', sql: proto },
];
