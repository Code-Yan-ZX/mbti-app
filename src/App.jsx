import React, { useState, useRef } from 'react';
import { ArrowRight, RefreshCw, Share2, Star, Users, X, Download } from 'lucide-react';
import html2canvas from 'html2canvas';

// --- 1. 题目配置 (保持不变) ---
const questions = [
  // ... (保留你之前的12道题目配置，为了节省篇幅这里省略，请务必保留原有的questions数组) ...
  {
    id: 1,
    question: "准备采买明后天要吃的火锅蔬菜时，你会？",
    dimension: "EI",
    options: [
      { text: "久违的出门吹吹风，顺便去超市逛逛", value: "E" },
      { text: "出门太麻烦了…直接打开手机下单", value: "I" }
    ]
  },
  {
    id: 2,
    question: "跟朋友约吃饭，对方问你要吃什么时…",
    dimension: "JP",
    options: [
      { text: "约好的时候，脑子里就已经想好去哪了", value: "J" },
      { text: "「先见面再说吧」，看当时心情", value: "P" }
    ]
  },
  {
    id: 3,
    question: "给朋友做饭时，你更想听到哪句话？",
    dimension: "TF",
    options: [
      { text: "「太好吃了！下次一定要再做给我吃～」", value: "T" },
      { text: "「辛苦啦，谢谢你特地做饭给我吃」", value: "F" }
    ]
  },
  {
    id: 4,
    question: "朋友问你「他讨厌的蔬菜」是什么味道时…",
    dimension: "SN",
    options: [
      { text: "详细描述它的口感、脆度和气味", value: "S" },
      { text: "「就是好吃的味道啊」，很难具体描述", value: "N" }
    ]
  },
  {
    id: 5,
    question: "自家菜园的蔬菜种得太多了，你会？",
    dimension: "EI",
    options: [
      { text: "「大家一起吃吧！」送给邻居或是免费分享", value: "E" },
      { text: "「要吃点吗？」只分给那几个亲近的朋友", value: "I" }
    ]
  },
  {
    id: 6,
    question: "朋友消化不良、积食难受时，你会？",
    dimension: "TF",
    options: [
      { text: "「你乱吃了什么？」试图找出原因", value: "T" },
      { text: "「没事吧？要帮你买药吗？」优先表达担心", value: "F" }
    ]
  },
  {
    id: 7,
    question: "去买零食的时候，我是？",
    dimension: "SN",
    options: [
      { text: "「想吃再买就好」，只买当下想吃的份量", value: "S" },
      { text: "「反正明天也会想吃」，把未来的份都囤好", value: "N" }
    ]
  },
  {
    id: 8,
    question: "发现新口味的饼干上市时，我是？",
    dimension: "SN",
    options: [
      { text: "「好奇是什么味道」，立刻买来尝鲜", value: "N" },
      { text: "「还是吃原来的吧」，只买吃习惯的口味", value: "S" }
    ]
  },
  {
    id: 9,
    question: "朋友跟我约吃饭，却带了不认识的人，我会觉得？",
    dimension: "EI",
    options: [
      { text: "没关系啊，多个人热闹点", value: "E" },
      { text: "感到有点不自在、局促", value: "I" }
    ]
  },
  {
    id: 10,
    question: "在餐桌上看到我喜欢的饼干时，我会想着？",
    dimension: "JP",
    options: [
      { text: "「肯定很好吃」，拿起来就开吃", value: "P" },
      { text: "「这是谁的？」先问问能不能吃", value: "J" }
    ]
  },
  {
    id: 11,
    question: "朋友因为难过，一整天都没吃东西，我会？",
    dimension: "TF",
    options: [
      { text: "「身体要紧」，二话不说先带他去吃饭", value: "T" },
      { text: "「怎么了？」，先坐下来问他难过的原因", value: "F" }
    ]
  },
  {
    id: 12,
    question: "当我做的料理很难吃，我会觉得？",
    dimension: "JP",
    options: [
      { text: "「搞砸了」，这就是一次失败的经历", value: "J" },
      { text: "「下次改进就好」，这也是一种经验", value: "P" }
    ]
  }
];

// --- 2. 结果数据 (保持不变) ---
const vegetableResults = [
  { id: 1, type: "INTJ", name: "胡萝卜", image: import.meta.env.BASE_URL + "images/carrot.png", slogan: "像我一样生活！", traits: ["有原则，喜好分明", "朋友约会迟到的话就会发火", "不喜欢合作，擅于独立作业", "去人多的地方会累", "讨厌偏离话题", "不喜欢说自己的事"], best_match: "玉蜀黍", worst_match: "辣椒", color: "bg-orange-100 text-orange-800" },
  { id: 2, type: "INTP", name: "马铃薯", image: import.meta.env.BASE_URL + "images/potato.png", slogan: "我是傻瓜", traits: ["原则主义者，懒惰的完美主义者", "即使是很好的朋友，也会懒得联系", "经常感到孤独，但不喜欢和很多人待在一起", "很讨厌有压力，所以不想太显眼", "想法很多，想象力也很丰富"], best_match: "大豆", worst_match: "蘑菇", color: "bg-yellow-100 text-yellow-800" },
  { id: 3, type: "INFJ", name: "甜椒", image: import.meta.env.BASE_URL + "images/paprika.png", slogan: "我是胆小鬼", traits: ["再想亲近的人也不会主动搭话", "对别人不太信任也不关心", "喜欢和亲近又合得来的人一起玩", "没有理财概念，花钱会自我合理化", "很感性，很常幻想"], best_match: "洋葱", worst_match: "黄瓜", color: "bg-red-50 text-red-800" },
  { id: 4, type: "ISTP", name: "花椰菜", image: import.meta.env.BASE_URL + "images/bro.png", slogan: "我是宅男宅女", traits: ["喜欢制定详细的每日计划", "对别人不感兴趣", "不太记得别人的样貌和名字", "渴望被关注但不会表现出来", "好坏分明", "了不起的个人主义者"], best_match: "大蒜", worst_match: "生菜", color: "bg-green-100 text-green-800" },
  { id: 5, type: "ENFP", name: "白菜", image: import.meta.env.BASE_URL + "images/bae.png", slogan: "我是个害羞鬼", traits: ["认生，但变熟后话就很多", "对别人不感兴趣也不太说自己的事", "有很多无谓的消费", "不想被主流文化驯服", "对各领域都很好奇", "有拖延症"], best_match: "辣椒", worst_match: "玉蜀黍", color: "bg-emerald-50 text-emerald-800" },
  { id: 6, type: "ENFJ", name: "红薯", image: import.meta.env.BASE_URL + "images/sweetpotato.png", slogan: "我是冤大头", traits: ["很有同理心，会陪人哭", "约会被取消内心会高兴，但见面也开心", "讨厌冲突，牺牲自己解决问题", "不擅长告诉别人感受", "不擅长拒绝"], best_match: "蘑菇", worst_match: "大豆", color: "bg-purple-100 text-purple-800" },
  { id: 7, type: "ENTP", name: "番茄", image: import.meta.env.BASE_URL + "images/tomato.png", slogan: "我是完美先生！", traits: ["如果不能完美进行，就不会开始", "用想的来做事，毫无进展", "对喜欢的东西像疯了一样专注", "热情很快冷却", "经常临时抱佛脚"], best_match: "黄瓜", worst_match: "洋葱", color: "bg-red-100 text-red-800" },
  { id: 8, type: "ISFP", name: "白萝卜", image: import.meta.env.BASE_URL + "images/moo.png", slogan: "我喜欢孤独！", traits: ["比较木讷，不擅长闲聊", "喜欢书，但懒得读", "感性、情感丰富", "一般情况下没有情绪起伏", "讨厌人多嘈杂的地方"], best_match: "生菜", worst_match: "大蒜", color: "bg-gray-100 text-gray-800" },
  { id: 9, type: "ESFP", name: "洋葱", image: import.meta.env.BASE_URL + "images/onion.png", slogan: "什么都做得好！", traits: ["害怕孤独", "手艺巧（烘焙、编织）", "常常不自觉担任领导", "想获得关注", "很擅长表现", "不太看他人眼色"], best_match: "甜椒", worst_match: "番茄", color: "bg-orange-50 text-orange-800" },
  { id: 10, type: "ESFJ", name: "大蒜", image: import.meta.env.BASE_URL + "images/ma.png", slogan: "亲和力冠军！", traits: ["性格很急但是很懒惰", "超级爱管闲事", "担心的事很快就会忘记", "想做的事先做完，讨厌的事拖到最后", "很倔强", "比起争吵更喜欢和平"], best_match: "花椰菜", worst_match: "白萝卜", color: "bg-stone-100 text-stone-800" },
  { id: 11, type: "ISFJ", name: "玉蜀黍", image: import.meta.env.BASE_URL + "images/corn.png", slogan: "不知放弃的人！", traits: ["喜好分明", "有点认生，变亲近后话很多", "每做好一件事就会感到幸福", "容易一股脑投入，也容易放弃", "擅长倾听烦恼"], best_match: "胡萝卜", worst_match: "白菜", color: "bg-yellow-200 text-yellow-900" },
  { id: 12, type: "ENTJ", name: "大豆", image: import.meta.env.BASE_URL + "images/bean.png", slogan: "我讨厌输！", traits: ["表面 insider，内心 outsider", "尝试说服他人", "爱恨分明（加倍奉还）", "讨厌高不成低不就", "毅力不足"], best_match: "马铃薯", worst_match: "红薯", color: "bg-amber-100 text-amber-800" },
  { id: 13, type: "ISTJ", name: "黄瓜", image: import.meta.env.BASE_URL + "images/oi.png", slogan: "我是爱哭鬼…", traits: ["固执、直话直说", "很讨厌人多的地方", "不喜欢当领导，但当了会做得很好", "不怕孤独", "吵架不会输"], best_match: "番茄", worst_match: "甜椒", color: "bg-emerald-100 text-emerald-800" },
  { id: 14, type: "ISFJ", name: "生菜", image: import.meta.env.BASE_URL + "images/sang.png", slogan: "我很善良…", traits: ["讨厌计划被打乱", "喜欢跟新朋友喝酒", "经常看眼色配合他人", "喜欢看书、看电影", "喜欢聆听别人的烦恼"], best_match: "白萝卜", worst_match: "花椰菜", color: "bg-green-50 text-green-800" },
  { id: 15, type: "ESTJ", name: "辣椒", image: import.meta.env.BASE_URL + "images/pepper.png", slogan: "我是队长！", traits: ["有领导气质", "喜欢被信赖", "讨厌计划被打乱", "很有 sense", "喜欢交新朋友", "客观"], best_match: "白菜", worst_match: "胡萝卜", color: "bg-red-200 text-red-900" },
  { id: 16, type: "ESTP", name: "蘑菇", image: import.meta.env.BASE_URL + "images/mushroom.png", slogan: "每件事都很麻烦…", traits: ["很活跃也很自恋", "讨厌给予或遭受损失", "看不惯无法完成事情的人", "喜欢认识新朋友但不想深交", "共感能力低"], best_match: "红薯", worst_match: "马铃薯", color: "bg-stone-200 text-stone-800" }
];

// MBTI 映射表
const mbtiMapping = {
  "INTJ": 1, "INTP": 2, "INFJ": 3, "ISTP": 4, 
  "ENFP": 5, "ENFJ": 6, "ENTP": 7, "ISFP": 8,
  "ESFP": 9, "ESFJ": 10, "ISFJ": 14, "ENTJ": 12, 
  "ISTJ": 13, "ESTJ": 15, "ESTP": 16, "INFP": 2 
};

const fallbackResult = vegetableResults[10]; 

const findVeggieByName = (name) => {
  return vegetableResults.find(v => v.name === name) || { image: '', name: name };
};


export default function MBTIApp() {
  const [currentStep, setCurrentStep] = useState('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [scores, setScores] = useState({ E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 });
  const [resultId, setResultId] = useState(null);
  
  // 新增：分享相关的状态
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareImage, setShareImage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const posterRef = useRef(null); // 用于引用那个隐形的“海报区域”

  const startQuiz = () => {
    setCurrentStep('quiz');
    setCurrentQuestionIndex(0);
    setScores({ E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 });
    setShowShareModal(false);
  };

  const handleOptionSelect = (value) => {
    setScores(prev => ({ ...prev, [value]: prev[value] + 1 }));
    if (currentQuestionIndex < questions.length - 1) {
      setTimeout(() => setCurrentQuestionIndex(prev => prev + 1), 250);
    } else {
      calculateResult();
    }
  };

  const calculateResult = () => {
    setCurrentStep('analyzing');
    setTimeout(() => {
      const type = [
        scores.E >= scores.I ? 'E' : 'I',
        scores.S >= scores.N ? 'S' : 'N',
        scores.T >= scores.F ? 'T' : 'F',
        scores.J >= scores.P ? 'J' : 'P'
      ].join('');
      
      let matchedId = mbtiMapping[type] || 11;
      setResultId(matchedId);
      setCurrentStep('result');
    }, 1500);
  };

  // --- 生成海报图片的核心函数 ---
  const generatePoster = async () => {
    if (!posterRef.current) return;
    setIsGenerating(true);

    try {
      // 这里的 scale: 2 是为了让生成的图片更清晰（2倍图）
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        useCORS: true, // 允许跨域图片
        backgroundColor: null, // 保持透明背景或原有背景
      });
      
      const image = canvas.toDataURL("image/png");
      setShareImage(image);
      setShowShareModal(true);
    } catch (error) {
      console.error("生成海报失败:", error);
      alert("生成图片失败，请重试");
    } finally {
      setIsGenerating(false);
    }
  };

  // 获取当前结果对象
  const resultData = vegetableResults.find(r => r.id === resultId) || fallbackResult;
  const bestMatchData = findVeggieByName(resultData?.best_match);
  const worstMatchData = findVeggieByName(resultData?.worst_match);

  // --- 渲染逻辑 ---

  if (currentStep === 'welcome') {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-sm w-full transform transition-all hover:scale-105 border-4 border-green-100">
          <div className="mb-6 text-6xl">🥗</div>
          <h1 className="text-3xl font-black text-gray-800 mb-2">蔬菜人格测试</h1>
          <p className="text-gray-500 mb-8 font-medium">如果是蔬菜的话，我会是哪一种？</p>
          <button onClick={startQuiz} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 text-lg">
            开始测试 <ArrowRight size={24} />
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'quiz') {
    const question = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto relative font-sans">
        <div className="w-full bg-gray-200 h-2">
          <div className="bg-green-500 h-2 transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="flex-1 flex flex-col justify-center p-6">
          <div className="mb-8">
            <span className="text-green-600 font-bold text-sm tracking-widest uppercase mb-2 block">Q{currentQuestionIndex + 1}</span>
            <h2 className="text-2xl font-bold text-gray-800 leading-snug">{question.question}</h2>
          </div>
          <div className="space-y-4">
            {question.options.map((option, idx) => (
              <button key={idx} onClick={() => handleOptionSelect(option.value)} className="w-full text-left bg-white border-2 border-gray-100 p-5 rounded-2xl shadow-sm hover:border-green-400 hover:bg-green-50 transition-all duration-200 group active:scale-95">
                <span className="text-gray-700 font-medium text-lg">{option.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'analyzing') {
    return (
      <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="animate-spin text-green-500 mb-4"><RefreshCw size={48} /></div>
        <h2 className="text-xl font-bold text-gray-700">正在种菜中...</h2>
      </div>
    );
  }

  // --- 结果页 ---
  if (currentStep === 'result') {
    return (
      <div className="min-h-screen bg-white flex flex-col max-w-md mx-auto">
        
        {/* ======================= */}
        {/* 1. 正常显示的结果页面 */}
        {/* ======================= */}
        <div className={`p-8 pb-12 rounded-b-[3rem] ${resultData.color} transition-colors duration-500 flex flex-col items-center text-center shadow-lg relative overflow-hidden`}>
           <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-white opacity-20 rounded-full blur-3xl"></div>
          <div className="bg-white/40 backdrop-blur-sm px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider mb-6 text-gray-800 shadow-sm border border-white/50">我的蔬菜人格</div>
          <div className="w-44 h-44 mb-4 relative">
             <img src={resultData.image} alt={resultData.name} className="w-full h-full object-contain drop-shadow-xl transform hover:scale-105 transition-transform duration-300"/>
          </div>
          <h1 className="text-4xl font-black mb-2 tracking-tight">{resultData.name}</h1>
          <p className="text-lg font-bold opacity-80 italic">“{resultData.slogan}”</p>
        </div>

        <div className="p-6 -mt-8 relative z-10">
          <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-gray-100">
            <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2"><Star size={18} className="text-yellow-500 fill-current" />性格特征</h3>
            <ul className="space-y-3 mb-8">
              {resultData.traits.map((trait, idx) => (
                <li key={idx} className="flex items-start gap-3 text-gray-600 text-sm leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-green-400 rounded-full flex-shrink-0"></span>{trait}
                </li>
              ))}
            </ul>
            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2"><Users size={18} className="text-blue-400 fill-current" />拍档关系</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-pink-50 rounded-2xl p-4 flex flex-col items-center text-center">
                  <span className="text-xs text-pink-600 font-extrabold mb-2 bg-pink-100 px-2 py-0.5 rounded-full">♥ 最佳拍档</span>
                  <img src={bestMatchData.image} alt={bestMatchData.name} className="w-16 h-16 object-contain mb-2 drop-shadow-sm" />
                  <span className="font-bold text-gray-800 text-sm">{bestMatchData.name}</span>
                </div>
                <div className="bg-gray-100 rounded-2xl p-4 flex flex-col items-center text-center">
                  <span className="text-xs text-gray-500 font-extrabold mb-2 bg-gray-200 px-2 py-0.5 rounded-full">✖ 相克拍档</span>
                  <img src={worstMatchData.image} alt={worstMatchData.name} className="w-16 h-16 object-contain mb-2 drop-shadow-sm grayscale opacity-80" />
                  <span className="font-bold text-gray-600 text-sm">{worstMatchData.name}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 font-sans">
            <button onClick={startQuiz} className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-2xl transition-colors active:scale-95">
              <RefreshCw size={18} /> 再测一次
            </button>
            <button 
              onClick={generatePoster} 
              disabled={isGenerating}
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-200 transition-colors active:scale-95"
            >
              {isGenerating ? '生成中...' : <><Share2 size={18} /> 保存结果</>}
            </button>
          </div>
        </div>

        {/* ===================================== */}
        {/* 2. 隐形的“海报绘制区” (Position fixed, z-index -10) */}
        {/* 这个区域专门用来被html2canvas截图，用户看不见 */}
        {/* ===================================== */}
        <div 
          ref={posterRef} 
          className="fixed top-0 left-0 -z-50 w-[375px] bg-white pointer-events-none" // 固定宽度保证生成的图片比例一致
          style={{ transform: 'translateX(-9999px)' }} // 移出屏幕外
        >
          {/* 海报头部：颜色背景 */}
          <div className={`p-8 pb-10 rounded-b-[3rem] ${resultData.color} flex flex-col items-center text-center relative overflow-hidden`}>
            <div className="bg-white/40 backdrop-blur-sm px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider mb-4 text-gray-800 border border-white/50">我的蔬菜人格</div>
            <div className="w-48 h-48 mb-2 relative">
              <img src={resultData.image} alt="" className="w-full h-full object-contain drop-shadow-xl"/>
            </div>
            <h1 className="text-5xl font-black mb-2 tracking-tight">{resultData.name}</h1>
            <p className="text-xl font-bold opacity-80 italic">“{resultData.slogan}”</p>
          </div>

          {/* 海报内容 */}
          <div className="p-8 -mt-6 relative z-10">
            <div className="bg-white rounded-3xl shadow-sm p-6 border-2 border-gray-100">
               {/* 拍档 (在海报里，拍档放上面比较好看) */}
               <div className="flex justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
                  <div className="flex-1 flex flex-col items-center">
                    <span className="text-xs text-pink-600 font-bold mb-1">♥ 最佳拍档</span>
                    <img src={bestMatchData.image} className="w-12 h-12 object-contain" />
                    <span className="font-bold text-sm text-gray-700">{bestMatchData.name}</span>
                  </div>
                  <div className="w-[1px] bg-gray-100"></div>
                  <div className="flex-1 flex flex-col items-center">
                    <span className="text-xs text-gray-500 font-bold mb-1">✖ 相克拍档</span>
                    <img src={worstMatchData.image} className="w-12 h-12 object-contain grayscale opacity-80" />
                    <span className="font-bold text-sm text-gray-500">{worstMatchData.name}</span>
                  </div>
               </div>

              <h3 className="text-gray-800 font-bold mb-3 flex items-center gap-2 text-sm"><Star size={16} className="text-yellow-500 fill-current" />性格特征</h3>
              <ul className="space-y-2">
                {resultData.traits.map((trait, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-600 text-xs leading-relaxed">
                    <span className="mt-1.5 w-1 h-1 bg-green-400 rounded-full flex-shrink-0"></span>{trait}
                  </li>
                ))}
              </ul>
            </div>

            {/* 海报底部：二维码区域 */}
            <div className="mt-6 flex items-center justify-between bg-gray-50 p-4 rounded-xl">
               <div className="text-left">
                  <div className="text-gray-800 font-bold text-sm">蔬菜人格测试</div>
                  <div className="text-gray-400 text-xs mt-1">扫码测测你是哪种菜？</div>
               </div>
               {/* 这里放一个假的二维码图片，你可以换成真的 */}
               <div className="w-12 h-12 bg-white p-1 rounded-md">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://your-website.com" alt="QR" className="w-full h-full opacity-80" />
               </div>
            </div>
          </div>
        </div>

        {/* ===================================== */}
        {/* 3. 分享弹窗 (Modal) */}
        {/* ===================================== */}
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6" onClick={() => setShowShareModal(false)}>
            <div className="relative max-w-sm w-full flex flex-col items-center" onClick={e => e.stopPropagation()}>
              <button 
                onClick={() => setShowShareModal(false)}
                className="absolute -top-10 right-0 text-white/70 hover:text-white"
              >
                <X size={32} />
              </button>
              
              <div className="bg-white p-2 rounded-2xl shadow-2xl overflow-hidden mb-4 animate-in fade-in zoom-in duration-300">
                 <img src={shareImage} alt="Result Poster" className="w-full h-auto rounded-xl" />
              </div>
              
              <div className="text-white text-center animate-pulse">
                <p className="font-bold text-lg mb-1 flex items-center justify-center gap-2">
                  <Download size={20} /> 长按上方图片保存
                </p>
                <p className="text-sm opacity-70">保存后分享给朋友</p>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  return null;
}