// 文件: js/ui/ui-chat.js
// 描述: 此文件已重构，以统一渲染单聊和群聊列表，并修复UI渲染相关问题。

/**
 * 【已修复】统一渲染 Coze 列表，包含单聊和群聊
 */
function renderUnifiedChatList() {
    const container = document.getElementById('chat-list-container');
    container.innerHTML = '';

    // 不再过滤，获取所有聊天 (单聊和群聊), 它们在加载时已经排好序
    const allChats = characters; 
    
    if (allChats.length === 0) {
        container.innerHTML = '<p style="text-align:center; opacity:0.7;">还没有会话，点击右上角 "+" 创建一个吧。</p>';
        return;
    }

    allChats.forEach(chat => {
        const charEl = document.createElement('div');
        // 根据类型添加不同的class，方便以后做区分样式
        charEl.className = `chat-list-item ${chat.type === 'group' ? 'group-chat' : 'single-chat'}`;
        charEl.dataset.id = chat.id;
        const displayName = chat.nickname || chat.name;

        // 头像部分：群聊使用 renderGroupAvatar，单聊用普通img
        let avatarHTML = '';
        if (chat.type === 'group') {
            // 确保 renderGroupAvatar 函数可用
            if (typeof renderGroupAvatar === 'function') {
                avatarHTML = renderGroupAvatar(chat, 50); 
            } else {
                avatarHTML = `<img src="https://placehold.co/100x100/ccc/fff?text=G" alt="${displayName}">`;
            }
        } else {
            avatarHTML = `<img src="${chat.avatar || 'https://placehold.co/100x100/ffffff/89b0d6?text=?'}" alt="${displayName}">`;
        }

        charEl.innerHTML = `
            <div class="chat-list-avatar-wrapper">${avatarHTML}</div>
            <span class="name">${displayName}</span>
        `;

        charEl.addEventListener('click', () => {
            activeChat = { id: chat.id, type: chat.type || 'single' };
            activeCharacterId = chat.id; // 保持兼容
            
            applyChatStyles(chat.id); 
            renderChatInterface();
            renderStickerPanel();
            showScreen('chatInterface');
        });
        container.appendChild(charEl);
    });
}

// 兼容旧调用，使其调用新的统一函数
function renderSingleChatList() {
    renderUnifiedChatList();
}


function renderChatInterface() {
    if (!activeChat || !activeChat.id) {
        showScreen('chatList');
        return;
    };
    
    const chat = characters.find(c => c.id === activeChat.id);
    if (!chat) {
        showScreen('chatList');
        return;
    };

    initializeDataDefaults(chat);
    exitMultiSelectMode();

    const isGroup = chat.type === 'group';
    const settings = isGroup ? chat.groupSettings : chat.chatSettings;

    // 更新聊天界面顶部
    document.getElementById('chat-character-name').textContent = chat.name || (chat.nickname || '未命名');
    document.getElementById('api-reply-btn').querySelector('img').src = settings.apiReplyIcon;

    // 根据聊天类型显示/隐藏不同按钮
    document.getElementById('group-settings-btn').classList.toggle('hidden', !isGroup);
    document.getElementById('chat-character-name').style.cursor = isGroup ? 'default' : 'pointer';


    const messagesContainer = document.getElementById('messages-container');
    const oldScrollHeight = messagesContainer.scrollHeight;
    const oldScrollTop = messagesContainer.scrollTop;
    const isAtBottom = oldScrollHeight - messagesContainer.clientHeight <= oldScrollTop + 1;
    
    messagesContainer.innerHTML = '';
    
    let displayCount = settings.displayCount;
    const totalMessages = chat.chatHistory.length;

    if (totalMessages > displayCount) {
        const loadMoreBtn = document.createElement('button');
        loadMoreBtn.className = 'load-more-btn';
        loadMoreBtn.textContent = '加载更早的消息';
        loadMoreBtn.onclick = () => {
            settings.displayCount += 50;
            saveCharacters();
            renderChatInterface();
        };
        messagesContainer.appendChild(loadMoreBtn);
    }
    
    const messagesToRender = chat.chatHistory.slice(-displayCount);

    let lastTimestamp = 0;
    messagesToRender.forEach((msg) => { 
        if (!msg.timestamp) return;

        if (msg.type === 'context') {
            const contextEl = document.createElement('div');
            contextEl.className = 'context-message';
            contextEl.innerHTML = `<strong>[今日信息]</strong> ${msg.payload.text}`;
            messagesContainer.appendChild(contextEl);
            lastTimestamp = 0;
            return;
        }

        const currentTimestamp = new Date(msg.timestamp).getTime();
        
        if (!lastTimestamp || currentTimestamp - lastTimestamp > 5 * 60 * 1000) {
            const timeLabel = document.createElement('div');
            timeLabel.className = 'message-time-label';
            timeLabel.textContent = formatTimestamp(currentTimestamp);
            messagesContainer.appendChild(timeLabel);
        }

        const msgEl = createMessageElement(msg, chat);
        messagesContainer.appendChild(msgEl);
        
        lastTimestamp = currentTimestamp;
    });
    
    setTimeout(() => {
        const newScrollHeight = messagesContainer.scrollHeight;
        if (isAtBottom || oldScrollHeight === 0) { 
            messagesContainer.scrollTop = newScrollHeight;
        } else {
             messagesContainer.scrollTop = oldScrollTop + (newScrollHeight - oldScrollHeight);
        }
    }, 0);
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const timeString = `${hours}:${minutes}`;

    if (date >= today) return timeString;
    if (date >= yesterday) return `昨天 ${timeString}`;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}年${month}月${day}日 ${timeString}`;
}

/**
 * 【核心重构】创建消息元素，支持单聊和群聊
 * @param {object} msg - 消息对象
 * @param {object} chat - 当前聊天对象 (可能是单聊角色或群聊)
 * @returns {HTMLElement} - 消息的DOM元素
 */
function createMessageElement(msg, chat) {
    const isGroup = chat.type === 'group';

    if (msg.recalled) {
        const recallEl = document.createElement('div');
        recallEl.className = 'recalled-message';
        let recaller = '';
        if(isGroup) {
            recaller = msg.role === 'user' ? '你' : (chat.members.find(m => m.originalCharId === msg.characterId)?.nameInGroup || '一位成员');
        } else {
            recaller = msg.role === 'user' ? '你' : chat.name;
        }
        recallEl.innerHTML = `<button data-message-id="${msg.id}">${recaller}撤回了一条消息</button>`;
        return recallEl;
    }
    
    const msgEl = document.createElement('div');
    msgEl.className = `message ${msg.role}`;
    msgEl.dataset.messageId = msg.id;

    const userPersona = isGroup ? chat.userPersonaForGroup : chat.userPersonaForChar;
    const userAvatar = userPersona.avatar || 'https://placehold.co/40x40/a2b9d1/3c4f61?text=Me';
    
    let senderAvatar = '';
    let senderName = '';
    let senderTitle = '';

    if (msg.role === 'assistant') {
        if (isGroup) {
            const member = chat.members.find(m => m.originalCharId === msg.characterId);
            if (member) {
                senderAvatar = member.avatarInGroup || 'https://placehold.co/100x100/ffffff/89b0d6?text=?';
                senderName = member.nameInGroup;
                senderTitle = member.title;
            } else {
                senderAvatar = 'https://placehold.co/100x100/ffffff/89b0d6?text=X';
                senderName = '未知成员';
            }
        } else { // 单聊
            senderAvatar = chat.avatar || 'https://placehold.co/100x100/ffffff/89b0d6?text=?';
        }
    }
    
    let quoteHTML = '';
    if (msg.quote) {
        let quotedAuthorName = '未知';
        if (isGroup) {
            quotedAuthorName = msg.quote.role === 'user' ? (userPersona.name || '你') : (chat.members.find(m => m.originalCharId === msg.quote.characterId)?.nameInGroup || '成员');
        } else {
            quotedAuthorName = msg.quote.role === 'user' ? (userPersona.name || '你') : chat.name;
        }
        quoteHTML = `<div class="quoted-content"><div class="author">${quotedAuthorName}</div><div class="content">${msg.quote.content}</div></div>`;
    }

    const editedTag = msg.edited ? '<span class="edited-tag">(已编辑)</span>' : '';
    const multiSelectCheckboxHTML = `<div class="multi-select-checkbox hidden" data-message-id="${msg.id}"></div>`;

    let contentHTML = '';
    let bubbleClass = 'bubble';
    const type = msg.type || 'text';
    const payload = msg.payload || {};

    switch (type) {
        case 'text':
            contentHTML = msg.content.replace(/\n/g, '<br>');
            break;
        case 'sticker':
            bubbleClass += ' sticker-bubble';
            contentHTML = `<img src="${payload.url}" alt="${payload.name}" title="${payload.name}">`;
            break;
        case 'voice':
            bubbleClass += ' voice-bubble';
            const voiceTextId = `voice-text-${msg.id}`;
            contentHTML = `
                <svg class="voice-icon" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2h2v2a5 5 0 0 0 10 0v-2z"></path></svg>
                <span class="voice-duration">${payload.duration}"</span>
            `;
            quoteHTML += `<div class="voice-text hidden" id="${voiceTextId}">${payload.text}</div>`;
            break;
        case 'transfer':
            bubbleClass += ' transfer-bubble' + (payload.status === 'accepted' ? ' accepted' : '');
            if (payload.status === 'pending') {
                contentHTML = `<div class="transfer-content"><img class="transfer-icon" src="https://img.icons8.com/fluency/96/ffffff/initiate-money-transfer.png" alt="transfer"><div class="transfer-details"><div class="transfer-amount">￥${payload.amount}</div>${payload.remark ? `<div class="transfer-remark">${payload.remark}</div>` : `<div class="transfer-remark">转账给你</div>`}</div></div><div class="transfer-footer">微信转账</div>`;
            } else {
                 contentHTML = `<div class="transfer-content"><img class="transfer-icon" src="https://img.icons8.com/fluency/96/ffffff/initiate-money-transfer.png" alt="transfer"><div class="transfer-details"><div class="transfer-amount">已收款</div><div class="transfer-remark">￥${payload.amount}</div></div></div><div class="transfer-footer">微信转账</div>`;
            }
            break;
        case 'image':
            bubbleClass += ' image-bubble';
            msgEl.dataset.imageDescription = payload.description; 
            break;
        case 'gift':
            const isGiftAccepted = payload.status === 'accepted';
            bubbleClass += ' gift-bubble' + (isGiftAccepted ? ' accepted' : '');
            contentHTML = `<span class="gift-icon">🎁</span><div class="gift-details"><div class="gift-name">${payload.name}</div><div class="gift-status">${isGiftAccepted ? '对方已收下' : '等待对方查收'}</div></div>`;
            break;
        case 'card':
            bubbleClass += ' card-bubble';
            contentHTML = `<div class="card-content"><img src="${payload.avatar}" class="card-avatar" alt="avatar"><div class="card-info"><div class="card-name">${payload.name}</div></div></div><div class="card-footer">个人名片</div>`;
            break;
        case 'link':
            bubbleClass += ' link-bubble';
            contentHTML = `<div class="link-details"><div class="link-title">${payload.title}</div>${payload.description ? `<div class="link-description">${payload.description}</div>` : ''}</div>${payload.imageUrl ? `<div class="link-image" style="background-image: url('${payload.imageUrl}')"></div>` : ''}`;
            break;
        case 'location':
            bubbleClass += ' location-bubble';
            contentHTML = `<div class="location-name">${payload.name}</div><div class="location-icon">📍 位置</div>`;
            break;
        case 'order':
             bubbleClass += ' order-bubble';
             let orderActionsOrStatus = '';
             if (payload.status === 'pending' && msg.role === 'user') {
                orderActionsOrStatus = `<div class="order-status pending">等待对方支付...</div>`;
             } else if (payload.status === 'pending' && msg.role === 'assistant') {
                orderActionsOrStatus = `<div class="order-actions"><button class="order-btn cancel">拒绝</button><button class="order-btn pay">立即支付</button></div>`;
             } else if (payload.status === 'paid') {
                orderActionsOrStatus = `<div class="order-status paid">已支付，等待送达...</div>`;
             } else if (payload.status === 'delivered') {
                orderActionsOrStatus = `<div class="order-status">外卖已送达</div>`;
             }
             contentHTML = `<div class="order-header"><span class="order-title">外卖订单</span><span class="order-price">¥ ${payload.price}</span></div><div class="order-item-list">${payload.item}</div>${orderActionsOrStatus}`;
            break;
    }
    
    if (msg.role === 'user') {
        msgEl.innerHTML = `
            ${multiSelectCheckboxHTML}
            <div class="message-content-wrapper">
                ${quoteHTML}
                <div class="${bubbleClass}">${contentHTML}${editedTag}</div>
            </div>
            <img src="${userAvatar}" alt="avatar" class="avatar">`;
        msgEl.classList.add('user-align');
    } else {
        const nameAndTitleHTML = isGroup ? `
            <div class="group-member-name">
                ${senderTitle ? `<span class="group-member-title">${senderTitle}</span>` : ''}
                ${senderName}
            </div>` : '';
        
        msgEl.innerHTML = `
            ${msg.thought ? `<div id="thought-${msg.id}" class="thought-popover hidden"><div class="thought-popover-content">${msg.thought}</div></div>` : ''}
            ${multiSelectCheckboxHTML}
            <img src="${senderAvatar}" alt="avatar" class="avatar">
            <div class="message-content-wrapper">
                ${nameAndTitleHTML}
                ${quoteHTML}
                <div class="${bubbleClass}">${contentHTML}${editedTag}</div>
            </div>`;
    }
    
    if (msg.role === 'assistant' && msg.thought) {
        const avatar = msgEl.querySelector('.avatar');
        if (avatar) {
            avatar.classList.add('thought-avatar');
            avatar.addEventListener('click', (e) => {
                e.stopPropagation(); 
                const thoughtPopover = document.getElementById(`thought-${msg.id}`);
                if (!thoughtPopover) return;
                const isCurrentlyHidden = thoughtPopover.classList.contains('hidden');
                document.querySelectorAll('.thought-popover').forEach(pop => pop.classList.add('hidden'));
                if (isCurrentlyHidden) thoughtPopover.classList.remove('hidden');
            });
        }
    }
    
    const bubble = msgEl.querySelector('.bubble');
    if (bubble) {
        if (type === 'voice') bubble.addEventListener('click', () => document.getElementById(`voice-text-${msg.id}`).classList.toggle('hidden'));
        if (type === 'image') bubble.addEventListener('click', () => { if (msgEl.dataset.imageDescription) alert(`图片描述：\n\n${msgEl.dataset.imageDescription}`); });
        if (type === 'transfer' && payload.status === 'pending') bubble.addEventListener('click', () => { if(confirm('要接收这笔转账吗？')) { msg.payload.status = 'accepted'; saveCharacters(); renderChatInterface(); } });
        if (type === 'gift' && payload.status === 'pending') bubble.addEventListener('click', () => { if(confirm(`要收下这个礼物：“${payload.name}”吗？`)) { msg.payload.status = 'accepted'; saveCharacters(); renderChatInterface(); } });
        if (type === 'order' && payload.status === 'pending' && msg.role === 'assistant') {
            bubble.querySelector('.order-btn.pay').addEventListener('click', (e) => {
                e.stopPropagation(); msg.payload.status = 'paid';
                const deliveryTime = (10 + Math.random() * 20) * 1000;
                setTimeout(() => { const currentMsg = chat.chatHistory.find(m => m.id === msg.id); if(currentMsg && currentMsg.payload.status === 'paid') { currentMsg.payload.status = 'delivered'; saveCharacters(); renderChatInterface(); } }, deliveryTime);
                saveCharacters(); renderChatInterface();
            });
            bubble.querySelector('.order-btn.cancel').addEventListener('click', (e) => { e.stopPropagation(); alert('已拒绝支付'); });
        }
    }
    
    return msgEl;
}

function applyChatStyles(chatId, tempSettings = null) {
    let settings;
    if (tempSettings) {
        settings = tempSettings;
    } else {
        const chat = chatId ? characters.find(c => c.id === chatId) : null;
        if (!chat) {
            document.getElementById('chat-interface-screen').style.backgroundImage = '';
            document.getElementById('dynamic-chat-styles').innerHTML = '';
            return;
        };
        settings = chat.type === 'group' ? chat.groupSettings : chat.chatSettings;
        if (!settings) { // 如果连设置对象都没有，则清空样式
             document.getElementById('chat-interface-screen').style.backgroundImage = '';
             document.getElementById('dynamic-chat-styles').innerHTML = '';
             return;
        };
    }
    
    const bs = settings.bubbleStyles;
    if(!bs) return;
    
    const styleTag = document.getElementById('dynamic-chat-styles');
    if (!styleTag) return;

    const chatScreen = document.getElementById('chat-interface-screen');
    chatScreen.style.backgroundImage = settings.chatBackground ? `url('${settings.chatBackground}')` : '';

    // 群聊的bubbleStyles是离线美化格式
    if (bs.bubbleColor) { 
        styleTag.innerHTML = `
            #chat-interface-screen .message.user .bubble { background-color: ${bs.user.bubbleColor}; color: ${bs.user.textColor}; }
            #chat-interface-screen .message.assistant .bubble { background-color: ${bs.char.bubbleColor}; color: ${bs.char.textColor}; }
            ${bs.customCSS || ''}
        `;
    } 
    // 单聊是HSL格式
    else if (typeof bs.userHue !== 'undefined') {
        const cssString = `
            :root {
                --bubble-scale: ${bs.scale / 100};
                --bubble-main-radius: ${bs.mainRadius}px;
                --bubble-corner-radius: ${bs.cornerRadius}px;
                --bubble-font-size: ${bs.fontSize}px;
                --bubble-shadow: 0 ${bs.shadow * 0.5}px ${bs.shadow * 1.5}px rgba(0, 0, 0, ${bs.shadow * 0.02});
                --user-bubble-bg: hsl(${bs.userHue}, ${bs.userSaturation}%, ${bs.userLightness}%);
                --char-bubble-bg: hsl(${bs.charHue}, ${bs.charSaturation}%, ${bs.charLightness}%);
            }
            ${bs.customCSS}
        `;
        styleTag.innerHTML = cssString;
    }
}
