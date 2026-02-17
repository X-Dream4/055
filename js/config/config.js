// 文件: js/config.js
// 描述: 引入新的全局状态 activeChat 和群聊相关屏幕的DOM引用。

// --- 全局变量、常量和DOM元素引用 ---

// 数据存储键
const API_SETTINGS_KEY = 'ai_phone_api_settings';
const CHARACTERS_KEY = 'ai_phone_characters';

// 全局状态变量
let activeCharacterId = null; // 旧的，保留用于兼容部分函数
let activeChat = { id: null, type: null }; // 【新增】新的统一活动聊天状态
let characters = []; // 包含所有单聊角色和群聊

// DOM 元素引用
const DOM = {
    mainScreen: document.getElementById('main-screen'),
    // App 屏幕
    screens: {
        settings: document.getElementById('settings-screen'),
        chatList: document.getElementById('chat-list-screen'),
        chatInterface: document.getElementById('chat-interface-screen'),
        characterSettings: document.getElementById('character-settings-screen'),
        chatSettings: document.getElementById('chat-settings-screen'),
        memoryAnalysis: document.getElementById('memory-analysis-screen'),
        // 【新增】群聊相关屏幕
        groupList: document.getElementById('group-list-screen'),
        groupSettings: document.getElementById('group-settings-screen'),
        // Offline App 相关屏幕
        offlineCharacterList: document.getElementById('offline-character-list-screen'),
        offlineCharacterHub: document.getElementById('offline-character-hub-screen'),
        offlineFeature1: document.getElementById('offline-feature-1-screen'),
        offlineFeature2: document.getElementById('offline-feature-2-screen'),
        offlineFeature3: document.getElementById('offline-feature-3-screen'),
        offlineFeature4: document.getElementById('offline-feature-4-screen'),
        offlineRandomInfoLibrary: document.getElementById('offline-random-info-library-screen'),
    },
    // API 设置模态框
    apiSettingsModal: document.getElementById('api-settings-modal'),
    modalOverlay: document.getElementById('modal-overlay'),
    apiForm: {
        url: document.getElementById('api-url'),
        key: document.getElementById('api-key'),
        modelSelect: document.getElementById('model-select'),
        form: document.getElementById('api-form'),
        fetchBtn: document.getElementById('fetch-models-btn'),
    },
    // Chat App
    chat: {
        listContainer: document.getElementById('chat-list-container'),
        interfaceName: document.getElementById('chat-character-name'),
        messagesContainer: document.getElementById('messages-container'),
        messageInput: document.getElementById('chat-message-input'),
        typingIndicator: document.getElementById('typing-indicator'),
        optionsDropdown: document.getElementById('character-options-dropdown'),
    },
    // 角色设置
    charSettingsForm: {
        preview: document.getElementById('char-avatar-preview'),
        uploadInput: document.getElementById('char-avatar-upload'),
        urlInput: document.getElementById('char-avatar-url'),
        name: document.getElementById('char-name'),
        birthdate: document.getElementById('char-birthdate'),
        persona: document.getElementById('char-persona'),
        scheduleContainer: document.getElementById('schedule-container'),
        offlineCorpus: document.getElementById('char-offline-corpus'),
    }
};

// 预设主题 (借用离线美化)
const WECHAT_PRESETS = {
    light: { name: '微信浅色', settings: { backgroundColor: '#EBEBEB', background: '', messageGap: 15, avatarSize: 40, customCSS: '', user: { bubbleColor: '#95EC69', textColor: '#000000', padding: 12, fontSize: 16, radius: 8, pointRadius: 2, opacity: 100, shadow: 2 }, char: { bubbleColor: '#FFFFFF', textColor: '#000000', padding: 12, fontSize: 16, radius: 8, pointRadius: 2, opacity: 100, shadow: 2 }}},
    dark: { name: '微信深色', settings: { backgroundColor: '#181818', background: '', messageGap: 15, avatarSize: 40, customCSS: '', user: { bubbleColor: '#285A27', textColor: '#FFFFFF', padding: 12, fontSize: 16, radius: 8, pointRadius: 2, opacity: 100, shadow: 0 }, char: { bubbleColor: '#2C2C2C', textColor: '#FFFFFF', padding: 12, fontSize: 16, radius: 8, pointRadius: 2, opacity: 100, shadow: 0 }}}
};
