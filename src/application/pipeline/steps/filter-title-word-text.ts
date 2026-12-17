import { filter } from '@/application/pipeline/operators/filter';
import type { AsyncOperator } from '@/application/pipeline/pipeline.type';
import type { HNEntry } from '@/domain/entities/hn-entry.entity';

export function filterTitleWordText(text: string): AsyncOperator<HNEntry> {
  return filter((entry) => entry.title.value.includes(text));
}
