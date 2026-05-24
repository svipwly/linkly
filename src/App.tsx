import { useState, useEffect } from 'react';
import Markdown from 'react-markdown';

// ==========================================
// 🛠️ 在这里全局修改你的字体大小
// ==========================================
const CONFIG = {
  categorySize: '16px',    // 分类目录的大小
  linkSize: '14px',        // 网址链接的大小
};

/**
 * 解析自定义格式
 */
function parsePythonServerFormat(text: string): string {
  const lines = text.split('\n');
  
  const processedLines = lines.map((line) => {
    const trimmed = line.trim();
    
    if (!trimmed) return line;
    
    if (trimmed === 'BR') {
      return '**COL_BREAK**';
    }
    
    if (trimmed.includes('[') && trimmed.includes(']')) {
      return trimmed.replace(/([^\s[\]]+)\[(https?:\/\/[^[\]]+)\]/g, '[$1]($2)');
    }
    
    if (!trimmed.startsWith('#')) {
      return `**${trimmed}**`;
    }
    
    return line;
  });

  return processedLines.join('\n');
}

function App() {
  const [mdUrl, setMdUrl] = useState<string | null>(() => localStorage.getItem('SAVED_MD_URL'));
  const [markdownContent, setMarkdownContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [inputUrl, setInputUrl] = useState<string>('');

  // 核心逻辑：数据动态获取
  useEffect(() => {
    if (!mdUrl) return;

    setLoading(true);
    setError(null);

    fetch(mdUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`无法获取文件，状态码: ${response.status}`);
        }
        return response.text();
      })
      .then((text) => {
        const standardMarkdown = parsePythonServerFormat(text);
        setMarkdownContent(standardMarkdown);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, [mdUrl]);

  // 处理输入
  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputUrl.trim();
    if (!trimmed) return;

    localStorage.setItem('SAVED_MD_URL', trimmed);
    setMdUrl(trimmed);
  };

  // 重置地址（更换源）
  const handleReset = () => {
    if (window.confirm('确定要更换 .md 链接地址吗？')) {
      localStorage.removeItem('SAVED_MD_URL');
      setMarkdownContent('');
      setMdUrl(null);
    }
  };

  // 1️⃣ 第一种状态：极简复古输入界面（仿终端命令行）
  if (!mdUrl) {
    return (
      <div style={{ 
        padding: '20px 15px', 
        fontFamily: 'monospace', 
        color: '#000000',
        backgroundColor: '#ffffff',
        fontSize: '16px',
        lineHeight: '1.5'
      }}>
        <div>Configuring environment...</div>
        <div style={{ margin: '15px 0 5px 0' }}>Please enter the target Markdown URL:</div>
        
        <form onSubmit={handleUrlSubmit} style={{ display: 'inline-block', width: '100%', maxWidth: '800px' }}>
          <span style={{ marginRight: '5px' }}>&gt;</span>
          <input
            type="url"
            placeholder="http://example.com/links.md"
            required
            autoFocus
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            style={{
              width: '85%',
              background: 'none',
              border: 'none',
              borderBottom: '1px solid #000000', // 仅留下一条硬核下划线
              fontFamily: 'monospace',
              fontSize: '16px',
              color: '#000000',
              outline: 'none',
              padding: '0 0 2px 2px'
            }}
          />
          <div style={{ color: '#888', fontSize: '12px', marginTop: '10px' }}>
            [Press Enter to apply configuration]
          </div>
        </form>
      </div>
    );
  }

  // 2️⃣ 第二种状态：加载中
  if (loading) {
    return <div style={{ padding: '15px 20px', fontFamily: 'monospace' }}>Loading links...</div>;
  }

  // 3️⃣ 第三种状态：报错提示
  if (error) {
    return (
      <div style={{ padding: '15px 20px', fontFamily: 'monospace', color: '#ff0000' }}>
        <div>Error: {error}</div>
        <button 
          onClick={handleReset} 
          style={{ 
            marginTop: '15px', 
            fontFamily: 'monospace', 
            background: 'none', 
            border: '1px solid #000', 
            padding: '4px 10px', 
            cursor: 'pointer' 
          }}
        >
          Reconfigure URL
        </button>
      </div>
    );
  }

  // 4️⃣ 第四种状态：满高换列列表
  return (
    <div style={{ 
      padding: '15px 20px', 
      fontFamily: 'monospace', 
      color: '#000000',        
      backgroundColor: '#ffffff',
      boxSizing: 'border-box',
      width: '100vw',
      height: '100vh',
      maxHeight: '100vh',
      overflowY: 'hidden', 
      overflowX: 'auto',   
      position: 'relative'
    }}>

      {/* 外层 Flex 容器 */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        flexWrap: 'wrap',
        alignContent: 'flex-start', 
        height: '100%',             
        gap: '0 50px'               
      }}>
        <Markdown
          components={{
            a: ({ node, ...props }: any) => (
              <div style={{ margin: '3px 0', width: 'max-content' }}>
                <a 
                  {...props} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ 
                    color: '#0000ee', 
                    textDecoration: 'underline',
                    fontSize: CONFIG.linkSize
                  }} 
                />
              </div>
            ),
            strong: ({ children }: any) => {
              const text = String(children).trim();
              
              if (text === 'COL_BREAK') {
                return (
                  <div style={{ 
                    width: 0, 
                    height: '100vh', 
                    flexBasis: '100%', 
                    margin: 0, 
                    padding: 0 
                  }} />
                );
              }

              return (
                <div style={{ 
                  fontWeight: 'bold', 
                  marginTop: '15px', 
                  marginBottom: '5px', 
                  fontSize: CONFIG.categorySize,
                  width: 'max-content'
                }}>
                  {children}
                </div>
              );
            },
            p: ({ children }: any) => <>{children}</>
          }}
        >
          {markdownContent}
        </Markdown>
      </div>

      {/* 右下角隐蔽按钮 */}
      <button
        onClick={handleReset}
        title="更换 .md 配置文件源"
        style={{
          position: 'fixed',
          bottom: '10px',
          right: '10px',
          background: 'none',
          border: 'none',
          color: '#ccc',
          fontSize: '11px',
          fontFamily: 'monospace',
          cursor: 'pointer',
          padding: '5px',
          textDecoration: 'underline'
        }}
        onMouseOver={(e) => (e.currentTarget.style.color = '#666')}
        onMouseOut={(e) => (e.currentTarget.style.color = '#ccc')}
      >
        [更换源]
      </button>

    </div>
  );
}

export default App;