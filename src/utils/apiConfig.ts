import { APIConfig } from '@/types';

const API_CONFIG_KEY = 'pdf_translator_api_config';

// 默认配置
const DEFAULT_CONFIG: APIConfig = {
  apiUrl: 'https://api.deepseek.com/chat/completions',
  apiKey: '',
  modelName: 'deepseek-chat',
  temperature: 0.7,
};

// 获取API配置
export const getAPIConfig = (): APIConfig => {
  try {
    const saved = localStorage.getItem(API_CONFIG_KEY);
    if (saved) {
      const config = JSON.parse(saved);
      return { ...DEFAULT_CONFIG, ...config };
    }
  } catch (error) {
    console.error('读取API配置失败:', error);
  }
  return DEFAULT_CONFIG;
};

// 保存API配置
export const saveAPIConfig = (config: APIConfig): void => {
  try {
    localStorage.setItem(API_CONFIG_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('保存API配置失败:', error);
    throw new Error('保存配置失败');
  }
};

// 验证API配置
export const validateAPIConfig = (config: APIConfig): string | null => {
  if (!config.apiUrl || !config.apiUrl.trim()) {
    return 'API地址不能为空';
  }
  
  if (!config.apiKey || !config.apiKey.trim()) {
    return 'API密钥不能为空';
  }
  
  if (!config.modelName || !config.modelName.trim()) {
    return '模型名称不能为空';
  }
  
  // 验证URL格式
  try {
    new URL(config.apiUrl);
  } catch {
    return 'API地址格式不正确';
  }
  
  return null;
};

// 检查是否已配置API
export const hasAPIConfig = (): boolean => {
  const config = getAPIConfig();
  return !!config.apiKey && !!config.apiUrl;
};
