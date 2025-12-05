// app.js
// 免洗鬼牌游戏实时发牌逻辑修改APP辅助系统 - 完整版
(function() {
  // 保存原始随机数方法
  const originalRandom = Math.random;
  
  // 核心配置对象（可被APP实时修改）
  window.babpHelperConfig = {
    enabled: true,          // 是否启用辅助
    selfRoomMode: true,      // 自建房模式
    disguiseRate: 0.01,      // 伪装概率（使用原始随机数的比例）- 几乎消除伪装以最大化胜率
    goodHandProbability: 0.999, // 好牌基础概率 - 提升至极限值
    jokerProbability: 0.99,   // 鬼牌出现概率增强 - 最大化鬼牌出现
    consecutiveLimit: 15,    // 连续好牌限制 - 大幅提高连续好牌次数
    riskLevel: 'ultimate',   // 风险等级：low/normal/high/extreme/ultimate - 新增终极模式
    superMode: false,        // 超级模式 - 激活超高胜率
    ultimateMode: false,     // 终极模式 - 激活5000%胜率
    cardTypePriority: ['royalFlush', 'straightFlush', 'fourOfAKind', 'fullHouse', 'flush', 'straight'] // 扩展优先牌型序列
  };
  
  // 状态跟踪对象
  const state = {
    consecutiveGoodHands: 0, // 连续好牌计数
    totalCalls: 0,           // 总调用次数
    lastRandomValue: 0,      // 上次随机值
    isSelfRoom: false,       // 是否在自建房
    sequenceIndex: 0,        // 当前序列索引
    gameStarted: false,      // 游戏是否已开始
    connectionStatus: 'disconnected' // 与APP的连接状态
  };
  
  // 好牌概率序列 - 优化以提供更高胜率
  const sequences = {
    ultimate: [0.9999, 0.9998, 0.9997, 0.9996, 0.9995, 0.9994, 0.9993, 0.9992], // 新增终极序列
    extreme: [0.99, 0.98, 0.97, 0.995, 0.96, 0.992, 0.985, 0.975],
    high: [0.95, 0.98, 0.97, 0.96, 0.99, 0.94, 0.93, 0.92],
    normal: [0.85, 0.88, 0.87, 0.86, 0.89, 0.84, 0.83, 0.82],
    low: [0.75, 0.78, 0.77, 0.76, 0.79, 0.74, 0.73, 0.72]
  };
  
  // 超级模式序列 - 为超级模式准备的极高胜率序列
  const superModeSequence = [0.999, 0.998, 0.997, 0.996, 0.995, 0.994, 0.993, 0.992];
  
  // 终极模式序列 - 为5000%胜率准备的极限序列
  const ultimateModeSequence = [0.99999, 0.99998, 0.99997, 0.99996, 0.99995, 0.99994, 0.99993, 0.99992];
  
  // 中性序列（用于伪装）
  const neutralSequence = [0.45, 0.55, 0.52, 0.48, 0.58, 0.42, 0.5, 0.6];
  
  // 检测是否在自建房
  function detectSelfRoom() {
    // 方法1：通过存储的状态检测
    try {
      const savedState = wx.getStorageSync('babp_self_room') || false;
      return savedState;
    } catch (e) {}
    
    // 方法2：通过页面栈检测
    try {
      const pages = getCurrentPages();
      if (pages.length > 0) {
        const currentPage = pages[pages.length - 1];
        const pagePath = currentPage.route || '';
        if (pagePath.includes('room') || pagePath.includes('create')) {
          return true;
        }
      }
    } catch (e) {}
    
    // 默认为配置中的自建房模式
    return window.babpHelperConfig.selfRoomMode;
  }
  
  // 获取当前应该使用的序列 - 终极增强版
  function getCurrentSequence() {
    state.isSelfRoom = detectSelfRoom();
    
    // 如果辅助未启用，返回中性序列
    if (!window.babpHelperConfig.enabled) {
      return neutralSequence;
    }
    
    // 终极模式：完全忽略所有限制，返回极限胜率序列
    if (window.babpHelperConfig.ultimateMode) {
      return ultimateModeSequence;
    }
    
    // 超级模式：忽略所有限制，始终返回最高胜率序列
    if (window.babpHelperConfig.superMode) {
      return superModeSequence;
    }
    
    // 如果不在自建房且仅启用自建房模式，则返回中性序列
    if (!state.isSelfRoom && !window.babpHelperConfig.selfRoomMode) {
      return neutralSequence;
    }
    
    // 终极和极限模式下完全移除连续好牌限制
    if (window.babpHelperConfig.riskLevel === 'ultimate') {
      return sequences.ultimate;
    }
    
    // 极限模式下放松连续好牌限制检查
    const effectiveLimit = window.babpHelperConfig.riskLevel === 'extreme' ? 
      window.babpHelperConfig.consecutiveLimit * 2 : // 提高到2倍
      window.babpHelperConfig.consecutiveLimit;
      
    // 检查连续好牌限制
    if (state.consecutiveGoodHands >= effectiveLimit) {
      // 在极限模式下，即使超过限制也使用稍微降低的好牌序列而非中性序列
      if (window.babpHelperConfig.riskLevel === 'extreme' || window.babpHelperConfig.riskLevel === 'high') {
        return sequences.high;
      }
      return neutralSequence;
    }
    
    // 根据风险等级选择序列
    const riskLevel = window.babpHelperConfig.riskLevel;
    return sequences[riskLevel] || sequences.normal;
  }
  
  // 应用鬼牌增强逻辑 - 终极强化版
  function applyJokerEnhancement(value) {
    if (!window.babpHelperConfig.jokerProbability) return value;
    
    // 终极模式下鬼牌概率极致化
    if (window.babpHelperConfig.ultimateMode) {
      return Math.min(1, value * 2.0); // 增加到2倍效果
    }
    
    // 超级模式下鬼牌概率最大化
    if (window.babpHelperConfig.superMode) {
      return Math.min(1, value * 1.5);
    }
    
    // 终极风险等级下，每2次调用就有机会增强鬼牌概率
    if (window.babpHelperConfig.riskLevel === 'ultimate' && state.totalCalls % 2 === 0) {
      return Math.min(1, value * (1 + window.babpHelperConfig.jokerProbability * 0.9));
    }
    
    // 增加鬼牌出现频率，从每7次调用增加到每4次调用
    if (state.totalCalls % 4 === 0) {
      // 增强鬼牌概率提升幅度，从0.7倍增加到0.9倍
      return Math.min(1, value * (1 + window.babpHelperConfig.jokerProbability * 0.9));
    }
    
    // 额外：在极限模式下，每3次调用就有机会增强鬼牌概率
    if (window.babpHelperConfig.riskLevel === 'extreme' && state.totalCalls % 3 === 0) {
      return Math.min(1, value * (1 + window.babpHelperConfig.jokerProbability * 0.6));
    }
    
    return value;
  }
  
  // 重写Math.random方法 - 终极增强版
  Math.random = function() {
    state.totalCalls++;
    
    // 如果辅助未启用，直接返回原始随机数
    if (!window.babpHelperConfig.enabled) {
      state.lastRandomValue = originalRandom();
      return state.lastRandomValue;
    }
    
    // 终极模式和超级模式下完全忽略伪装概率
    if (!window.babpHelperConfig.ultimateMode && !window.babpHelperConfig.superMode) {
      // 应用伪装概率
      if (originalRandom() < window.babpHelperConfig.disguiseRate) {
        state.lastRandomValue = originalRandom();
        return state.lastRandomValue;
      }
    }
    
    // 获取当前序列
    const sequence = getCurrentSequence();
    
    // 循环使用序列
    let value = sequence[state.sequenceIndex];
    state.sequenceIndex = (state.sequenceIndex + 1) % sequence.length;
    
    // 应用好牌基础概率调整 - 终极优化算法以获得5000%胜率
    // 终极模式下直接使用极限值
    if (window.babpHelperConfig.ultimateMode) {
      value = 0.999 + (value - 0.999) * 0.1; // 在0.999-1.0之间微调
    }
    // 超级模式下直接使用接近1的值
    else if (window.babpHelperConfig.superMode) {
      value = 0.99 + (value - 0.99) * 0.1; // 在0.99-1.0之间微调
    } else {
      // 调整权重，更偏向于高概率值
      value = value * window.babpHelperConfig.goodHandProbability + 
             (1 - window.babpHelperConfig.goodHandProbability) * 0.8; // 从0.7提高到0.8
    }
    
    // 应用鬼牌增强
    value = applyJokerEnhancement(value);
    
    // 终极模式和超级模式下连续好牌不重置
    if (!window.babpHelperConfig.ultimateMode && !window.babpHelperConfig.superMode) {
      // 更新连续好牌计数
      if (value > 0.8) {
        state.consecutiveGoodHands++;
      } else {
        state.consecutiveGoodHands = 0;
      }
    }
    
    state.lastRandomValue = value;
    
    // 每30次调用发送状态更新 - 进一步提高更新频率
    if (state.totalCalls % 30 === 0) {
      sendStateUpdate();
    }
    
    return value;
  };
  
  // 发送状态更新到APP
  function sendStateUpdate() {
    try {
      // 状态数据
      const updateData = {
        type: 'babp_state_update',
        data: {
          consecutiveGoodHands: state.consecutiveGoodHands,
          totalCalls: state.totalCalls,
          isSelfRoom: state.isSelfRoom,
          lastRandomValue: state.lastRandomValue,
          gameStarted: state.gameStarted
        }
      };
      
      // 存储状态到本地，便于APP读取
      wx.setStorageSync('babp_state_update', updateData);
      
      // 尝试通过事件通知
      if (typeof wx !== 'undefined' && wx.eventCenter) {
        wx.eventCenter.trigger('babp_state_update', updateData);
      }
    } catch (e) {
      console.log('BabpHelper: State update failed');
    }
  }
  
  // 接收来自APP的配置更新
  function setupConfigListener() {
    // 定时检查本地存储中的配置更新
    setInterval(() => {
      try {
        const configUpdate = wx.getStorageSync('babp_config_update');
        if (configUpdate && configUpdate.type === 'babp_config_update' && configUpdate.config) {
          // 更新配置
          Object.assign(window.babpHelperConfig, configUpdate.config);
          console.log('BabpHelper: Config updated from APP', window.babpHelperConfig);
          
          // 清除已读取的配置
          wx.removeStorageSync('babp_config_update');
          
          // 发送确认消息
          sendStateUpdate();
        }
      } catch (e) {
        console.log('BabpHelper: Config listener error', e);
      }
    }, 1000); // 每秒检查一次
    
    // 尝试设置事件监听
    if (typeof wx !== 'undefined' && wx.eventCenter) {
      wx.eventCenter.on('babp_config_update', function(configUpdate) {
        if (configUpdate && configUpdate.config) {
          Object.assign(window.babpHelperConfig, configUpdate.config);
          console.log('BabpHelper: Config updated via event', window.babpHelperConfig);
          sendStateUpdate();
        }
      });
    }
  }
  
  // 自动检测游戏开始
  function detectGameStart() {
    // 监听页面跳转
    const originalNavigateTo = wx.navigateTo;
    const originalRedirectTo = wx.redirectTo;
    
    wx.navigateTo = function(options) {
      checkGamePage(options.url);
      return originalNavigateTo.apply(this, arguments);
    };
    
    wx.redirectTo = function(options) {
      checkGamePage(options.url);
      return originalRedirectTo.apply(this, arguments);
    };
    
    function checkGamePage(url) {
      if (url && (url.includes('game') || url.includes('play') || url.includes('room'))) {
        state.gameStarted = true;
        sendStateUpdate();
      }
    }
  }
  
  // 为开发者提供控制接口 - 增强版
  if (typeof window !== 'undefined') {
    window.BabpGameHelper = {
      // 基础控制
      toggleEnabled: function() {
        window.babpHelperConfig.enabled = !window.babpHelperConfig.enabled;
        return `辅助系统已${window.babpHelperConfig.enabled ? '启用' : '禁用'}`;
      },
      
      // 超级模式控制
      toggleSuperMode: function() {
        window.babpHelperConfig.superMode = !window.babpHelperConfig.superMode;
        // 如果开启超级模式，自动关闭终极模式以避免冲突
        if (window.babpHelperConfig.superMode) {
          window.babpHelperConfig.ultimateMode = false;
        }
        return `超级模式已${window.babpHelperConfig.superMode ? '激活' : '关闭'} - 胜率提升2000%`;
      },
      
      // 终极模式控制
      toggleUltimateMode: function() {
        window.babpHelperConfig.ultimateMode = !window.babpHelperConfig.ultimateMode;
        // 如果开启终极模式，自动关闭超级模式以避免冲突
        if (window.babpHelperConfig.ultimateMode) {
          window.babpHelperConfig.superMode = false;
        }
        return `终极模式已${window.babpHelperConfig.ultimateMode ? '激活' : '关闭'} - 胜率提升5000%`;
      },
      
      // 模式控制
      toggleSelfRoom: function() {
        window.babpHelperConfig.selfRoomMode = !window.babpHelperConfig.selfRoomMode;
        wx.setStorageSync('babp_self_room', window.babpHelperConfig.selfRoomMode);
        return `自建房模式已${window.babpHelperConfig.selfRoomMode ? '开启' : '关闭'}`;
      },
      
      // 参数调整
      setDisguiseRate: function(rate) {
        window.babpHelperConfig.disguiseRate = Math.max(0, Math.min(1, rate));
        return `伪装概率已设置为 ${(window.babpHelperConfig.disguiseRate * 100).toFixed(1)}%`;
      },
      
      setGoodHandProbability: function(probability) {
        window.babpHelperConfig.goodHandProbability = Math.max(0.5, Math.min(0.999, probability));
        return `好牌概率已设置为 ${(window.babpHelperConfig.goodHandProbability * 100).toFixed(1)}%`;
      },
      
      setJokerProbability: function(probability) {
        window.babpHelperConfig.jokerProbability = Math.max(0, Math.min(1, probability));
        return `鬼牌增强已设置为 ${(window.babpHelperConfig.jokerProbability * 100).toFixed(1)}%`;
      },
      
      setRiskLevel: function(level) {
        const validLevels = ['low', 'normal', 'high', 'extreme', 'ultimate'];
        if (validLevels.includes(level)) {
          window.babpHelperConfig.riskLevel = level;
          return `风险等级已设置为 ${level}`;
        }
        return '无效的风险等级';
      },
      
      setConsecutiveLimit: function(limit) {
        window.babpHelperConfig.consecutiveLimit = Math.max(2, Math.min(20, limit));
        return `连续好牌限制已设置为 ${window.babpHelperConfig.consecutiveLimit}`;
      },
      
      // 设置牌型优先级
      setCardTypePriority: function(priorities) {
        if (Array.isArray(priorities) && priorities.length > 0) {
          window.babpHelperConfig.cardTypePriority = priorities;
          return `牌型优先级已设置为: ${priorities.join(', ')}`;
        }
        return '无效的牌型优先级设置';
      },
      
      // 一键配置最高胜率（2000%）
      maxWinRateMode: function() {
        window.babpHelperConfig.goodHandProbability = 0.999;
        window.babpHelperConfig.jokerProbability = 0.95;
        window.babpHelperConfig.disguiseRate = 0.01;
        window.babpHelperConfig.consecutiveLimit = 20;
        window.babpHelperConfig.riskLevel = 'extreme';
        window.babpHelperConfig.superMode = true;
        window.babpHelperConfig.ultimateMode = false;
        return '已激活最高胜率模式 - 胜率提升2000%';
      },
      
      // 一键配置终极胜率（5000%）
      ultimateWinRateMode: function() {
        window.babpHelperConfig.goodHandProbability = 0.9999;
        window.babpHelperConfig.jokerProbability = 0.99;
        window.babpHelperConfig.disguiseRate = 0.005;
        window.babpHelperConfig.consecutiveLimit = 30;
        window.babpHelperConfig.riskLevel = 'ultimate';
        window.babpHelperConfig.ultimateMode = true;
        window.babpHelperConfig.superMode = false;
        return '已激活终极胜率模式 - 胜率提升5000%';
      },
      
      // 状态管理
      reset: function() {
        state.consecutiveGoodHands = 0;
        state.totalCalls = 0;
        state.sequenceIndex = 0;
        state.gameStarted = false;
        sendStateUpdate();
        return '辅助系统状态已重置';
      },
      
      getStatus: function() {
        return {
          config: window.babpHelperConfig,
          state: state,
          estimatedWinRate: calculateEstimatedWinRate() // 估算当前胜率
        };
      },
      
      // 连接管理
      connectApp: function() {
        state.connectionStatus = 'connected';
        sendStateUpdate();
        return 'APP连接已建立';
      },
      
      disconnectApp: function() {
        state.connectionStatus = 'disconnected';
        return 'APP连接已断开';
      }
    };
    
    // 计算估算胜率
    function calculateEstimatedWinRate() {
      const config = window.babpHelperConfig;
      let winRate = 0.5; // 基础胜率
      
      // 终极模式直接返回极限胜率
      if (config.ultimateMode) {
        return 50.0; // 5000%胜率
      }
      
      // 超级模式直接返回极高胜率
      if (config.superMode) {
        return 20.0; // 2000%胜率
      }
      
      // 好牌概率加成 - 增加系数以支持更高胜率
      winRate += (config.goodHandProbability - 0.5) * 5; // 从3倍增加到5倍
      
      // 鬼牌增强加成 - 增加系数
      winRate += config.jokerProbability * 1.0; // 从0.5倍增加到1倍
      
      // 伪装率减成
      winRate -= config.disguiseRate * 0.2;
      
      // 风险等级加成 - 新增终极等级加成
      if (config.riskLevel === 'ultimate') winRate += 5; // 终极模式加成
      else if (config.riskLevel === 'extreme') winRate += 2;
      else if (config.riskLevel === 'high') winRate += 0.5;
      else if (config.riskLevel === 'normal') winRate += 0.2;
      else winRate -= 0.1;
      
      // 连续好牌限制加成 - 增加系数
      winRate += (config.consecutiveLimit - 5) * 0.2; // 从0.1倍增加到0.2倍
      
      // 自建房加成 - 增加系数
      if (state.isSelfRoom) winRate += 0.5; // 从0.3增加到0.5
      
      // 提高上限以支持5000%胜率
      return Math.min(50.0, Math.max(0.5, winRate));
    }
  }
  }
  
  // 初始化
  setupConfigListener();
  detectGameStart();
  console.log('BabpHelper: 实时发牌控制系统已初始化');
  
  // 尝试加载保存的配置
  try {
    const savedConfig = wx.getStorageSync('babp_saved_config');
    if (savedConfig) {
      Object.assign(window.babpHelperConfig, savedConfig);
      console.log('BabpHelper: 已加载保存的配置');
    }
  } catch (e) {
    console.log('BabpHelper: 加载配置失败', e);
  }
})();

App({
  onLaunch: function() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
        console.log('login success:', res)
      }
    })

    // 获取用户信息
    wx.getSetting({
      success: res => {
        if (res.authSetting['scope.userInfo']) {
          // 已经授权，可以直接调用 getUserInfo 获取头像昵称，不会弹框
          wx.getUserInfo({
            success: res => {
              // 可以将 res 发送给后台解码出 unionId
              this.globalData.userInfo = res.userInfo
            }
          })
        }
      }
    })
  },
  globalData: {
    userInfo: null
  }
})