import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, CheckCircle2 } from 'lucide-react';
import { APIConfig } from '@/types';
import { getAPIConfig, saveAPIConfig, validateAPIConfig } from '@/utils/apiConfig';

interface APIConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function APIConfigDialog({ open, onOpenChange }: APIConfigDialogProps) {
  const [config, setConfig] = useState<APIConfig>({
    apiUrl: '',
    apiKey: '',
    modelName: '',
    temperature: 0.7,
  });
  const [isTesting, setIsTesting] = useState(false);
  const [codeInput, setCodeInput] = useState('');

  useEffect(() => {
    if (open) {
      const savedConfig = getAPIConfig();
      setConfig(savedConfig);
    }
  }, [open]);

  // 解析代码并提取API配置
  const parseCode = (code: string) => {
    try {
      let apiUrl = '';
      let apiKey = '';
      let modelName = '';

      // 提取API URL
      const urlPatterns = [
        /url\s*=\s*["']([^"']+)["']/i,
        /curl\s+([https?:\/\/[^\s\\]+)/i,
        /"url":\s*["']([^"']+)["']/i,
      ];
      
      for (const pattern of urlPatterns) {
        const match = code.match(pattern);
        if (match && match[1]) {
          apiUrl = match[1];
          break;
        }
      }

      // 提取API Key
      const keyPatterns = [
        /Bearer\s+([a-zA-Z0-9_\-]+)/i,
        /api[_-]?key["']?\s*[:=]\s*["']([^"']+)["']/i,
        /Authorization["']?\s*[:=]\s*["']Bearer\s+([^"']+)["']/i,
      ];
      
      for (const pattern of keyPatterns) {
        const match = code.match(pattern);
        if (match && match[1] && !match[1].includes('YOUR') && !match[1].includes('DEEPSEEK')) {
          apiKey = match[1];
          break;
        }
      }

      // 提取模型名称
      const modelPatterns = [
        /"model":\s*["']([^"']+)["']/i,
        /model["']?\s*[:=]\s*["']([^"']+)["']/i,
      ];
      
      for (const pattern of modelPatterns) {
        const match = code.match(pattern);
        if (match && match[1]) {
          modelName = match[1];
          break;
        }
      }

      // 更新配置
      if (apiUrl || apiKey || modelName) {
        setConfig(prev => ({
          ...prev,
          ...(apiUrl && { apiUrl }),
          ...(apiKey && { apiKey }),
          ...(modelName && { modelName }),
        }));
        toast.success('已自动识别配置信息');
      } else {
        toast.error('未能识别配置信息，请检查代码格式');
      }
    } catch (error) {
      console.error('解析代码失败:', error);
      toast.error('解析失败，请检查代码格式');
    }
  };

  const handlePasteCode = () => {
    if (codeInput.trim()) {
      parseCode(codeInput);
      setCodeInput('');
    }
  };

  const handleTest = async () => {
    const error = validateAPIConfig(config);
    if (error) {
      toast.error(error);
      return;
    }

    setIsTesting(true);
    try {
      const response = await axios.post(
        config.apiUrl,
        {
          model: config.modelName,
          messages: [
            { role: 'user', content: 'Hello' }
          ],
          max_tokens: 10
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`
          },
          timeout: 10000
        }
      );

      if (response.data?.choices?.[0]?.message) {
        toast.success('API连接测试成功！');
      } else {
        toast.error('API返回格式异常');
      }
    } catch (error: any) {
      console.error('API测试失败:', error);
      if (error.response?.status === 404) {
        toast.error('API地址不正确，请检查URL');
      } else if (error.response?.status === 401) {
        toast.error('API密钥无效，请检查密钥');
      } else if (error.code === 'ECONNABORTED') {
        toast.error('连接超时，请检查网络');
      } else {
        toast.error(`测试失败: ${error.message}`);
      }
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    const error = validateAPIConfig(config);
    if (error) {
      toast.error(error);
      return;
    }

    try {
      saveAPIConfig(config);
      toast.success('API配置已保存');
      onOpenChange(false);
    } catch (error) {
      toast.error('保存配置失败');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('已复制到剪贴板');
  };

  const curlExample = `curl ${config.apiUrl || 'https://api.deepseek.com/chat/completions'} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${DEEPSEEK_API_KEY}" \\
  -d '{
    "model": "${config.modelName || 'deepseek-chat'}",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ],
    "stream": false
  }'`;

  const pythonExample = `import requests

url = "${config.apiUrl || 'https://api.deepseek.com/chat/completions'}"
headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {YOUR_API_KEY}"
}
data = {
    "model": "${config.modelName || 'deepseek-chat'}",
    "messages": [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Hello!"}
    ],
    "stream": False
}

response = requests.post(url, headers=headers, json=data)
print(response.json())`;

  const nodejsExample = `const axios = require('axios');

const url = '${config.apiUrl || 'https://api.deepseek.com/chat/completions'}';
const headers = {
  'Content-Type': 'application/json',
  'Authorization': \`Bearer \${YOUR_API_KEY}\`
};
const data = {
  model: '${config.modelName || 'deepseek-chat'}',
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Hello!' }
  ],
  stream: false
};

axios.post(url, data, { headers })
  .then(response => console.log(response.data))
  .catch(error => console.error(error));`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>API配置</DialogTitle>
          <DialogDescription>
            配置AI模型API用于翻译和问答功能
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="apiUrl" className="text-sm">API地址</Label>
            <Input
              id="apiUrl"
              placeholder="https://api.deepseek.com/chat/completions"
              value={config.apiUrl}
              onChange={(e) => setConfig({ ...config, apiUrl: e.target.value })}
              className="text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apiKey" className="text-sm">API密钥</Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="sk-..."
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              className="text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modelName" className="text-sm">模型名称</Label>
            <Input
              id="modelName"
              placeholder="deepseek-chat"
              value={config.modelName}
              onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
              className="text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="temperature" className="text-sm">温度参数</Label>
            <Input
              id="temperature"
              type="number"
              min="0"
              max="2"
              step="0.1"
              placeholder="0.7"
              value={config.temperature}
              onChange={(e) =>
                setConfig({ ...config, temperature: parseFloat(e.target.value) || 0.7 })
              }
              className="text-sm"
            />
          </div>

          <div className="bg-muted/50 p-3 rounded-md">
            <p className="text-xs text-muted-foreground">
              💡 支持DeepSeek、OpenAI、通义千问、智谱AI等兼容OpenAI格式的API服务商
            </p>
          </div>

          {/* 代码粘贴区域 */}
          <div className="space-y-2 border-t pt-4">
            <Label className="text-sm font-medium">快速导入配置</Label>
            <p className="text-xs text-muted-foreground">
              粘贴curl、Python或Node.js代码，自动识别API配置
            </p>
            <div className="flex gap-2">
              <Textarea
                placeholder="粘贴API调用代码..."
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                className="min-h-[100px] font-mono text-xs"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePasteCode}
              disabled={!codeInput.trim()}
              className="w-full"
            >
              解析并导入配置
            </Button>
          </div>

          {/* API调用示例 */}
          <div className="space-y-2 border-t pt-4">
            <Label className="text-sm font-medium">API调用示例</Label>
            <p className="text-xs text-muted-foreground">
              根据当前配置生成的示例代码
            </p>
            <Tabs defaultValue="curl" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="curl">cURL</TabsTrigger>
                <TabsTrigger value="python">Python</TabsTrigger>
                <TabsTrigger value="nodejs">Node.js</TabsTrigger>
              </TabsList>
              
              <TabsContent value="curl" className="mt-2">
                <div className="relative">
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
                    <code>{curlExample}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(curlExample)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="python" className="mt-2">
                <div className="relative">
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
                    <code>{pythonExample}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(pythonExample)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="nodejs" className="mt-2">
                <div className="relative">
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
                    <code>{nodejsExample}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(nodejsExample)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="flex justify-between items-center gap-2 pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleTest}
            disabled={isTesting}
          >
            {isTesting ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary mr-2" />
                测试中...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3 w-3 mr-2" />
                测试连接
              </>
            )}
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button size="sm" onClick={handleSave}>保存配置</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
