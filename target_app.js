// 目标应用管理模块
const TargetApp = {
    // 目标应用列表
    targetApps: [],
    
    // 存储键名
    storageKey: 'babp_game_helper_target_apps',
    
    // 初始化
    init: function() {
        this.load();
    },
    
    // 加载目标应用列表
    load: function() {
        try {
            const savedApps = localStorage.getItem(this.storageKey);
            if (savedApps) {
                this.targetApps = JSON.parse(savedApps);
            }
        } catch (e) {
            console.error('加载目标应用列表失败:', e);
            this.targetApps = [];
        }
    },
    
    // 保存目标应用列表
    save: function() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.targetApps));
        } catch (e) {
            console.error('保存目标应用列表失败:', e);
        }
    },
    
    // 添加目标应用
    add: function(app) {
        // 检查是否已存在
        const exists = this.targetApps.some(targetApp => targetApp.packageName === app.packageName);
        if (!exists) {
            this.targetApps.push(app);
            this.save();
            this.notifyChange('add', app);
            return true;
        }
        return false;
    },
    
    // 删除目标应用
    remove: function(packageName) {
        const initialLength = this.targetApps.length;
        this.targetApps = this.targetApps.filter(app => app.packageName !== packageName);
        
        if (this.targetApps.length < initialLength) {
            this.save();
            this.notifyChange('remove', packageName);
            return true;
        }
        return false;
    },
    
    // 获取所有目标应用
    getAll: function() {
        return [...this.targetApps];
    },
    
    // 清空目标应用列表
    clear: function() {
        this.targetApps = [];
        this.save();
        this.notifyChange('clear', []);
    },
    
    // 检查应用是否为目标应用
    isTargetApp: function(packageName) {
        // 如果没有设置目标应用，默认对所有应用生效
        if (this.targetApps.length === 0) {
            return true;
        }
        
        return this.targetApps.some(app => app.packageName === packageName);
    },
    
    // 设置默认目标应用
    setDefault: function(packageName) {
        // 移除所有默认标记
        this.targetApps.forEach(app => {
            app.isDefault = false;
        });
        
        // 设置新的默认应用
        const app = this.targetApps.find(app => app.packageName === packageName);
        if (app) {
            app.isDefault = true;
            this.save();
            this.notifyChange('setDefault', app);
            return true;
        }
        return false;
    },
    
    // 获取默认目标应用
    getDefault: function() {
        return this.targetApps.find(app => app.isDefault) || null;
    },
    
    // 搜索应用
    search: function(query) {
        const lowercaseQuery = query.toLowerCase();
        return this.targetApps.filter(app => 
            app.name.toLowerCase().includes(lowercaseQuery) || 
            app.packageName.toLowerCase().includes(lowercaseQuery)
        );
    },
    
    // 应用变更监听器
    listeners: [],
    
    // 添加应用变更监听器
    addChangeListener: function(listener) {
        this.listeners.push(listener);
    },
    
    // 移除应用变更监听器
    removeChangeListener: function(listener) {
        this.listeners = this.listeners.filter(l => l !== listener);
    },
    
    // 通知应用变更
    notifyChange: function(action, data) {
        this.listeners.forEach(listener => {
            try {
                listener(action, data);
            } catch (e) {
                console.error('应用变更监听器执行失败:', e);
            }
        });
    }
};

// 初始化目标应用管理
TargetApp.init();

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TargetApp;
}