/* global __dirname */

const fs = require('fs');
const path = require('path');

const {
  createRunOncePlugin,
  withAndroidManifest,
  withAndroidStyles,
  withDangerousMod,
  withStringsXml,
} = require('expo/config-plugins');

const PLUGIN_NAME = 'withPromptActionsAndroid';
const PLUGIN_VERSION = '1.0.0';

const ANDROID_PACKAGE = 'com.promptactions.app';
const KOTLIN_PACKAGE_PATH = path.join('com', 'promptactions', 'app');

const AI_TARGET_PACKAGES = [
  'com.openai.chatgpt',
  'com.anthropic.claude',
  'com.google.android.apps.bard',
];

const PROCESS_TEXT_STRINGS = {
  app_name: 'Prompt Actions',
  process_text_action_name: 'Prompt Actions',
  process_text_received_message: 'Selected text received',
  process_text_empty_message: 'No selected text was received.',
  process_text_header_subtitle: 'Choose a prompt template',
  process_text_template_heading: 'Choose a template',
  process_text_manage_templates_action: 'Manage templates',
  process_text_template_storage_unavailable_notice: 'Using bundled templates because saved templates could not be loaded.',
  process_text_template_empty_message: 'No popup templates are enabled. Manage templates to add or re-enable templates.',
  process_text_generated_prompt_heading: 'Generated prompt',
  process_text_back_to_templates_action: '‹ Templates',
  process_text_handoff_heading: 'Choose a handoff target',
  process_text_open_ai_target_action: 'Open %1$s',
  process_text_handoff_chatgpt_name: 'ChatGPT',
  process_text_handoff_chatgpt_action: 'Send to ChatGPT',
  process_text_handoff_chatgpt_description: 'Copies prompt, then shares or opens ChatGPT for you to send manually.',
  process_text_handoff_claude_name: 'Claude',
  process_text_handoff_claude_action: 'Send to Claude',
  process_text_handoff_claude_description: 'Copies prompt, then shares or opens Claude for you to send manually.',
  process_text_handoff_gemini_name: 'Gemini',
  process_text_handoff_gemini_action: 'Send to Gemini',
  process_text_handoff_gemini_description: 'Copies prompt, then shares or opens Gemini for you to send manually.',
  process_text_no_ai_targets_detected_message: 'No installed AI apps detected. Use Copy prompt or Share.',
  process_text_copy_prompt_action: 'Copy prompt',
  process_text_copy_prompt_success_feedback: 'Prompt copied',
  process_text_copy_prompt_empty_feedback: 'Generate a prompt first',
  process_text_share_prompt_action: 'Share',
  process_text_share_prompt_chooser_title: 'Share prompt',
  process_text_share_prompt_empty_feedback: 'Generate a prompt first',
  process_text_share_prompt_unavailable_feedback: 'No apps available to share',
  process_text_ai_target_empty_feedback: 'Generate a prompt first',
  process_text_chatgpt_copied_direct_feedback: 'Prompt copied. Continue in ChatGPT.',
  process_text_chatgpt_copied_opened_feedback: 'Prompt copied. Paste it in ChatGPT.',
  process_text_chatgpt_unavailable_feedback: 'Prompt copied. ChatGPT is not installed. Use Share instead.',
  process_text_claude_copied_direct_feedback: 'Prompt copied. Continue in Claude.',
  process_text_claude_copied_opened_feedback: 'Prompt copied. Paste it in Claude.',
  process_text_claude_unavailable_feedback: 'Prompt copied. Claude is not installed. Use Share instead.',
  process_text_gemini_copied_direct_feedback: 'Prompt copied. Continue in Gemini.',
  process_text_gemini_copied_opened_feedback: 'Prompt copied. Paste it in Gemini.',
  process_text_gemini_unavailable_feedback: 'Prompt copied. Gemini is not installed. Use Share instead.',
  process_text_clipboard_label: 'Generated prompt',
};

const KOTLIN_SOURCE_TEMPLATES = [
  'AiTargetDetector.kt',
  'AndroidHandoffPort.kt',
  'DefaultPopupTemplates.kt',
  'Handoff.kt',
  'NativePopupDesign.kt',
  'ProcessTextPopupActivity.kt',
  'ProcessTextState.kt',
  'PromptActionsAiTargetsModule.kt',
  'PromptActionsPackage.kt',
  'PromptTemplateRenderer.kt',
  'SharedAiHandoffSettingsStorage.kt',
  'SharedTemplateStorage.kt',
];

const PROCESS_TEXT_POPUP_STYLE = {
  name: 'Theme.App.ProcessTextPopup',
  parent: 'android:style/Theme.Material.Light.Dialog.Alert',
  items: {
    'android:windowIsFloating': 'true',
    'android:windowCloseOnTouchOutside': 'true',
    'android:windowNoTitle': 'true',
    'android:windowActionBar': 'false',
    'android:windowBackground': '@android:color/transparent',
    'android:backgroundDimEnabled': 'true',
  },
};

const withPromptActionsAndroid = config => {
  config = withPromptActionsAndroidManifest(config);
  config = withPromptActionsAndroidStrings(config);
  config = withPromptActionsAndroidStyles(config);
  config = withPromptActionsAndroidSources(config);
  return config;
};

const withPromptActionsAndroidManifest = config => {
  return withAndroidManifest(config, config => {
    const manifest = config.modResults.manifest;
    const application = manifest.application?.[0];

    if (!application) {
      throw new Error(`${PLUGIN_NAME}: AndroidManifest.xml is missing an <application> element.`);
    }

    ensureAiTargetQueries(manifest);
    ensureProcessTextPopupActivity(application);

    return config;
  });
};

const withPromptActionsAndroidStrings = config => {
  return withStringsXml(config, config => {
    const resources = config.modResults.resources;
    resources.string = resources.string || [];

    for (const [name, value] of Object.entries(PROCESS_TEXT_STRINGS)) {
      setNamedXmlText(resources.string, 'string', name, value);
    }

    return config;
  });
};

const withPromptActionsAndroidStyles = config => {
  return withAndroidStyles(config, config => {
    const resources = config.modResults.resources;
    resources.style = resources.style || [];

    const style = setNamedXmlElement(resources.style, 'style', PROCESS_TEXT_POPUP_STYLE.name);
    style.$.parent = PROCESS_TEXT_POPUP_STYLE.parent;
    style.item = style.item || [];

    for (const [name, value] of Object.entries(PROCESS_TEXT_POPUP_STYLE.items)) {
      setNamedXmlText(style.item, 'item', name, value);
    }

    return config;
  });
};

const withPromptActionsAndroidSources = config => {
  return withDangerousMod(config, [
    'android',
    config => {
      const targetDirectory = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'java',
        ...KOTLIN_PACKAGE_PATH.split(path.sep)
      );
      const templateDirectory = path.join(__dirname, 'android');

      fs.mkdirSync(targetDirectory, { recursive: true });

      for (const fileName of KOTLIN_SOURCE_TEMPLATES) {
        fs.copyFileSync(path.join(templateDirectory, fileName), path.join(targetDirectory, fileName));
      }

      const mainApplicationPath = path.join(targetDirectory, 'MainApplication.kt');
      if (fs.existsSync(mainApplicationPath)) {
        const mainApplicationSource = fs.readFileSync(mainApplicationPath, 'utf8');
        const packageListExpression = 'packageList = PackageList(this).packages';
        if (
          mainApplicationSource.includes(packageListExpression) &&
          !mainApplicationSource.includes('PromptActionsPackage()')
        ) {
          fs.writeFileSync(
            mainApplicationPath,
            mainApplicationSource.replace(
              packageListExpression,
              'packageList = PackageList(this).packages + PromptActionsPackage()'
            )
          );
        }
      }

      return config;
    },
  ]);
};

function ensureAiTargetQueries(manifest) {
  manifest.queries = manifest.queries || [{}];
  const queries = manifest.queries[0];
  queries.package = queries.package || [];

  for (const packageName of AI_TARGET_PACKAGES) {
    if (!queries.package.some(entry => entry.$?.['android:name'] === packageName)) {
      queries.package.push({ $: { 'android:name': packageName } });
    }
  }
}

function ensureProcessTextPopupActivity(application) {
  application.activity = (application.activity || []).filter(
    activity => activity.$?.['android:name'] !== '.ProcessTextPopupActivity'
  );

  application.activity.unshift({
    $: {
      'android:name': '.ProcessTextPopupActivity',
      'android:exported': 'true',
      'android:excludeFromRecents': 'true',
      'android:noHistory': 'true',
      'android:screenOrientation': 'portrait',
      'android:theme': '@style/Theme.App.ProcessTextPopup',
    },
    'intent-filter': [
      {
        $: {
          'android:label': '@string/process_text_action_name',
        },
        action: [
          {
            $: {
              'android:name': 'android.intent.action.PROCESS_TEXT',
            },
          },
        ],
        category: [
          {
            $: {
              'android:name': 'android.intent.category.DEFAULT',
            },
          },
        ],
        data: [
          {
            $: {
              'android:mimeType': 'text/plain',
            },
          },
        ],
      },
    ],
  });
}

function setNamedXmlElement(collection, tagName, name) {
  const existing = collection.find(element => element.$?.name === name || element.$?.[`android:${tagName}`] === name);

  if (existing) {
    existing.$ = existing.$ || {};
    existing.$.name = name;
    return existing;
  }

  const next = { $: { name } };
  collection.push(next);
  return next;
}

function setNamedXmlText(collection, tagName, name, value) {
  const existing = setNamedXmlElement(collection, tagName, name);
  existing._ = value;
  return existing;
}

module.exports = createRunOncePlugin(withPromptActionsAndroid, PLUGIN_NAME, PLUGIN_VERSION);
module.exports.withPromptActionsAndroid = withPromptActionsAndroid;
module.exports._private = {
  AI_TARGET_PACKAGES,
  ANDROID_PACKAGE,
  KOTLIN_SOURCE_TEMPLATES,
  PROCESS_TEXT_POPUP_STYLE,
  PROCESS_TEXT_STRINGS,
};
