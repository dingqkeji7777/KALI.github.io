// 微信应用管理模块
const Wechat = {
    // 已知微信应用包名列表
    wechatPackageNames: [
        'com.tencent.mm', // 微信主应用
        'com.tencent.mm.lite', // 微信极速版
        'com.tencent.mm.work', // 企业微信
        'com.tencent.mm.hd', // 微信HD
        'com.tencent.mm.webview' // 微信WebView
    ],
    
    // 存储键名
    storageKey: 'babp_game_helper_wechat_app',
    
    // 当前选择的微信应用
    selectedWechatApp: null,
    
    // 初始化
    init: function() {
        this.load();
    },
    
    // 加载选择的微信应用
    load: function() {
        try {
            const savedWechatApp = localStorage.getItem(this.storageKey);
            if (savedWechatApp) {
                this.selectedWechatApp = JSON.parse(savedWechatApp);
            }
        } catch (e) {
            console.error('加载选择的微信应用失败:', e);
        }
    },
    
    // 保存选择的微信应用
    save: function() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.selectedWechatApp));
        } catch (e) {
            console.error('保存选择的微信应用失败:', e);
        }
    },
    
    // 设置选择的微信应用
    setSelected: function(app) {
        this.selectedWechatApp = app;
        this.save();
        this.notifyChange('select', app);
    },
    
    // 获取选择的微信应用
    getSelected: function() {
        return this.selectedWechatApp;
    },
    
    // 清除选择的微信应用
    clearSelected: function() {
        this.selectedWechatApp = null;
        this.save();
        this.notifyChange('clear', null);
    },
    
    // 检测设备上安装的微信应用
    detectInstalledWechatApps: function() {
        // 这里模拟检测逻辑，实际应用中可能需要调用设备API
        // 返回模拟的已安装微信应用列表
        return [
            { name: '微信', packageName: 'com.tencent.mm', version: '8.0.40', isDefault: true },
            { name: '企业微信', packageName: 'com.tencent.mm.work', version: '4.1.20', isDefault: false },
            { name: '微信极速版', packageName: 'com.tencent.mm.lite', version: '2.0.10', isDefault: false }
        ];
    },
    
    // 检测应用是否为微信应用
    isWechatApp: function(packageName) {
        return this.wechatPackageNames.includes(packageName);
    },
    
    // 获取微信应用列表
    getWechatPackageNames: function() {
        return [...this.wechatPackageNames];
    },
    
    // 搜索微信应用
    searchWechatApps: function(query) {
        const lowercaseQuery = query.toLowerCase();
        const installedApps = this.detectInstalledWechatApps();
        return installedApps.filter(app => 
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
                console.error('微信应用变更监听器执行失败:', e);
            }
        });
    }
};

// 初始化微信应用管理
Wechat.init();

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Wechat;
}