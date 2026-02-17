// 文件: js/core/main.js
// 描述: 已修复 Coze/Group 返回逻辑统一、App图标导航统一以及 Offline/Reminder 导航BUG。

function initializeNavigation() {
    document.body.addEventListener('click', (event) => {
        const target = event.target;
        const popover = document.getElementById('offline-settings-popover');
        
        if (target.closest('#offline-chat-settings-btn')) {
            toggleOfflineSettingsPopover();
            return; 
        }
        
        if (popover && popover.classList.contains('show') && !popover.contains(target)) {
            hideOfflineSettingsPopover();
        }
        
        const backBtn = target.closest('.back-btn');
        const appIcon = target.closest('.app-icon');
        const settingsOption = target.closest('.settings-list li');
        const actionBtn = target.closest('.action-btn');
        const hubBtn = target.closest('.hub-large-btn, .hub-center-btn');

        if (backBtn) {
            switch (backBtn.id) {
                case 'back-to-main-btn-from-settings': showScreen('main'); break;
                case 'chat-list-back-btn': showScreen('main'); break;
                case 'group-list-back-btn': showScreen('main'); break;
                case 'chat-interface-back-btn': 
                    activeChat = { id: null, type: null }; 
                    activeCharacterId = null;
                    applyChatStyles(null); 
                    renderUnifiedChatList(); 
                    showScreen('chatList'); 
                    break;
                case 'chat-settings-back-btn': applyChatStyles(activeChat.id); showScreen('chatInterface'); break;
                case 'char-settings-back-btn': showScreen('chatInterface'); break;
                case 'user-settings-back-btn': showScreen('chatInterface'); break;
                case 'group-settings-back-btn': 
                    // 【修复】从群设置返回聊天界面
                    applyChatStyles(activeChat.id); 
                    renderChatInterface(); 
                    showScreen('chatInterface'); 
                    break;
                case 'group-beautification-back-btn': // 为新的群美化页面添加返回逻辑
                    showScreen('groupSettings');
                    break;
                case 'reminder-list-back-btn': showScreen('main'); break;
                case 'reminder-editor-back-btn': currentEditingItemId = null; renderReminderListScreen(); showScreen('reminderAppList'); break;
                case 'offline-char-list-back-btn': showScreen('main'); break;
                case 'offline-hub-back-btn': showScreen('offlineCharacterList'); break;
                case 'offline-feature-1-back-btn': showScreen('offlineCharacterHub'); break;
                case 'offline-feature-2-back-btn': showScreen('offlineCharacterHub'); break;
                case 'offline-feature-3-back-btn': showScreen('offlineCharacterHub'); break;
                case 'offline-feature-4-back-btn': showScreen('offlineCharacterHub'); break;
                case 'offline-chat-back-btn':
                    const charForOffline = characters.find(c => c.id === activeOfflineCharacterId);
                    if (charForOffline && charForOffline.offlineSettings.saveHistory && currentOfflineSessionHistory.length > 0) {
                        charForOffline.chatHistory.push(...currentOfflineSessionHistory);
                        saveCharacters();
                    }
                    currentOfflineSessionHistory = [];
                    applyOfflineStyles(null);
                    showScreen('offlineCharacterHub');
                    break;
                case 'auto-reply-editor-back-btn': showScreen('offlineFeature1'); break;
                case 'random-info-library-back-btn': showScreen('offlineFeature3'); break;
                case 'jokes-library-back-btn': showScreen('offlineFeature4'); break;
                case 'quotes-library-back-btn': showScreen('offlineFeature2'); break;
                case 'io-back-btn': showScreen('settings'); break;
                case 'memory-analysis-back-btn': showScreen('settings'); break;
                case 'beautification-back-btn': showScreen('settings'); break;
                case 'close-modal-btn': 
                    document.getElementById('modal-overlay').classList.add('hidden');
                    document.getElementById('api-settings-modal').classList.add('hidden');
                    break;
            }
            return;
        }

        if (appIcon) {
            event.preventDefault();
            switch (appIcon.id) {
                case 'chat-app-icon': renderUnifiedChatList(); showScreen('chatList'); break;
                case 'group-app-icon': renderGroupChatList(); showScreen('groupList'); break;
                case 'settings-app-icon': showScreen('settings'); break;
                case 'offline-app-icon': renderOfflineCharacterList(); showScreen('offlineCharacterList'); break;
                case 'reminder-app-icon': renderReminderListScreen(); showScreen('reminderAppList'); break;
            }
            return;
        }
        
        // 【终极修复】补全Offline Hub按钮的完整事件监听
        if (hubBtn) {
            switch (hubBtn.id) {
                case 'hub-btn-1': 
                    if(typeof renderAutoReplyScreen === 'function') { renderAutoReplyScreen(); showScreen('offlineFeature1'); }
                    else { console.error('renderAutoReplyScreen function is not defined.'); }
                    break;
                case 'hub-btn-2': 
                    if(typeof renderQuotesScreen === 'function') { renderQuotesScreen(); showScreen('offlineFeature2'); }
                    else { console.error('renderQuotesScreen function is not defined.'); }
                    break;
                case 'hub-btn-3': 
                    if(typeof renderRandomInfoScreen === 'function') { renderRandomInfoScreen(); showScreen('offlineFeature3'); }
                    else { console.error('renderRandomInfoScreen function is not defined.'); }
                    break;
                case 'hub-btn-4': 
                    if(typeof renderJokesScreen === 'function') { renderJokesScreen(); showScreen('offlineFeature4'); }
                    else { console.error('renderJokesScreen function is not defined.'); }
                    break;
                case 'hub-btn-5': 
                    if(typeof renderOfflineChatScreen === 'function') {
                        renderOfflineChatScreen(); 
                        showScreen('offlineChat'); 
                    } else {
                        console.error('renderOfflineChatScreen function is not defined.');
                        alert('无法进入离线聊天界面，核心函数缺失！');
                    }
                    break;
            }
            return;
        }
        
        if(settingsOption) {
            switch(settingsOption.id) {
                case 'api-settings-option': 
                    document.getElementById('modal-overlay').classList.remove('hidden');
                    document.getElementById('api-settings-modal').classList.remove('hidden');
                    break;
                case 'io-option': showScreen('io'); break;
                case 'memory-analysis-option': renderMemoryAnalysisScreen(); showScreen('memoryAnalysis'); break;
                case 'beautification-option': 
                    if (typeof renderBeautificationScreen === 'function') {
                        renderBeautificationScreen(); 
                        showScreen('beautification'); 
                    } else {
                        console.error('renderBeautificationScreen function is not defined.');
                        alert('屏幕美化功能加载失败！');
                    }
                    break;
            }
            return;
        }
        
        if (actionBtn && actionBtn.id === 'new-chat-actions-btn') {
            const newChatOverlay = document.getElementById('new-chat-overlay');
            const newChatActionsheet = document.getElementById('new-chat-actionsheet');
            newChatOverlay.classList.remove('hidden');
            setTimeout(() => {
                newChatOverlay.classList.add('show');
                newChatActionsheet.classList.add('show');
            }, 10);
            return;
        }

        if (actionBtn && actionBtn.id === 'add-new-reminder-item-btn') {
            currentEditingItemId = null;
            renderItemEditorScreen();
            showScreen('reminderItemEditor');
            return;
        }
    });
    
    const newChatOverlay = document.getElementById('new-chat-overlay');
    const hideNewChatOptions = () => {
        const newChatActionsheet = document.getElementById('new-chat-actionsheet');
        newChatOverlay.classList.remove('show');
        newChatActionsheet.classList.remove('show');
        setTimeout(() => newChatOverlay.classList.add('hidden'), 300);
    };
    newChatOverlay.addEventListener('click', hideNewChatOptions);
    document.getElementById('new-chat-cancel-btn').addEventListener('click', hideNewChatOptions);
}

// 应用初始化
document.addEventListener('DOMContentLoaded', () => {
    loadCharacters();
    initializeNavigation();
    initializeMainScreenFeatures();
    initializeApiSettings();
    initializeChatApp();
    initializeGroupApp();
    initializeGroupSettings();
    initializeImportExport();
    initializeOfflineApp();
    initializeReminderApp();
    initializeBeautification();
    console.log("BlueCoze 应用已初始化，导航系统已统一。");
});
