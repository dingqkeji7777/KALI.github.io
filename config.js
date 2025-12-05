// 配置管理模块
const Config = {
    // 默认配置
    defaultConfig: {
        enabled: true,
        selfRoomMode: true,
        disguiseRate: 0.01,
        goodHandProbability: 0.999,
        jokerProbability: 0.99,
        consecutiveLimit: 15,
        riskLevel: 'ultimate',
        superMode: false,
        ultimateMode: false,
        serverConnection: 0.55, // 服务器连接默认55%
        apiConnection: 0.45,    // API连接默认45%
        jsInjection: 0
    },
    
    // 配置存储键名
    storageKey: 'babp_game_helper_config',
    
    // 当前配置
    currentConfig: {},
    
    // 加载配置
    load: function() {
        try {
            const savedConfig = localStorage.getItem(this.storageKey);
            if (savedConfig) {
                this.currentConfig = JSON.parse(savedConfig);
            } else {
                this.currentConfig = { ...this.defaultConfig };
                this.save();
            }
        } catch (e) {
            console.error('加载配置失败:', e);
            this.currentConfig = { ...this.defaultConfig };
            this.notifyError('加载配置失败，已使用默认配置');
        }
    },
    
    // 保存配置
    save: function() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.currentConfig));
        } catch (e) {
            console.error('保存配置失败:', e);
            this.notifyError('保存配置失败，请检查浏览器存储权限');
        }
    },
    
    // 通知错误
    notifyError: function(message) {
        // 使用Utils模块显示通知
        Utils.showNotification(message, 'error');
    },
    
    // 获取配置项
    get: function(key) {
        return this.currentConfig[key] !== undefined ? 
            this.currentConfig[key] : 
            this.defaultConfig[key];
    },
    
    // 设置配置项
    set: function(key, value) {
        this.currentConfig[key] = value;
        this.save();
        this.notifyChange(key, value);
    },
    
    // 批量设置配置
    setMultiple: function(configObj) {
        Object.assign(this.currentConfig, configObj);
        this.save();
        this.notifyChange('multiple', configObj);
    },
    
    // 重置配置
    reset: function() {
        this.currentConfig = { ...this.defaultConfig };
        this.save();
        this.notifyChange('reset', this.currentConfig);
    },
    
    // 获取完整配置
    getAll: function() {
        return { ...this.currentConfig };
    },
    
    // 配置变更监听器
    listeners: [],
    
    // 添加配置变更监听器
    addChangeListener: function(listener) {
        this.listeners.push(listener);
    },
    
    // 移除配置变更监听器
    removeChangeListener: function(listener) {
        this.listeners = this.listeners.filter(l => l !== listener);
    },
    
    // 通知配置变更
    notifyChange: function(key, value) {
        this.listeners.forEach(listener => {
            try {
                listener(key, value);
            } catch (e) {
                console.error('配置变更监听器执行失败:', e);
            }
        });
    },
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Config;
}