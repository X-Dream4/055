// 文件: js/features/group/group-app.js
// 描述: 全新的群聊功能核心文件，负责群聊列表的展示与群聊的创建流程。

function initializeGroupApp() {
    // 主屏幕的 "Group" App 图标点击事件
    document.getElementById('group-app-icon').addEventListener('click', () => {
        renderGroupListScreen();
        showScreen('groupList');
    });

    // 群聊列表返回按钮
    document.getElementById('group-list-back-btn').addEventListener('click', () => {
        showScreen('main');
    });

    // "新建群聊" 按钮点击事件 (来自Coze列表的actionsheet)
    document.getElementById('create-new-group-btn').addEventListener('click', () => {
        // 先隐藏 Coze 列表右上角的 "+" 菜单
        const newChatOverlay = document.getElementById('new-chat-overlay');
        const newChatActionsheet = document.getElementById('new-chat-actionsheet');
        newChatOverlay.classList.remove('show');
        newChatActionsheet.classList.remove('show');
        setTimeout(() => newChatOverlay.classList.add('hidden'), 300);

        // 显示创建群聊的成员选择弹窗
        showCreateGroupModal();
    });
    
    // "新建群聊" 按钮点击事件 (来自Group列表的header)
    document.getElementById('create-new-group-btn-from-list').addEventListener('click', () => {
        showCreateGroupModal();
    });


    // 关闭创建群聊弹窗
    document.getElementById('create-group-modal-overlay').addEventListener('click', hideCreateGroupModal);
    document.getElementById('create-group-cancel-btn').addEventListener('click', hideCreateGroupModal);

    // 确认创建群聊
    document.getElementById('create-group-confirm-btn').addEventListener('click', handleCreateGroupConfirm);
}

// 渲染群聊列表屏幕
function renderGroupListScreen() {
    // 此函数独立渲染群聊列表到 #group-list-container
    const container = document.getElementById('group-list-container');
    const groupChats = characters.filter(c => c.type === 'group');

    if (groupChats.length === 0) {
        container.innerHTML = '<p style="text-align:center; opacity:0.7;">还没有群聊，点击右上角 "+" 创建一个吧。</p>';
        return;
    }
    
    container.innerHTML = ''; // 清空
    groupChats.forEach(group => {
         const groupEl = document.createElement('div');
        groupEl.className = 'chat-list-item group-chat';
        groupEl.dataset.id = group.id;

        let avatarHTML = typeof renderGroupAvatar === 'function' ? renderGroupAvatar(group, 50) : `<img src="https://placehold.co/50x50/ccc/fff?text=G" alt="${group.name}">`;

        groupEl.innerHTML = `
            <div class="chat-list-avatar-wrapper">${avatarHTML}</div>
            <span class="name">${group.name}</span>
        `;
         groupEl.addEventListener('click', () => {
            activeChat = { id: group.id, type: 'group' };
            activeCharacterId = group.id;
            applyChatStyles(group.id);
            renderChatInterface();
            showScreen('chatInterface');
        });
        container.appendChild(groupEl);
    });
}

// 显示创建群聊的成员选择弹窗
function showCreateGroupModal() {
    const modal = document.getElementById('create-group-modal');
    const overlay = document.getElementById('create-group-modal-overlay');
    const container = document.getElementById('group-member-selection-container');

    // 筛选出所有单聊角色用于选择
    const singleChars = characters.filter(c => !c.type || c.type === 'single');
    
    if (singleChars.length < 1) { // 至少需要一个角色才能创建二人群
        container.innerHTML = `<p class="group-modal-info">至少需要1个角色才能创建群聊。请先去 Coze 创建更多角色。</p>`;
        document.getElementById('create-group-confirm-btn').disabled = true;
    } else {
        container.innerHTML = singleChars.map(char => `
            <label class="group-member-select-item" for="member-select-${char.id}">
                <input type="checkbox" id="member-select-${char.id}" data-char-id="${char.id}">
                <img src="${char.avatar || 'https://placehold.co/100x100/ffffff/89b0d6?text=?'}" alt="${char.name}">
                <span class="member-name">${char.name}</span>
                <div class="checkbox-indicator"></div>
            </label>
        `).join('');
        document.getElementById('create-group-confirm-btn').disabled = false;
    }

    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');
    setTimeout(() => {
        overlay.classList.add('show');
        modal.classList.add('show');
    }, 10);
}

// 隐藏创建群聊弹窗
function hideCreateGroupModal() {
    const modal = document.getElementById('create-group-modal');
    const overlay = document.getElementById('create-group-modal-overlay');

    overlay.classList.remove('show');
    modal.classList.remove('show');
    setTimeout(() => {
        overlay.classList.add('hidden');
        modal.classList.add('hidden');
    }, 200);
}

// 处理确认创建群聊的逻辑
function handleCreateGroupConfirm() {
    const selectedCheckboxes = document.querySelectorAll('#group-member-selection-container input[type="checkbox"]:checked');
    if (selectedCheckboxes.length < 1) { 
        alert('请至少选择一个群聊成员！');
        return;
    }

    const memberIds = Array.from(selectedCheckboxes).map(cb => cb.dataset.charId);

    const groupMembers = memberIds.map(id => {
        const originalChar = characters.find(c => c.id === id);
        return {
            originalCharId: originalChar.id,
            nameInGroup: originalChar.name,
            avatarInGroup: originalChar.avatar,
            personaInGroup: originalChar.persona,
            title: '', 
            isMuted: false
        };
    });

    const newGroup = {
        id: `group_${Date.now()}`,
        type: 'group',
        name: `群聊(${groupMembers.length + 1})`,
        avatar: '',
        members: groupMembers,
        chatHistory: [],
    };

    // 使用核心函数初始化默认值
    initializeDataDefaults(newGroup);

    characters.unshift(newGroup);
    saveCharacters();
    hideCreateGroupModal();

    // 【修复】调用统一的列表渲染函数，并跳转到 Coze 列表
    renderUnifiedChatList();
    showScreen('chatList');
    
    alert(`群聊创建成功！它已出现在 Coze 列表中。`);
}
