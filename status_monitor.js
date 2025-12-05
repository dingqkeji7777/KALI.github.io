// 状态监控模块
const StatusMonitor = {
    // 状态数据
    state: {
        consecutiveGoodHands: 0, // 连续好牌计数
        totalCalls: 0,           // 总调用次数
        lastRandomValue: 0,      // 上次随机值
        isSelfRoom: false,       // 是否在自建房
        sequenceIndex: 0,        // 当前序列索引
        gameStarted: false,      // 游戏是否已开始
        connectionStatus: 'connected' // 与APP的连接状态
    },
    
    // 状态存储键名
    storageKey: 'babp_game_helper_state',
    
    // 初始化状态
    init: function() {
        this.load();
    },
    
    // 加载状态
    load: function() {
        try {
            const savedState = localStorage.getItem(this.storageKey);
            if (savedState) {
                this.state = JSON.parse(savedState);
            }
        } catch (e) {
            console.error('加载状态失败:', e);
            this.notifyError('加载状态失败，已重置状态');
        }
    },
    
    // 保存状态
    save: function() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.state));
        } catch (e) {
            console.error('保存状态失败:', e);
            this.notifyError('保存状态失败，请检查浏览器存储权限');
        }
    },
    
    // 通知错误
    notifyError: function(message) {
        // 使用Utils模块显示通知
        Utils.showNotification(message, 'error');
    },
    
    // 更新状态
    update: function(key, value) {
        this.state[key] = value;
        this.save();
        this.notifyChange(key, value);
    },
    
    // 批量更新状态
    updateMultiple: function(stateObj) {
        Object.assign(this.state, stateObj);
        this.save();
        this.notifyChange('multiple', stateObj);
    },
    
    // 获取状态
    getStatus: function() {
        return { ...this.state };
    },
    
    // 获取特定状态项
    get: function(key) {
        return this.state[key];
    },
    
    // 重置状态
    reset: function() {
        this.state = {
            consecutiveGoodHands: 0,
            totalCalls: 0,
            lastRandomValue: 0,
            isSelfRoom: false,
            sequenceIndex: 0,
            gameStarted: false,
            connectionStatus: 'connected'
        };
        this.save();
        this.notifyChange('reset', this.state);
    },
    
    // 状态变更监听器
    listeners: [],
    
    // 添加状态变更监听器
    addChangeListener: function(listener) {
        this.listeners.push(listener);
    },
    
    // 移除状态变更监听器
    removeChangeListener: function(listener) {
        this.listeners = this.listeners.filter(l => l !== listener);
    },
    
    // 通知状态变更
    notifyChange: function(key, value) {
        this.listeners.forEach(listener => {
            try {
                listener(key, value);
            } catch (e) {
                console.error('状态变更监听器执行失败:', e);
            }
        });
    },
    
    // 发送状态更新
    sendStateUpdate: function() {
        try {
            // 这里可以实现与APP的通信逻辑
            // 例如通过WebSocket或其他方式发送状态更新
            console.log('发送状态更新:', this.state);
        } catch (e) {
            console.error('发送状态更新失败:', e);
        }
    }
};

// 初始化状态监控
StatusMonitor.init();

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StatusMonitor;
}