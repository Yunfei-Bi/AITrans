import axios from 'axios';
import { getAPIConfig } from '@/utils/apiConfig';

const APP_ID = import.meta.env.VITE_APP_ID;

const apiClient = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8',
    'X-App-Id': APP_ID,
  },
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API 请求错误:', error);
    if (error.response?.data?.status === 999) {
      throw new Error(error.response.data.msg);
    }
    return Promise.reject(error);
  }
);

export interface TranslateRequest {
  text: string;
  from: string;
  to: string;
}

export interface TranslateResponse {
  translatedText: string;
  from: string;
  to: string;
}

// 使用用户配置的API进行翻译
export const translateText = async (params: TranslateRequest): Promise<TranslateResponse> => {
  const config = getAPIConfig();
  
  if (!config.apiKey || !config.apiUrl) {
    throw new Error('请先在设置中配置API密钥');
  }

  // 语言映射
  const languageMap: Record<string, string> = {
    'zh': '中文',
    'en': '英文',
    'ja': '日文',
    'ko': '韩文',
    'fr': '法文',
    'de': '德文',
    'es': '西班牙文',
    'ru': '俄文',
    'auto': '自动检测'
  };

  const sourceLang = languageMap[params.from] || params.from;
  const targetLang = languageMap[params.to] || params.to;

  try {
    const response = await axios.post(
      config.apiUrl,
      {
        model: config.modelName,
        messages: [
          {
            role: 'system',
            content: `你是一个专业的学术论文翻译助手。你的任务是将文本翻译成${targetLang}。

重要规则：
1. 必须将文本翻译成${targetLang}，不要使用其他语言
2. 只返回翻译结果，不要添加任何解释、注释或额外内容
3. 保持原文的格式和结构
4. 确保翻译准确、流畅、自然，符合学术论文的表达习惯
5. 对于数学公式，必须保留原始的LaTeX格式，不要翻译公式本身
6. 对于数学变量（如x, y, α, β等）和参数，必须使用LaTeX格式表示（用$包裹），例如：$x$, $y$, $\\alpha$, $\\beta$
7. 对于专业术语，使用学术界通用的翻译
8. 输出格式为Markdown，公式使用LaTeX语法（用$或$$包裹）
9. 每个公式前后必须换行，让公式单独成行，格式如下：
   文本内容
   
   $$公式$$
   
   文本内容
10. 行内变量使用单个$包裹，例如：变量$x$的值`,
          },
          {
            role: 'user',
            content: `请将以下学术文本翻译成${targetLang}，保留所有LaTeX公式：\n\n${params.text}`,
          },
        ],
        temperature: config.temperature || 0.3,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        timeout: 60000,
      }
    );

    const translatedText = response.data.choices[0]?.message?.content || params.text;
    
    return {
      translatedText: translatedText.trim(),
      from: params.from,
      to: params.to,
    };
  } catch (error: any) {
    console.error('翻译API调用失败:', error);
    if (error.response?.status === 401) {
      throw new Error('API密钥无效，请检查配置');
    } else if (error.response?.status === 429) {
      throw new Error('API调用次数超限，请稍后重试');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('翻译请求超时，请重试');
    }
    throw new Error(error.message || '翻译失败，请重试');
  }
};
