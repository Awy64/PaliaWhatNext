import { MemoryAppRepository } from './memoryRepository';
import type { AppRepository } from './repository';
import { TauriSqlAppRepository } from './tauriRepository';

export const isTauriRuntime = () =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

let repository: AppRepository | null = null;

export const getRepository = (): AppRepository => {
  if (repository) return repository;

  repository = isTauriRuntime()
    ? new TauriSqlAppRepository()
    : new MemoryAppRepository();

  return repository;
};
