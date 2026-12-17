import { describe, expect, it } from 'vitest';
import { filterTitleWordText } from '@/application/pipeline/steps/filter-title-word-text';
import { HNEntry } from '@/domain/entities/hn-entry.entity';
import { drain } from '../../../../helpers/async';

type FilterStepTestCase = {
  should: string;
  when: string;
  text: string;
  entries: HNEntry[];
  expectedRanks: number[];
};

describe('Filter Title Word Text Step Unit Test', () => {
  async function* from(entries: HNEntry[]): AsyncGenerator<HNEntry> {
    yield* entries;
  }

  const testCases: FilterStepTestCase[] = [
    {
      should: 'match a title that starts with the supplied text',
      when: 'the text occurs at the beginning of the title',
      text: 'some text',
      entries: [
        new HNEntry(1, 'some text at the start', 0, 0),
        new HNEntry(2, 'another title', 0, 0),
      ],
      expectedRanks: [1],
    },
    {
      should: 'match a title that contains the supplied text',
      when: 'the text occurs in the middle of the title',
      text: 'some text',
      entries: [
        new HNEntry(1, 'before some text after', 0, 0),
        new HNEntry(2, 'before another phrase after', 0, 0),
      ],
      expectedRanks: [1],
    },
    {
      should: 'match a title that ends with the supplied text',
      when: 'the text occurs at the end of the title',
      text: 'some text',
      entries: [
        new HNEntry(1, 'ending with some text', 0, 0),
        new HNEntry(2, 'ending with another phrase', 0, 0),
      ],
      expectedRanks: [1],
    },
    {
      should: 'match only text with the same letter casing',
      when: 'titles contain different casing of the supplied text',
      text: 'some text',
      entries: [
        new HNEntry(1, 'some text in lowercase', 0, 0),
        new HNEntry(2, 'Some text with an uppercase first letter', 0, 0),
        new HNEntry(3, 'SOME TEXT IN UPPERCASE', 0, 0),
      ],
      expectedRanks: [1],
    },
    {
      should: 'match the supplied text without requiring a whole word',
      when: 'the text is a substring within a title word',
      text: 'text',
      entries: [
        new HNEntry(1, 'contextual example', 0, 0),
        new HNEntry(2, 'title only', 0, 0),
      ],
      expectedRanks: [1],
    },
    {
      should: 'return no entries when no title contains the supplied text',
      when: 'none of the candidate titles match',
      text: 'missing text',
      entries: [
        new HNEntry(1, 'first title', 0, 0),
        new HNEntry(2, 'second title', 0, 0),
      ],
      expectedRanks: [],
    },
    {
      should: 'retain every entry when the supplied text is empty',
      when: 'the empty substring is selected',
      text: '',
      entries: [new HNEntry(1, 'first title', 0, 0), new HNEntry(2, '', 0, 0)],
      expectedRanks: [1, 2],
    },
    {
      should: 'return no entries when the source is empty',
      when: 'there are no candidate titles',
      text: 'some text',
      entries: [],
      expectedRanks: [],
    },
  ];

  it.each(testCases)('should $should when $when', async (testCase) => {
    const result = await drain(
      filterTitleWordText(testCase.text)(from(testCase.entries))
    );
    expect(result.map((entry) => entry.rank.value)).toEqual(
      testCase.expectedRanks
    );
  });
});
