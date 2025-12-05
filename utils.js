// 公共工具模块
const Utils = {
    // 显示通知
    showNotification: function(message, type = 'success') {
        try {
            // 尝试获取通知元素
            let notification = document.getElementById('notification');
            
            // 如果通知元素不存在，创建一个
            if (!notification) {
                notification = document.createElement('div');
                notification.id = 'notification';
                notification.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 10px 20px;
                    border-radius: 5px;
                    color: white;
                    font-weight: bold;
                    z-index: 1000;
                    transition: all 0.3s ease;
                    opacity: 0;
                    transform: translateY(-20px);
                `;
                document.body.appendChild(notification);
            }
            
            // 设置通知样式和内容
            notification.textContent = message;
            if (type === 'success') {
                notification.style.backgroundColor = '#27ae60';
            } else if (type === 'error') {
                notification.style.backgroundColor = '#e74c3c';
            } else if (type === 'info') {
                notification.style.backgroundColor = '#3498db';
            }
            
            // 显示通知
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
            
            // 3秒后自动隐藏
            setTimeout(() => {
                notification.style.opacity = '0';
                notification.style.transform = 'translateY(-20px)';
            }, 3000);
        } catch (error) {
            console.error('显示通知失败:', error);
        }
    },
    
    // 显示加载状态
    showLoading: function() {
        try {
            const loading = document.getElementById('loading');
            if (loading) {
                loading.style.display = 'block';
            }
        } catch (error) {
            console.error('显示加载状态失败:', error);
        }
    },
    
    // 隐藏加载状态
    hideLoading: function() {
        try {
            const loading = document.getElementById('loading');
            if (loading) {
                loading.style.display = 'none';
            }
        } catch (error) {
            console.error('隐藏加载状态失败:', error);
        }
    },
    
    // 格式化百分比
    formatPercentage: function(value, decimalPlaces = 1) {
        return (value * 100).toFixed(decimalPlaces) + '%';
    },
    
    // 深拷贝对象
    deepClone: function(obj) {
        try {
            return JSON.parse(JSON.stringify(obj));
        } catch (error) {
            console.error('深拷贝对象失败:', error);
            return obj;
        }
    },
    
    // 验证配置
    validateConfig: function(config) {
        const validKeys = [
            'enabled', 'selfRoomMode', 'disguiseRate', 'goodHandProbability',
            'jokerProbability', 'consecutiveLimit', 'riskLevel', 'superMode',
            'ultimateMode', 'serverConnection', 'apiConnection', 'jsInjection'
        ];
        
        // 过滤无效键
        const validatedConfig = {};
        for (const key in config) {
            if (validKeys.includes(key)) {
                validatedConfig[key] = config[key];
            }
        }
        
        return validatedConfig;
    },
    
    // 获取当前时间戳
    getTimestamp: function() {
        return Date.now();
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}