// 注入配置模块
const InjectionConfig = {
    // 注入状态常量
    STATUS: {
        IDLE: 'idle',
        INJECTING: 'injecting',
        SUCCESS: 'success',
        FAILED: 'failed'
    },
    
    // 注入配置状态
    config: {
        injectionEnabled: false,
        timeout: 5000,
        retryCount: 3
    },
    
    // 注入状态
    status: null,
    progress: 0,
    isLocked: false,
    error: null,
    listeners: [],
    
    // 初始化注入配置模块
    init: function() {
        this.status = this.STATUS.IDLE;
        this.progress = 0;
        this.isLocked = false;
        this.error = null;
        this.listeners = [];
        console.log('注入配置模块已初始化');
    },
    
    // 获取注入状态
    getStatus: function() {
        return this.status;
    },
    
    // 获取注入进度
    getProgress: function() {
        return this.progress;
    },
    
    // 检查注入是否已锁定
    isLockedCheck: function() {
        return this.isLocked;
    },
    
    // 获取错误信息
    getError: function() {
        return this.error;
    },
    
    // 注入成功操作
    injectSuccess: function() {
        if (this.isLocked) {
            return { success: false, message: '注入操作正在进行中，请稍后再试' };
        }
        
        this.setStatus(this.STATUS.INJECTING);
        this.isLocked = true;
        this.error = null;
        
        // 模拟注入过程
        this.simulateInjectionProgress();
        
        // 模拟延迟后成功
        setTimeout(() => {
            this.setStatus(this.STATUS.SUCCESS);
            this.isLocked = false;
            this.notifyListeners('status', this.status);
        }, 2000);
        
        return { success: true, message: 'JavaScript配置成功' };
    },
    
    // 关闭注入
    closeInjection: function() {
        if (this.isLocked) {
            return { success: false, message: '注入操作正在进行中，请稍后再试' };
        }
        
        this.setStatus(this.STATUS.INJECTING);
        this.isLocked = true;
        this.error = null;
        
        // 模拟关闭过程
        this.simulateInjectionProgress();
        
        // 模拟延迟后完成
        setTimeout(() => {
            this.setStatus(this.STATUS.IDLE);
            this.isLocked = false;
            this.notifyListeners('status', this.status);
        }, 1500);
        
        return { success: true, message: '配置重置' };
    },
    
    // 重置注入状态
    reset: function() {
        this.init();
        this.notifyListeners('reset', null);
        return { success: true, message: '配置重置' };
    },
    
    // 模拟注入进度
    simulateInjectionProgress: function() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            this.setProgress(progress);
            
            if (progress >= 100) {
                clearInterval(interval);
            }
        }, 150);
    },
    
    // 设置注入状态
    setStatus: function(status) {
        this.status = status;
        this.notifyListeners('status', status);
    },
    
    // 设置注入进度
    setProgress: function(progress) {
        this.progress = Math.min(Math.max(progress, 0), 100);
        this.notifyListeners('progress', this.progress);
    },
    
    // 添加状态监听器
    addChangeListener: function(callback) {
        if (typeof callback === 'function') {
            this.listeners.push(callback);
        }
    },
    
    // 移除状态监听器
    removeChangeListener: function(callback) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    },
    
    // 通知所有监听器
    notifyListeners: function(event, data) {
        this.listeners.forEach(listener => {
            try {
                listener(event, data);
            } catch (error) {
                console.error('监听器执行错误:', error);
            }
        });
    }
};

// 导出模块（如果支持）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InjectionConfig;
}