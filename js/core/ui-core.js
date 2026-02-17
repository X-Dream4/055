// 文件: js/ui-core.js
// 描述: 更新了数据初始化函数，以兼容和初始化新的群聊对象。

// --- 数据处理函数 ---
function loadCharacters() {
    characters = JSON.parse(localStorage.getItem(CHARACTERS_KEY)) || [];
    // 排序：按最后一条消息的时间戳倒序，模拟最近聊天在顶部
    characters.sort((a, b) => {
        const aTime = a.chatHistory && a.chatHistory.length > 0 ? new Date(a.chatHistory[a.chatHistory.length - 1].timestamp).getTime() : new Date(a.id.split('_')[1] || 0).getTime();
        const bTime = b.chatHistory && b.chatHistory.length > 0 ? new Date(b.chatHistory[b.chatHistory.length - 1].timestamp).getTime() : new Date(b.id.split('_')[1] || 0).getTime();
        return bTime - aTime;
    });
    characters.forEach(initializeDataDefaults);
}
function saveCharacters() {
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify(characters));
}

function initializeDataDefaults(char) {
    if (!char) return;

    // --- 【新增】处理群聊对象的默认值 ---
    if (char.type === 'group') {
        if (!char.members) char.members = [];
        if (!char.chatHistory) char.chatHistory = [];
        if (!char.groupSettings) char.groupSettings = {};
        
        const defaultGroupSettings = {
            announcement: '',
            // 默认使用微信浅色主题作为气泡美化
            bubbleStyles: JSON.parse(JSON.stringify(WECHAT_PRESETS.light.settings)),
            displayCount: 50, 
            contextCount: 20,
            chatBackground: '',
            apiReplyIcon: 'https://img.icons8.com/pastel-glyph/64/3a5f82/rocket--v2.png'
        };
        // 用默认值填充缺失的设置项，但不覆盖已有项
        char.groupSettings = { ...defaultGroupSettings, ...char.groupSettings };
        
        if (!char.userPersonaForGroup) {
            char.userPersonaForGroup = { name: '我', avatar: '', persona: '' };
        } else {
            char.userPersonaForGroup = { name: '我', avatar: '', persona: '', ...char.userPersonaForGroup };
        }

        // 遍历历史记录，确保数据完整
         char.chatHistory.forEach(msg => {
            if (!msg.id) msg.id = `msg_${new Date(msg.timestamp).getTime()}_${Math.random()}`;
            if (typeof msg.recalled === 'undefined') msg.recalled = false;
        });

        return char; // 群聊对象处理完毕
    }

    // --- 以下是原有的单聊角色处理逻辑 ---
    if (!char.nickname) char.nickname = '';
    if (!char.stickers) char.stickers = [];
    
    if (!char.chatHistory) {
        char.chatHistory = [];
    } else {
        char.chatHistory.forEach(msg => {
            if (!msg.id) {
                msg.id = `msg_${new Date(msg.timestamp).getTime()}_${Math.random()}`;
            }
            if (typeof msg.recalled === 'undefined') msg.recalled = false;
            if (typeof msg.edited === 'undefined') msg.edited = false;
            if (typeof msg.type === 'undefined' && typeof msg.content === 'string') {
                msg.type = 'text';
            }
        });
    }

    if (!char.autoReplies) char.autoReplies = [];
    if (!char.randomInfo) char.randomInfo = [];
    if (!char.jokes) char.jokes = [];
    if (!char.quotes) char.quotes = [];
    if (!char.autoReplyRestrictions) char.autoReplyRestrictions = '';
    if (!char.linkedReminderItemIds) char.linkedReminderItemIds = [];

    const defaultOfflineBeautificationSettings = JSON.parse(JSON.stringify(WECHAT_PRESETS.light.settings));
    
    if (!char.offlineSettings) {
        char.offlineSettings = { saveHistory: true, beautification: defaultOfflineBeautificationSettings };
    } else if (!char.offlineSettings.beautification) {
        char.offlineSettings.beautification = defaultOfflineBeautificationSettings;
    }

    char.jokes.forEach(joke => { if (typeof joke.content === 'string') joke.content = [joke.content]; });
    char.quotes.forEach(quote => { if (typeof quote.content === 'string') quote.content = [quote.content]; });
    
    if (!char.timeAwareness) {
        char.timeAwareness = { enabled: true, charTimezone: 'Asia/Shanghai', knowsUserTimezone: true, userTimezone: 'auto', holidaysEnabled: true, charHolidayCountry: 'CN', userHolidayCountry: 'CN', knowsUserHolidays: true };
    }

    const defaultBubbleStyles = { scale: 100, mainRadius: 20, cornerRadius: 5, fontSize: 16, shadow: 2, userHue: 207, userSaturation: 25, userLightness: 85, charHue: 0, charSaturation: 0, charLightness: 100, customCSS: '' };
    const defaultChatSettings = { displayCount: 50, contextCount: 20, apiReplyIcon: 'https://img.icons8.com/pastel-glyph/64/3a5f82/robot.png', chatBackground: '', bubbleStyles: JSON.parse(JSON.stringify(defaultBubbleStyles)) };
    const defaultUserPersona = { name: '', avatar: '', birthdate: '', persona: '', commonPhrases: '' };

    if (!char.chatSettings) {
        char.chatSettings = JSON.parse(JSON.stringify(defaultChatSettings));
    } else {
        char.chatSettings = { ...defaultChatSettings, ...char.chatSettings };
        if (!char.chatSettings.bubbleStyles) {
            char.chatSettings.bubbleStyles = JSON.parse(JSON.stringify(defaultBubbleStyles));
        } else {
            char.chatSettings.bubbleStyles = { ...defaultBubbleStyles, ...char.chatSettings.bubbleStyles };
        }
    }
    
    if (!char.userPersonaForChar) {
        char.userPersonaForChar = { ...defaultUserPersona, ...char.userPersonaForChar };
    }

    if (!char.schedules || !char.schedules.plans) {
        char.schedules = { activePlanIndex: 0, plans: [{ name: '默认方案', timedEvents: [], specificEvents: [] }] };
    } else {
        char.schedules.plans.forEach(plan => {
            if (plan.hourlyEvents && !plan.timedEvents) {
                plan.timedEvents = plan.hourlyEvents.map(he => ({ startTime: String(he.hour).padStart(2, '0') + ':00', endTime: String(he.hour + 1).padStart(2, '0') + ':00', event: he.event }));
                delete plan.hourlyEvents;
            }
            if (!plan.timedEvents) plan.timedEvents = [];
            if (!plan.specificEvents) plan.specificEvents = [];
        });
    }
    return char;
}


// --- UI渲染和辅助函数 ---
function showScreen(screenName) {
    Object.values(document.querySelectorAll('.app-screen, .settings-page, .container')).forEach(el => el.classList.add('hidden'));
    if (!screenName || screenName === 'main') {
        document.getElementById('main-screen').classList.remove('hidden');
        return;
    }
    const kebabCaseName = screenName.replace(/([A-Z0-9])/g, "-$1").toLowerCase();
    const screenId = `${kebabCaseName}-screen`;
    const screenToShow = document.getElementById(screenId);
    if (screenToShow) {
        screenToShow.classList.remove('hidden');
    } else {
        console.error(`Error: Screen with derived ID "${screenId}" not found. Defaulting to main screen.`);
        document.getElementById('main-screen').classList.remove('hidden');
    }
}
