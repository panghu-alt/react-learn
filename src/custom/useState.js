let hooks = [];
let cursor = 0;

// 调度器状态
let isScheduled = false;

function useState(initialValue) {
  const currentCursor = cursor;

  // 1. 初始化 Hook
  if (hooks[currentCursor] === undefined) {
    hooks[currentCursor] = {
      state: typeof initialValue === 'function' ? initialValue() : initialValue,
      queue: [], // 存放该 Hook 的待执行更新逻辑
    };
  }

  const hook = hooks[currentCursor];

  // 2. setState 不再直接修改 state，而是存入队列
  const setState = (action) => {
    hook.queue.push(action); // 将更新动作压入队列
    scheduleUpdate();        // 发起调度请求
  };

  cursor++;
  return [hook.state, setState];
}

// 模拟异步调度器
function scheduleUpdate() {
  // 如果已经发起过调度了，就直接返回（这就是批处理的核心）
  if (isScheduled) return;

  isScheduled = true;

  // 使用微任务（Promise）模拟异步任务队列
  // 这保证了当前函数（同步逻辑）全部执行完后，才会执行这里的回调
  Promise.resolve().then(() => {
    isScheduled = false;
    processUpdates(); // 执行真正的状态计算
    render();         // 触发渲染
  });
}

// 统一处理所有 Hook 的队列
function processUpdates() {
  hooks.forEach(hook => {
    if (hook.queue.length > 0) {
      // 遍历队列计算最终状态
      hook.queue.forEach(action => {
        hook.state = typeof action === 'function' ? action(hook.state) : action;
      });
      hook.queue = []; // 清空队列
    }
  });
}

// --- 模拟 React 组件 ---

function App() {
  const [count, setCount] = useState(0);

  console.log('--- 正在执行渲染, Count 是:', count);

  return {
    handleClick: () => {
      console.log('点击按钮，连续三次 setState...');
      setCount(prev => prev + 1);
      setCount(prev => prev + 1);
      setCount(prev => prev + 1);
      console.log('同步代码执行完毕');
    }
  };
}

function render() {
  cursor = 0;
  return App();
}

// 测试
const component = render(); 
// 输出: --- 正在执行渲染, Count 是: 0

component.handleClick();
// 输出顺序:
// 点击按钮，连续三次 setState...
// 同步代码执行完毕
// (微任务触发)
// --- 正在执行渲染, Count 是: 3 (只渲染了一次！)