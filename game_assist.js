// 游戏辅助核心算法模块
const GameAssist = {
    // 好牌概率序列
    sequences: {
        ultimate: [0.9999, 0.9998, 0.9997, 0.9996, 0.9995, 0.9994, 0.9993, 0.9992],
        extreme: [0.99, 0.98, 0.97, 0.995, 0.96, 0.992, 0.985, 0.975],
        high: [0.95, 0.98, 0.97, 0.96, 0.99, 0.94, 0.93, 0.92],
        normal: [0.85, 0.88, 0.87, 0.86, 0.89, 0.84, 0.83, 0.82],
        low: [0.75, 0.78, 0.77, 0.76, 0.79, 0.74, 0.73, 0.72]
    },
    
    // 超级模式序列
    superModeSequence: [0.999, 0.998, 0.997, 0.996, 0.995, 0.994, 0.993, 0.992],
    
    // 终极模式序列
    ultimateModeSequence: [0.99999, 0.99998, 0.99997, 0.99996, 0.99995, 0.99994, 0.99993, 0.99992],
    
    // 中性序列（用于伪装）
    neutralSequence: [0.45, 0.55, 0.52, 0.48, 0.58, 0.42, 0.5, 0.6],
    
    // 原始Math.random函数
    originalRandom: Math.random,
    
    // 初始化游戏辅助
    init: function() {
        // 重写Math.random函数
        this.overrideRandom();
        // 显示初始化成功提示
        Utils.showNotification('游戏辅助系统已初始化', 'info');
    },
    
    // 重写Math.random函数
    overrideRandom: function() {
        const self = this;
        
        Math.random = function() {
            // 更新总调用次数
            StatusMonitor.update('totalCalls', StatusMonitor.get('totalCalls') + 1);
            
            // 获取配置
            const config = Config.getAll();
            
            // 如果辅助未启用，返回原始随机数
            if (!config.enabled) {
                const value = self.originalRandom();
                StatusMonitor.update('lastRandomValue', value);
                return value;
            }
            
            // 终极模式和超级模式下完全忽略伪装概率
            if (!config.ultimateMode && !config.superMode) {
                // 应用伪装概率
                if (self.originalRandom() < config.disguiseRate) {
                    const value = self.originalRandom();
                    StatusMonitor.update('lastRandomValue', value);
                    return value;
                }
            }
            
            // 获取当前序列
            const sequence = self.getCurrentSequence();
            
            // 循环使用序列
            let index = StatusMonitor.get('sequenceIndex');
            let value = sequence[index];
            index = (index + 1) % sequence.length;
            StatusMonitor.update('sequenceIndex', index);
            
            // 应用好牌基础概率调整
            if (config.ultimateMode) {
                // 终极模式下直接使用极限值
                value = 0.999 + (value - 0.999) * 0.1; // 在0.999-1.0之间微调
            } else if (config.superMode) {
                // 超级模式下直接使用接近1的值
                value = 0.99 + (value - 0.99) * 0.1; // 在0.99-1.0之间微调
            } else {
                // 调整权重，更偏向于高概率值
                value = value * config.goodHandProbability + 
                       (1 - config.goodHandProbability) * 0.8;
            }
            
            // 应用鬼牌增强
            value = self.applyJokerEnhancement(value);
            
            // 终极模式和超级模式下连续好牌不重置
            if (!config.ultimateMode && !config.superMode) {
                // 更新连续好牌计数
                if (value > 0.8) {
                    StatusMonitor.update('consecutiveGoodHands', StatusMonitor.get('consecutiveGoodHands') + 1);
                } else {
                    StatusMonitor.update('consecutiveGoodHands', 0);
                }
            }
            
            StatusMonitor.update('lastRandomValue', value);
            
            // 每30次调用发送状态更新
            if (StatusMonitor.get('totalCalls') % 30 === 0) {
                StatusMonitor.sendStateUpdate();
            }
            
            return value;
        };
    },
    
    // 获取当前应该使用的序列
    getCurrentSequence: function() {
        const config = Config.getAll();
        
        // 如果辅助未启用，返回中性序列
        if (!config.enabled) {
            return this.neutralSequence;
        }
        
        // 终极模式：完全忽略所有限制，返回极限胜率序列
        if (config.ultimateMode) {
            return this.ultimateModeSequence;
        }
        
        // 超级模式：忽略所有限制，始终返回最高胜率序列
        if (config.superMode) {
            return this.superModeSequence;
        }
        
        // 终极和极限模式下完全移除连续好牌限制
        if (config.riskLevel === 'ultimate') {
            return this.sequences.ultimate;
        }
        
        // 极限模式下放松连续好牌限制检查
        const effectiveLimit = config.riskLevel === 'extreme' ? 
            config.consecutiveLimit * 2 : // 提高到2倍
            config.consecutiveLimit;
            
        // 检查连续好牌限制
        if (StatusMonitor.get('consecutiveGoodHands') >= effectiveLimit) {
            // 在极限模式下，即使超过限制也使用稍微降低的好牌序列而非中性序列
            if (config.riskLevel === 'extreme' || config.riskLevel === 'high') {
                return this.sequences.high;
            }
            return this.neutralSequence;
        }
        
        // 根据风险等级选择序列
        return this.sequences[config.riskLevel] || this.sequences.normal;
    },
    
    // 应用鬼牌增强逻辑
    applyJokerEnhancement: function(value) {
        const config = Config.getAll();
        
        if (!config.jokerProbability) return value;
        
        // 终极模式下鬼牌概率极致化
        if (config.ultimateMode) {
            return Math.min(1, value * 2.0); // 增加到2倍效果
        }
        
        // 超级模式下鬼牌概率最大化
        if (config.superMode) {
            return Math.min(1, value * 1.5);
        }
        
        // 终极风险等级下，每2次调用就有机会增强鬼牌概率
        if (config.riskLevel === 'ultimate' && StatusMonitor.get('totalCalls') % 2 === 0) {
            return Math.min(1, value * (1 + config.jokerProbability * 0.5));
        }
        
        // 正常模式下，鬼牌概率按配置调整
        return value;
    },
    
    // 计算估算胜率
    calculateEstimatedWinRate: function() {
        const config = Config.getAll();
        let winRate = 0.5; // 基础胜率
        
        // 超级模式直接返回50%胜率
        if (config.superMode) {
            return 0.5; // 50%胜率
        }
        
        // 终极模式直接返回60%胜率
        if (config.ultimateMode) {
            return 0.6; // 60%胜率
        }
        
        // 好牌概率加成
        winRate += (config.goodHandProbability - 0.5) * 0.5;
        
        // 鬼牌增强加成
        winRate += config.jokerProbability * 0.1;
        
        // 伪装率减成
        winRate -= config.disguiseRate * 0.05;
        
        // 风险等级加成
        if (config.riskLevel === 'ultimate') winRate += 0.1;
        else if (config.riskLevel === 'extreme') winRate += 0.05;
        else if (config.riskLevel === 'high') winRate += 0.02;
        else if (config.riskLevel === 'normal') winRate += 0.01;
        else winRate -= 0.01;
        
        // 连续好牌限制加成
        winRate += (config.consecutiveLimit - 3) * 0.01;
        
        // 自建房加成
        if (config.selfRoomMode) winRate += 0.02;
        
        // 限制胜率范围
        return Math.min(0.6, Math.max(0.4, winRate));
    },
    
    // 一键配置最高胜率（50%）
    maxWinRateMode: function() {
        try {
            Config.setMultiple({
                goodHandProbability: 0.5,
                jokerProbability: 0.5,
                disguiseRate: 0.2,
                consecutiveLimit: 3,
                riskLevel: 'high',
                superMode: true,
                ultimateMode: false
            });
            
            // 更新UI
            this.updateUI();
            
            const message = '已激活最高胜率模式 - 胜率提升50%';
            this.showNotification(message);
            return message;
        } catch (error) {
            console.error('最高胜率模式激活失败:', error);
            this.showNotification('最高胜率模式激活失败，请重试', 'error');
            return '最高胜率模式激活失败';
        }
    },
    
    // 一键配置终极胜率（60%）
    ultimateWinRateMode: function() {
        try {
            Config.setMultiple({
                goodHandProbability: 0.6,
                jokerProbability: 0.6,
                disguiseRate: 0.15,
                consecutiveLimit: 3,
                riskLevel: 'ultimate',
                ultimateMode: true,
                superMode: false
            });
            
            // 更新UI
            this.updateUI();
            
            const message = '已激活终极胜率模式 - 胜率提升60%';
            this.showNotification(message);
            return message;
        } catch (error) {
            console.error('终极胜率模式激活失败:', error);
            this.showNotification('终极胜率模式激活失败，请重试', 'error');
            return '终极胜率模式激活失败';
        }
    },
    
    // 重置
    reset: function() {
        try {
            Config.reset();
            StatusMonitor.reset();
            
            // 更新UI
            this.updateUI();
            
            const message = '辅助系统状态已重置';
            this.showNotification(message);
            return message;
        } catch (error) {
            console.error('重置失败:', error);
            this.showNotification('重置失败，请重试', 'error');
            return '重置失败';
        }
    },
    
    // 更新UI
    updateUI: function() {
        try {
            // 获取当前配置
            const config = Config.getAll();
            
            // 更新模式选择
            document.getElementById('selfRoomMode').checked = config.selfRoomMode;
            document.getElementById('superMode').checked = config.superMode;
            document.getElementById('ultimateMode').checked = config.ultimateMode;
            document.getElementById('riskLevel').value = config.riskLevel;
            
            // 更新配置参数
            document.getElementById('disguiseRate').value = config.disguiseRate;
            document.getElementById('disguiseRateValue').textContent = (config.disguiseRate * 100).toFixed(2) + '%';
            
            document.getElementById('goodHandProb').value = config.goodHandProbability;
            document.getElementById('goodHandProbValue').textContent = (config.goodHandProbability * 100).toFixed(1) + '%';
            
            document.getElementById('jokerProb').value = config.jokerProbability;
            document.getElementById('jokerProbValue').textContent = (config.jokerProbability * 100).toFixed(0) + '%';
            
            document.getElementById('consecutiveLimit').value = config.consecutiveLimit;
            document.getElementById('consecutiveLimitValue').textContent = config.consecutiveLimit;
            
            // 更新服务器连接等控制
            document.getElementById('serverConnection').value = config.serverConnection;
            document.getElementById('apiConnection').value = config.apiConnection;
            document.getElementById('jsInjection').value = config.jsInjection;
            
            console.log('UI更新完成');
        } catch (error) {
            console.error('UI更新失败:', error);
            this.showNotification('UI更新失败，请刷新页面重试', 'error');
        }
    },
    
    // 显示通知
    showNotification: function(message, type = 'success') {
        Utils.showNotification(message, type);
    },
    
    // 获取当前配置
    getConfig: function() {
        const config = Config.getAll();
        Utils.showNotification('配置获取成功', 'info');
        return config;
    },
    
    // 获取当前状态
    getStatus: function() {
        const status = StatusMonitor.getStatus();
        Utils.showNotification('状态获取成功', 'info');
        return status;
    }
};

// 初始化游戏辅助
GameAssist.init();

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameAssist;
}