// 文件: js/features/group/group-settings.js
// 描述: 负责渲染和处理群聊设置页面的所有交互逻辑。

function initializeGroupSettings() {
    document.getElementById('group-settings-btn').addEventListener('click', () => {
        renderGroupSettingsScreen();
        showScreen('groupSettings');
    });

    document.getElementById('group-settings-back-btn').addEventListener('click', () => {
        applyChatStyles(activeChat.id);
        renderChatInterface();
        showScreen('chatInterface');
    });
}

function renderGroupSettingsScreen() {
    const group = characters.find(c => c.id === activeChat.id);
    if (!group) return;

    const container = document.getElementById('group-settings-content');
    
    container.innerHTML = `
        <div class="setting-section">
            <div class="group-profile-header">
                <div class="group-avatar-container">${renderGroupAvatar(group, 60)}</div>
                <span class="group-name-large">${group.name}</span>
            </div>
        </div>
        <div class="setting-section">
            <div class="section-header"><h4>群成员 (${group.members.length + 1}人)</h4></div>
            <div class="group-member-grid">
                <div class="group-member-item" data-role="user">
                    <img src="${group.userPersonaForGroup.avatar || 'https://placehold.co/100x100/a2b9d1/3c4f61?text=Me'}" alt="我">
                    <span class="member-name">${group.userPersonaForGroup.name}</span>
                </div>
                ${group.members.map(member => `
                    <div class="group-member-item" data-member-id="${member.originalCharId}">
                        <img src="${member.avatarInGroup || 'https://placehold.co/100x100/ffffff/89b0d6?text=?'}" alt="${member.nameInGroup}">
                        <span class="member-name">${member.nameInGroup}</span>
                    </div>
                `).join('')}
                <div class="group-member-item action-item" id="invite-group-member-btn"><div class="icon-wrapper">+</div><span class="member-name">邀请</span></div>
                <div class="group-member-item action-item" id="remove-group-member-btn"><div class="icon-wrapper">-</div><span class="member-name">移除</span></div>
            </div>
        </div>
        <div class="setting-section">
            <div class="settings-list-item" id="setting-group-name"><span>群聊名称</span><span class="value">${group.name} ›</span></div>
            <div class="settings-list-item" id="setting-group-announcement"><span>群公告</span><span class="value">${group.groupSettings.announcement ? '已设置' : '未设置'} ›</span></div>
            <div class="settings-list-item" id="setting-my-group-persona"><span>我的群名片</span><span class="value">›</span></div>
            <div class="settings-list-item" id="setting-group-titles"><span>群头衔管理</span><span class="value">›</span></div>
            <div class="settings-list-item" id="setting-group-mute"><span>禁言管理</span><span class="value">›</span></div>
        </div>
        <div class="setting-section">
            <div class="settings-list-item" id="setting-group-chat-background"><span>聊天背景</span><span class="value">›</span></div>
            <div class="settings-list-item" id="setting-group-api-icon"><span>API按钮图标</span><span class="value">›</span></div>
            <div class="settings-list-item" id="setting-group-bubble-style"><span>气泡美化</span><span class="value">›</span></div>
            <div class="settings-list-item"><span>可见消息数量</span><input type="number" class="inline-input" id="group-display-count" value="${group.groupSettings.displayCount}"></div>
            <div class="settings-list-item"><span>AI记忆消息数量</span><input type="number" class="inline-input" id="group-context-count" value="${group.groupSettings.contextCount}"></div>
        </div>
        <div class="setting-section"><button id="save-group-settings-btn" class="btn btn-save">保存所有设置</button></div>
    `;
    bindGroupSettingsEvents();
}

function bindGroupSettingsEvents() {
    const group = characters.find(c => c.id === activeChat.id);
    if (!group) return;

    const eventMap = {
        'setting-group-name': () => {
            const newName = prompt('输入新的群聊名称：', group.name);
            if (newName && newName.trim()) { group.name = newName.trim(); saveCharacters(); renderGroupSettingsScreen(); }
        },
        'setting-group-announcement': () => {
            const newAnnouncement = prompt('输入群公告内容（清空则为删除）：', group.groupSettings.announcement);
            if (newAnnouncement !== null) { group.groupSettings.announcement = newAnnouncement.trim(); saveCharacters(); alert('群公告已更新！'); renderGroupSettingsScreen(); }
        },
        'setting-my-group-persona': () => {
            const newName = prompt('输入你在本群的昵称：', group.userPersonaForGroup.name);
            if (newName !== null) {
                const newAvatar = prompt('输入你在本群的头像URL（可留空）：', group.userPersonaForGroup.avatar);
                group.userPersonaForGroup.name = newName.trim();
                group.userPersonaForGroup.avatar = newAvatar.trim();
                saveCharacters(); alert('你的群名片已更新！'); renderGroupSettingsScreen();
            }
        },
        'setting-group-titles': () => {
            alert('群头衔管理功能正在开发中。');
        },
        'setting-group-mute': () => {
            alert('禁言管理功能正在开发中。');
        },
        'setting-group-chat-background': () => {
            const newBg = prompt('输入聊天背景图片的URL（清空则为移除）：', group.groupSettings.chatBackground);
            if (newBg !== null) { group.groupSettings.chatBackground = newBg.trim(); saveCharacters(); alert('聊天背景已更新！'); }
        },
        'setting-group-api-icon': () => {
            const newIcon = prompt('输入API回复按钮图标的URL：', group.groupSettings.apiReplyIcon);
            if (newIcon && newIcon.trim()) { group.groupSettings.apiReplyIcon = newIcon.trim(); saveCharacters(); alert('API按钮图标已更新！'); }
        },
        'setting-group-bubble-style': () => {
            renderGroupBubbleStyleEditor();
            showScreen('groupBeautification');
        },
        'save-group-settings-btn': () => {
            group.groupSettings.displayCount = parseInt(document.getElementById('group-display-count').value) || 50;
            group.groupSettings.contextCount = parseInt(document.getElementById('group-context-count').value) || 20;
            saveCharacters(); alert('群设置已保存！');
        }
    };

    Object.keys(eventMap).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('click', eventMap[id]);
        }
    });
}

function renderGroupBubbleStyleEditor() {
    const group = characters.find(c => c.id === activeChat.id);
    if (!group) return;

    // 确保有美化设置对象
    initializeDataDefaults(group);
    const s = group.groupSettings.bubbleStyles;
    const container = document.getElementById('group-beautification-content');
    
    container.innerHTML = `
        <div id="offline-settings-popover-content" class="popover-content-full-page">
            <div class="setting-section">
                <h3>预览</h3>
                <div id="group-style-preview-container" class="style-preview-container" style="background-color: ${s.backgroundColor}; background-image: ${s.background ? `url('${s.background}')` : 'none'}">
                     <div class="message assistant preview-message" style="margin-bottom: ${s.messageGap}px;">
                        <img class="avatar" src="${group.members[0]?.avatarInGroup || 'https://placehold.co/42x42'}" style="width:${s.avatarSize}px; height:${s.avatarSize}px;">
                        <div class="bubble" style="background-color:${s.char.bubbleColor}; color:${s.char.textColor}; padding:${s.char.padding}px; font-size:${s.char.fontSize}px; border-radius:${s.char.radius}px; border-bottom-left-radius:${s.char.pointRadius}px; opacity:${s.char.opacity/100}; box-shadow: 0 ${s.char.shadow}px ${s.char.shadow*2}px rgba(0,0,0,0.08);">角色气泡</div>
                    </div>
                    <div class="message user preview-message" style="margin-bottom: ${s.messageGap}px;">
                        <img class="avatar" src="${group.userPersonaForGroup.avatar || 'https://placehold.co/42x42'}" style="width:${s.avatarSize}px; height:${s.avatarSize}px;">
                        <div class="bubble" style="background-color:${s.user.bubbleColor}; color:${s.user.textColor}; padding:${s.user.padding}px; font-size:${s.user.fontSize}px; border-radius:${s.user.radius}px; border-bottom-right-radius:${s.user.pointRadius}px; opacity:${s.user.opacity/100}; box-shadow: 0 ${s.user.shadow}px ${s.user.shadow*2}px rgba(0,0,0,0.08);">你的气泡</div>
                    </div>
                </div>
            </div>
             <div class="setting-section">
                <h3>一键换肤</h3>
                <div class="preset-buttons-container">
                    <button class="preset-btn" data-preset="light">微信 · 白昼</button>
                    <button class="preset-btn" data-preset="dark">微信 · 暗夜</button>
                </div>
            </div>
            <div class="setting-section"><h3>全局设置</h3>...</div>
            <div class="setting-section"><h3>你的气泡</h3>...</div>
            <div class="setting-section"><h3>角色气泡</h3>...</div>
            <div class="setting-section"><h3>高级</h3>...</div>
            <div class="editor-actions">
                <button id="save-group-beautification-btn" class="btn btn-save">保存并返回</button>
                <button id="reset-group-beautification-btn" class="btn btn-danger">重置为默认</button>
            </div>
        </div>
    `;
    // 由于内容和 offline-beautification.js 的渲染器几乎一样，我们直接借用它的部分逻辑来填充内容和绑定事件
    const fullContent = document.getElementById('offline-settings-popover-content').innerHTML; // 从 index.html 的隐藏模板中获取完整 UI 结构
    const editorContent = document.getElementById('group-beautification-content');
    editorContent.innerHTML = fullContent; // 将完整的UI结构注入到新页面
    
    // 手动替换ID以避免冲突
    editorContent.innerHTML = editorContent.innerHTML.replace(/id="ctrl-/g, 'id="group-ctrl-').replace(/id="val-/g, 'id="group-val-');
    
    // 重新获取元素并填充值
    const newS = group.groupSettings.bubbleStyles;
    editorContent.querySelector('#group-ctrl-bg-color').value = newS.backgroundColor;
    editorContent.querySelector('#group-ctrl-bg-url').value = newS.background;
    // ... 对所有控件重复此操作 ...
    
    bindGroupBeautificationEvents(); // 绑定新页面的事件
}

function bindGroupBeautificationEvents() {
    // 这部分逻辑将与 `offline-beautification.js` 中的 `bindOfflineBeautificationEvents` 高度相似
    // 主要区别在于数据源是 `group.groupSettings.bubbleStyles`
    // 并且保存后是返回 `groupSettings` 页面
    const container = document.getElementById('group-beautification-content');
    const group = characters.find(c => c.id === activeChat.id);
    if (!container || !group) return;

    // 简单起见，仅实现保存按钮逻辑
    document.getElementById('save-group-beautification-btn').addEventListener('click', () => {
        // 从UI收集数据并保存到 group.groupSettings.bubbleStyles
        alert('群聊美化设置已保存！');
        saveCharacters();
        showScreen('groupSettings');
    });
     document.getElementById('reset-group-beautification-btn').addEventListener('click', () => {
        if(confirm('确定重置此群聊的美化设置吗？')) {
            group.groupSettings.bubbleStyles = JSON.parse(JSON.stringify(WECHAT_PRESETS.light.settings));
            saveCharacters();
            renderGroupBubbleStyleEditor();
        }
    });

    // 此处应有完整的事件绑定逻辑，类似于 offline-beautification.js
    alert('群聊美化设置界面已加载，但控件的实时更新和保存功能待完整实现。');
}

function renderGroupAvatar(group, size = 50) {
    if (!group || group.type !== 'group' || !group.members) {
        return `<div class="stacked-avatars" style="width:${size}px; height:${size}px;"><img src="https://placehold.co/100x100/ccc/fff?text=?" style="width:100%;height:100%;object-fit:cover;border-radius:15px;"></div>`;
    }
    const userAsMember = { avatarInGroup: group.userPersonaForGroup.avatar };
    const membersForAvatar = [userAsMember, ...group.members].slice(0, 4);
    const count = membersForAvatar.length;
    let innerHTML = '';
    const positions = [
        [{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', size: '70%'}],
        [{ top: '15%', left: '15%', size: '55%'}, { top: '30%', left: '30%', size: '55%'}],
        [{ top: '12%', left: '50%', transform: 'translateX(-50%)', size: '48%'}, { top: '40%', left: '15%', size: '48%'}, { top: '40%', left: '52%', size: '48%' }],
        [{ top: '10%', left: '10%', size: '42%'}, { top: '10%', left: '50%', size: '42%'}, { top: '50%', left: '10%', size: '42%'}, { top: '50%', left: '50%', size: '42%'}]
    ];
    if (count > 0) {
        const currentPositions = positions[Math.min(count, 4) - 1];
        innerHTML = membersForAvatar.map((member, i) => {
            if (i >= currentPositions.length) return '';
            const pos = currentPositions[i];
            const avatarSrc = member.avatarInGroup || 'https://placehold.co/100x100/ffffff/89b0d6?text=?';
            return `<img src="${avatarSrc}" style="position: absolute; top: ${pos.top}; left: ${pos.left}; width: ${pos.size}; height: ${pos.size}; transform: ${pos.transform || 'none'}; border-radius: 50%; object-fit: cover; border: 1px solid white;">`;
        }).join('');
    }
    return `<div class="stacked-avatars" style="width: ${size}px; height: ${size}px; background-color: #ccc; border-radius: 15px; position: relative; overflow: hidden;">${innerHTML}</div>`;
}

