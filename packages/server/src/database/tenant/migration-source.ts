import { createRequire } from 'node:module';
import * as fs from 'fs';
import * as path from 'path';

const loadMigration = createRequire(__filename);

export interface TenantMigrationSpec {
  file: string;
  directory: string;
}

/**
 * Tenant migrations are stored as .ts and compiled to .js. knex_migrations
 * records the compiled filename. The dev CLI runs through ts-node, so the
 * source directory only contains .ts files. Expose each file under its .js
 * name and load the file that is actually on disk.
 */
export function tenantMigrationSource(directory: string) {
  return {
    getMigrations(): Promise<TenantMigrationSpec[]> {
      const files = fs
        .readdirSync(directory)
        .filter(
          (file) => /^\d.+\.(ts|js)$/.test(file) && !file.endsWith('.d.ts'),
        );
      const chosen = new Map<string, string>();

      for (const file of files) {
        const base = file.replace(/\.(ts|js)$/, '');
        const current = chosen.get(base);

        if (!current || file.endsWith('.js')) {
          chosen.set(base, file);
        }
      }

      return Promise.resolve(
        [...chosen.entries()]
          .sort(([left], [right]) => left.localeCompare(right))
          .map(([, file]) => ({ file, directory })),
      );
    },

    getMigrationName(migration: TenantMigrationSpec): string {
      return migration.file.replace(/\.ts$/, '.js');
    },

    getMigration(migration: TenantMigrationSpec) {
      const loaded = loadMigration(
        path.join(migration.directory, migration.file),
      );

      if (typeof loaded?.up === 'function') {
        return loaded;
      }

      if (typeof loaded?.default?.up === 'function') {
        return loaded.default;
      }

      return loaded;
    },
  };
}
