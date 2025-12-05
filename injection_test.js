// JavaScript注入功能测试用例
// 测试注入成功率、进度条准确性和点击锁定机制

// 测试运行器
class InjectionTestRunner {
    constructor() {
        this.testResults = [];
        this.testCount = 0;
        this.passCount = 0;
        this.failCount = 0;
    }

    // 运行所有测试
    runAllTests() {
        console.log('=== JavaScript注入功能测试开始 ===');
        
        // 重置注入配置
        InjectionConfig.reset();
        
        // 运行各项测试
        this.testStatusInitialization();
        this.testClickLockingMechanism();
        this.testInjectionProgressTracking();
        this.testInjectionSuccess();
        this.testInjectionFailure();
        this.testResetFunctionality();
        
        // 显示测试结果
        this.displayResults();
    }

    // 测试状态初始化
    testStatusInitialization() {
        this.testCount++;
        console.log(`\n测试 ${this.testCount}: 状态初始化测试`);
        
        try {
            InjectionConfig.reset();
            
            const status = InjectionConfig.getStatus();
            const progress = InjectionConfig.getProgress();
            const isLocked = InjectionConfig.isLocked;
            
            let passed = true;
            let message = '';
            
            if (status !== InjectionConfig.STATUS.IDLE) {
                passed = false;
                message += `状态初始化失败: 预期 IDLE，实际 ${status}\n`;
            }
            
            if (progress !== 0) {
                passed = false;
                message += `进度初始化失败: 预期 0，实际 ${progress}\n`;
            }
            
            if (isLocked !== false) {
                passed = false;
                message += `锁定状态初始化失败: 预期 false，实际 ${isLocked}\n`;
            }
            
            if (passed) {
                this.passCount++;
                console.log('✅ 状态初始化测试通过');
                this.testResults.push({ id: this.testCount, name: '状态初始化测试', result: 'PASS' });
            } else {
                this.failCount++;
                console.log('❌ 状态初始化测试失败');
                console.log(message);
                this.testResults.push({ id: this.testCount, name: '状态初始化测试', result: 'FAIL', message });
            }
        } catch (error) {
            this.failCount++;
            console.log('❌ 状态初始化测试出错:', error.message);
            this.testResults.push({ id: this.testCount, name: '状态初始化测试', result: 'ERROR', message: error.message });
        }
    }

    // 测试点击锁定机制
    testClickLockingMechanism() {
        this.testCount++;
        console.log(`\n测试 ${this.testCount}: 点击锁定机制测试`);
        
        try {
            InjectionConfig.reset();
            
            // 第一次调用应该成功并锁定
            const result1 = InjectionConfig.inject();
            const isLocked1 = InjectionConfig.isLocked;
            
            // 第二次调用应该被拒绝
            const result2 = InjectionConfig.inject();
            const isLocked2 = InjectionConfig.isLocked;
            
            let passed = true;
            let message = '';
            
            if (!isLocked1) {
                passed = false;
                message += `第一次调用后未锁定: 预期 true，实际 ${isLocked1}\n`;
            }
            
            if (isLocked2 !== isLocked1) {
                passed = false;
                message += `第二次调用后锁定状态变化: 预期 ${isLocked1}，实际 ${isLocked2}\n`;
            }
            
            // 重置并验证解锁
            InjectionConfig.reset();
            const isLocked3 = InjectionConfig.isLocked;
            
            if (isLocked3) {
                passed = false;
                message += `重置后未解锁: 预期 false，实际 ${isLocked3}\n`;
            }
            
            if (passed) {
                this.passCount++;
                console.log('✅ 点击锁定机制测试通过');
                this.testResults.push({ id: this.testCount, name: '点击锁定机制测试', result: 'PASS' });
            } else {
                this.failCount++;
                console.log('❌ 点击锁定机制测试失败');
                console.log(message);
                this.testResults.push({ id: this.testCount, name: '点击锁定机制测试', result: 'FAIL', message });
            }
        } catch (error) {
            this.failCount++;
            console.log('❌ 点击锁定机制测试出错:', error.message);
            this.testResults.push({ id: this.testCount, name: '点击锁定机制测试', result: 'ERROR', message: error.message });
        }
    }

    // 测试注入进度跟踪
    testInjectionProgressTracking() {
        this.testCount++;
        console.log(`\n测试 ${this.testCount}: 注入进度跟踪测试`);
        
        try {
            InjectionConfig.reset();
            
            let progressValues = [];
            let maxProgress = 0;
            
            // 添加进度监听
            const progressListener = (event, data) => {
                if (event === 'progress') {
                    progressValues.push(data);
                    if (data > maxProgress) {
                        maxProgress = data;
                    }
                }
            };
            
            InjectionConfig.addChangeListener(progressListener);
            
            // 执行注入
            InjectionConfig.inject();
            
            // 验证进度变化
            setTimeout(() => {
                let passed = true;
                let message = '';
                
                // 移除监听器
                InjectionConfig.removeChangeListener(progressListener);
                
                // 检查是否有进度变化
                if (progressValues.length === 0) {
                    passed = false;
                    message += '进度值未更新\n';
                }
                
                // 检查进度是否从0开始
                if (progressValues[0] !== 0) {
                    passed = false;
                    message += `进度未从0开始: 预期 0，实际 ${progressValues[0]}\n`;
                }
                
                // 检查进度是否递增
                for (let i = 1; i < progressValues.length; i++) {
                    if (progressValues[i] < progressValues[i-1]) {
                        passed = false;
                        message += `进度值递减: 第${i}个值 ${progressValues[i]} 小于第${i-1}个值 ${progressValues[i-1]}\n`;
                        break;
                    }
                }
                
                if (passed) {
                    this.passCount++;
                    console.log('✅ 注入进度跟踪测试通过');
                    console.log(`   进度变化次数: ${progressValues.length}`);
                    console.log(`   最大进度值: ${maxProgress}%`);
                    this.testResults.push({ id: this.testCount, name: '注入进度跟踪测试', result: 'PASS' });
                } else {
                    this.failCount++;
                    console.log('❌ 注入进度跟踪测试失败');
                    console.log(message);
                    this.testResults.push({ id: this.testCount, name: '注入进度跟踪测试', result: 'FAIL', message });
                }
            }, 2000); // 等待注入完成
            
        } catch (error) {
            this.failCount++;
            console.log('❌ 注入进度跟踪测试出错:', error.message);
            this.testResults.push({ id: this.testCount, name: '注入进度跟踪测试', result: 'ERROR', message: error.message });
        }
    }

    // 测试注入成功情况
    testInjectionSuccess() {
        this.testCount++;
        console.log(`\n测试 ${this.testCount}: 注入成功测试`);
        
        try {
            InjectionConfig.reset();
            
            // 模拟注入成功（关闭随机失败）
            const originalSimulate = InjectionConfig.simulateInjection;
            InjectionConfig.simulateInjection = () => {
                return new Promise((resolve) => {
                    let progress = 0;
                    const interval = setInterval(() => {
                        progress += 20;
                        InjectionConfig.setProgress(progress);
                        
                        if (progress >= 100) {
                            clearInterval(interval);
                            resolve();
                        }
                    }, 100);
                });
            };
            
            // 执行注入
            InjectionConfig.inject().then(result => {
                let passed = true;
                let message = '';
                
                // 恢复原始方法
                InjectionConfig.simulateInjection = originalSimulate;
                
                if (!result.success) {
                    passed = false;
                    message += `注入失败: ${result.message}\n`;
                }
                
                const finalStatus = InjectionConfig.getStatus();
                const finalProgress = InjectionConfig.getProgress();
                
                if (finalStatus !== InjectionConfig.STATUS.SUCCESS) {
                    passed = false;
                    message += `最终状态错误: 预期 SUCCESS，实际 ${finalStatus}\n`;
                }
                
                if (finalProgress !== 100) {
                    passed = false;
                    message += `最终进度错误: 预期 100，实际 ${finalProgress}\n`;
                }
                
                if (passed) {
                    this.passCount++;
                    console.log('✅ 注入成功测试通过');
                    this.testResults.push({ id: this.testCount, name: '注入成功测试', result: 'PASS' });
                } else {
                    this.failCount++;
                    console.log('❌ 注入成功测试失败');
                    console.log(message);
                    this.testResults.push({ id: this.testCount, name: '注入成功测试', result: 'FAIL', message });
                }
            });
            
        } catch (error) {
            this.failCount++;
            console.log('❌ 注入成功测试出错:', error.message);
            this.testResults.push({ id: this.testCount, name: '注入成功测试', result: 'ERROR', message: error.message });
        }
    }

    // 测试注入失败情况
    testInjectionFailure() {
        this.testCount++;
        console.log(`\n测试 ${this.testCount}: 注入失败测试`);
        
        try {
            InjectionConfig.reset();
            
            // 模拟注入失败
            const originalSimulate = InjectionConfig.simulateInjection;
            InjectionConfig.simulateInjection = () => {
                return new Promise((resolve, reject) => {
                    let progress = 0;
                    const interval = setInterval(() => {
                        progress += 30;
                        InjectionConfig.setProgress(progress);
                        
                        if (progress >= 60) {
                            clearInterval(interval);
                            reject(new Error('模拟注入失败'));
                        }
                    }, 100);
                });
            };
            
            // 执行注入
            InjectionConfig.inject().then(result => {
                let passed = true;
                let message = '';
                
                // 恢复原始方法
                InjectionConfig.simulateInjection = originalSimulate;
                
                if (result.success) {
                    passed = false;
                    message += '预期注入失败，但实际成功\n';
                }
                
                const finalStatus = InjectionConfig.getStatus();
                
                if (finalStatus !== InjectionConfig.STATUS.FAILED) {
                    passed = false;
                    message += `最终状态错误: 预期 FAILED，实际 ${finalStatus}\n`;
                }
                
                if (passed) {
                    this.passCount++;
                    console.log('✅ 注入失败测试通过');
                    this.testResults.push({ id: this.testCount, name: '注入失败测试', result: 'PASS' });
                } else {
                    this.failCount++;
                    console.log('❌ 注入失败测试失败');
                    console.log(message);
                    this.testResults.push({ id: this.testCount, name: '注入失败测试', result: 'FAIL', message });
                }
            });
            
        } catch (error) {
            this.failCount++;
            console.log('❌ 注入失败测试出错:', error.message);
            this.testResults.push({ id: this.testCount, name: '注入失败测试', result: 'ERROR', message: error.message });
        }
    }

    // 测试重置功能
    testResetFunctionality() {
        this.testCount++;
        console.log(`\n测试 ${this.testCount}: 重置功能测试`);
        
        try {
            // 先执行一次注入
            InjectionConfig.reset();
            InjectionConfig.inject();
            
            // 然后重置
            InjectionConfig.reset();
            
            const status = InjectionConfig.getStatus();
            const progress = InjectionConfig.getProgress();
            const isLocked = InjectionConfig.isLocked;
            
            let passed = true;
            let message = '';
            
            if (status !== InjectionConfig.STATUS.IDLE) {
                passed = false;
                message += `重置后状态错误: 预期 IDLE，实际 ${status}\n`;
            }
            
            if (progress !== 0) {
                passed = false;
                message += `重置后进度错误: 预期 0，实际 ${progress}\n`;
            }
            
            if (isLocked) {
                passed = false;
                message += `重置后锁定状态错误: 预期 false，实际 ${isLocked}\n`;
            }
            
            if (passed) {
                this.passCount++;
                console.log('✅ 重置功能测试通过');
                this.testResults.push({ id: this.testCount, name: '重置功能测试', result: 'PASS' });
            } else {
                this.failCount++;
                console.log('❌ 重置功能测试失败');
                console.log(message);
                this.testResults.push({ id: this.testCount, name: '重置功能测试', result: 'FAIL', message });
            }
        } catch (error) {
            this.failCount++;
            console.log('❌ 重置功能测试出错:', error.message);
            this.testResults.push({ id: this.testCount, name: '重置功能测试', result: 'ERROR', message: error.message });
        }
    }

    // 显示测试结果
    displayResults() {
        console.log('\n=== JavaScript注入功能测试结果 ===');
        console.log(`总测试数: ${this.testCount}`);
        console.log(`通过数: ${this.passCount}`);
        console.log(`失败数: ${this.failCount}`);
        console.log(`成功率: ${((this.passCount / this.testCount) * 100).toFixed(1)}%`);
        
        console.log('\n测试详情:');
        this.testResults.forEach(result => {
            const status = result.result === 'PASS' ? '✅' : result.result === 'FAIL' ? '❌' : '⚠️';
            console.log(`${status} ${result.name}: ${result.result}`);
            if (result.message) {
                console.log(`   ${result.message}`);
            }
        });
        
        console.log('\n=== 测试结束 ===');
        
        // 返回测试结果
        return {
            total: this.testCount,
            passed: this.passCount,
            failed: this.failCount,
            successRate: (this.passCount / this.testCount) * 100
        };
    }
}

// 创建测试运行器实例
const testRunner = new InjectionTestRunner();

// 导出测试运行器
if (typeof module !== 'undefined' && module.exports) {
    module.exports = testRunner;
}

// 在浏览器环境中自动运行测试
if (typeof window !== 'undefined') {
    window.InjectionTestRunner = testRunner;
    
    // 页面加载完成后运行测试
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(() => {
            testRunner.runAllTests();
        }, 1000);
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                testRunner.runAllTests();
            }, 1000);
        });
    }
}
