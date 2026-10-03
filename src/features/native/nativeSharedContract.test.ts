import { describe, expect, it } from 'vitest';

import contract from '../../../contracts/native-shared.json';
import { DEFAULT_PROMPT_TEMPLATES } from '../templates/defaultTemplates';
import { SELECTION_VARIABLE } from '../templates/templateInterpolation';
import {
  NATIVE_POPUP_TEMPLATE_REQUIRED_COLUMNS,
  PROMPT_ACTIONS_DATABASE_NAME,
  PROMPT_TEMPLATES_TABLE_NAME,
} from '../storage/templateStorageTypes';
import {
  AI_HANDOFF_TARGETS_TABLE_NAME,
  aiHandoffTargetSettingFromRow,
  aiHandoffTargetSettingToRow,
  DEFAULT_AI_HANDOFF_TARGET_SETTINGS,
} from '../storage/settingsStorageTypes';

// Kotlin mirrors this check in NativeSharedContractTest.kt. Both read contracts/native-shared.json.
describe('native shared contract (TypeScript side)', () => {
  it('matches the selection placeholder', () => {
    expect(SELECTION_VARIABLE).toBe(contract.selectionPlaceholder);
  });

  it('matches the database name, tables, and native-read columns', () => {
    expect(PROMPT_ACTIONS_DATABASE_NAME).toBe(contract.database.name);
    expect(PROMPT_TEMPLATES_TABLE_NAME).toBe(contract.database.promptTemplatesTable.name);
    expect([...NATIVE_POPUP_TEMPLATE_REQUIRED_COLUMNS]).toEqual(
      contract.database.promptTemplatesTable.requiredColumns,
    );
    expect(AI_HANDOFF_TARGETS_TABLE_NAME).toBe(contract.database.aiHandoffTargetsTable.name);

    const targetRowColumns = Object.keys(aiHandoffTargetSettingToRow(DEFAULT_AI_HANDOFF_TARGET_SETTINGS[0]));
    for (const column of contract.database.aiHandoffTargetsTable.requiredColumns) {
      expect(targetRowColumns).toContain(column);
    }
  });

  it('matches the default prompt templates', () => {
    expect(
      DEFAULT_PROMPT_TEMPLATES.map(({ id, title, body, sortOrder, isEnabledInPopup }) => ({
        id,
        title,
        body,
        sortOrder,
        isEnabledInPopup,
      })),
    ).toEqual(contract.defaultPromptTemplates);
  });

  it('matches the AI targets in display order', () => {
    expect(
      DEFAULT_AI_HANDOFF_TARGET_SETTINGS.map(({ id, packageName, isEnabled }) => ({
        id,
        packageName,
        defaultEnabled: isEnabled,
      })),
    ).toEqual(contract.aiTargets);
  });

  it('drops rows whose AI target id is not in the contract', () => {
    const row = aiHandoffTargetSettingToRow(DEFAULT_AI_HANDOFF_TARGET_SETTINGS[0]);

    expect(aiHandoffTargetSettingFromRow({ ...row, id: 'not-a-target' })).toBeNull();
    for (const target of contract.aiTargets) {
      expect(aiHandoffTargetSettingFromRow({ ...row, id: target.id })?.id).toBe(target.id);
    }
  });
});
